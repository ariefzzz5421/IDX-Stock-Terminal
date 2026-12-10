import "server-only";
import { prisma } from "@/lib/db/prisma";
import { UPCOMING_IPOS } from "@/lib/e-ipo";
import { formatPrice, formatValue } from "@/lib/format";
import { getAlertSettings, ipoWebhookConfigured } from "./store";
import { sendDiscordEmbed } from "./discord";
import { jakartaDate } from "./market-rules";

/**
 * E-IPO Discord alerts, delivered to the dedicated IPO channel
 * (DISCORD_IPO_WEBHOOK_URL, falling back to DISCORD_WEBHOOK_URL).
 *
 * Deterministic, date-driven events computed from the curated pipeline in
 * lib/e-ipo.ts — no external state to drift:
 *  - listing countdown for each dated upcoming IPO at T-3, T-1 and T-0
 *    (Jakarta calendar days before its listing date);
 *  - a Monday-morning pipeline digest (upcoming IPOs + stages).
 * Delivery rows are deduped on a unique marketKey, so the morning and
 * evening intelligence crons can both run this safely — each event is
 * created (and sent) exactly once. Gated by the same master alert switch
 * as every other Discord alert (Alert page settings).
 */

const SITE_BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://idx-stock-terminal.vercel.app";
const DATE_FMT = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });

type IpoAlertEvent = { key: string; kind: string; title: string; embed: Record<string, unknown> };

function fmtDate(iso: string): string {
  return DATE_FMT.format(new Date(`${iso}T12:00:00+07:00`));
}

/** Whole days from one ISO calendar date to another. */
function dayDiff(fromIso: string, toIso: string): number {
  const [y1, m1, d1] = fromIso.split("-").map(Number);
  const [y2, m2, d2] = toIso.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

function isMonday(isoDate: string): boolean {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 1;
}

export function buildIpoAlertEvents(todayJakarta: string): IpoAlertEvent[] {
  const events: IpoAlertEvent[] = [];

  for (const ipo of UPCOMING_IPOS) {
    if (!ipo.listingDate) continue;
    const diff = dayDiff(todayJakarta, ipo.listingDate);
    const when =
      diff === 0 ? "Listing hari ini" : diff === 1 ? "Listing besok" : diff === 3 ? "Listing dalam 3 hari" : null;
    if (!when) continue;
    const title = `E-IPO · ${ipo.ticker} — ${when} (${fmtDate(ipo.listingDate)})`;
    events.push({
      key: `ipo:${ipo.ticker}:listing:${ipo.listingDate}:t-${diff}`,
      kind: "IPO_LISTING",
      title,
      embed: {
        title,
        description: `${ipo.company} — ${ipo.stageLabel.toLowerCase()}.`,
        url: `${SITE_BASE}/e-ipo/${ipo.ticker}`,
        color: 0xf59e0b,
        // One topic per row with a blank line between topics so fields breathe.
        fields: [
          { name: "💰 Harga Penawaran", value: (ipo.finalPrice != null ? `${formatPrice(ipo.finalPrice)} (Final)` : ipo.priceRange ? `${formatPrice(ipo.priceRange[0])} – ${formatPrice(ipo.priceRange[1])}` : "—") + "\n\u200b", inline: false },
          { name: "📊 Saham Ditawarkan", value: `${new Intl.NumberFormat("id-ID").format(ipo.maxShares)}${ipo.pctCapital != null ? ` (${ipo.pctCapital}%)` : ""}` + "\n\u200b", inline: false },
          { name: "🎯 Target Dana", value: (ipo.maxProceeds != null ? formatValue(ipo.maxProceeds) : "—") + "\n\u200b", inline: false },
          { name: "🏦 Penjamin Emisi", value: (ipo.underwriters.join(" · ") || "—") + "\n\u200b", inline: false },
          { name: "🔗 Detail", value: `[Buka halaman E-IPO ${ipo.ticker}](${SITE_BASE}/e-ipo/${ipo.ticker})`, inline: false },
        ],
        footer: { text: "IDX Stock Terminal · E-IPO" },
        timestamp: new Date().toISOString(),
      },
    });
  }

  if (isMonday(todayJakarta) && UPCOMING_IPOS.length > 0) {
    const title = `E-IPO · Ringkasan pipeline — ${fmtDate(todayJakarta)}`;
    events.push({
      key: `ipo:digest:${todayJakarta}`,
      kind: "IPO_DIGEST",
      title,
      embed: {
        title,
        description: `${UPCOMING_IPOS.length} IPO dalam antrean e-IPO saat ini.`,
        url: `${SITE_BASE}/e-ipo`,
        color: 0x38bdf8,
        fields: UPCOMING_IPOS.map((ipo, index) => ({
          name: `🚀 ${ipo.ticker} — ${ipo.company}`,
          value: `${ipo.stageLabel} · Listing: ${ipo.listingDate ? fmtDate(ipo.listingDate) : "Belum diterbitkan"} · Harga: ${ipo.finalPrice != null ? `${formatPrice(ipo.finalPrice)} (Final)` : ipo.priceRange ? `${formatPrice(ipo.priceRange[0])} – ${formatPrice(ipo.priceRange[1])}` : "—"}` + (index < UPCOMING_IPOS.length - 1 ? "\n\u200b" : ""),
          inline: false,
        })),
        footer: { text: "IDX Stock Terminal · E-IPO" },
        timestamp: new Date().toISOString(),
      },
    });
  }

  return events;
}

export async function runIpoAlerts() {
  const settings = await getAlertSettings();
  if (!settings.enabled || !ipoWebhookConfigured()) {
    return { queued: 0, sent: 0, failed: 0, message: "IPO alerts disabled or webhook missing" };
  }
  const events = buildIpoAlertEvents(jakartaDate(new Date()));
  let queued = 0;
  let sent = 0;
  let failed = 0;
  for (const event of events) {
    let created = false;
    try {
      await prisma.discordAlertDelivery.create({
        data: {
          marketKey: event.key,
          kind: event.kind,
          destination: "discord:ipo",
          displayTitle: event.title,
          payloadJson: JSON.stringify(event.embed),
          status: "SENDING",
          attempts: 1,
        },
      });
      created = true;
    } catch {
      /* Unique marketKey already exists — an earlier cron run handled it. */
    }
    if (!created) continue;
    queued++;
    const outcome = await sendDiscordEmbed(event.embed, "ipo");
    await prisma.discordAlertDelivery.update({
      where: { marketKey: event.key },
      data: outcome.ok
        ? { status: "SENT", sentAt: new Date(), lastError: null }
        : { status: "FAILED", lastError: outcome.error.slice(0, 300) },
    });
    if (outcome.ok) sent++;
    else failed++;
  }
  return { queued, sent, failed, message: "IPO alerts processed" };
}

export async function runIpoAlertsSafely() {
  try {
    return await runIpoAlerts();
  } catch (error) {
    console.error("[ipo-alert] run failed", error instanceof Error ? error.message : "unknown");
    return { queued: 0, sent: 0, failed: 0, message: "IPO alerts unavailable" };
  }
}
