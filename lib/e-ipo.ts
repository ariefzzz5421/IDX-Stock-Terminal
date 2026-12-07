import { marketData } from "@/lib/market-data";

/**
 * E-IPO dataset — IDX initial public offerings for 2026.
 *
 * Curated, sourced data (there is no public e-IPO API). Offering figures for
 * the seven listed issuers come from OJK's "Ikhtisar Perkembangan Emisi Efek
 * & Aksi Korporasi 2026" cross-checked against e-ipo.co.id; listing boards
 * from BEI listing announcements (idx.co.id); first-day closes as reported by
 * the Indonesian financial press. Upcoming rows mirror the live e-ipo.co.id
 * portal state. Anything a source did not state stays null and renders "—" —
 * never estimated. Refresh by editing this file when the portal changes.
 *
 * Data as of 2026-12-07.
 */
export const IPO_DATA_AS_OF = "2026-12-07";

export type PastIpo = {
  ticker: string;
  company: string;
  /** ISO date of the first trading day. */
  listingDate: string;
  /** Final offer price, Rp per share. */
  ipoPrice: number;
  sharesOffered: number;
  /** Gross proceeds, Rp. */
  proceeds: number;
  underwriters: string[];
  board: "Utama" | "Pengembangan" | "Akselerasi" | null;
  /** First-day close vs the IPO price, %, as reported. */
  firstDayClosePct: number | null;
  /** True when the debut close hit the upper auto-rejection limit (ARA). */
  firstDayAra: boolean;
};

export const PAST_IPOS_2026: PastIpo[] = [
  {
    ticker: "WBSA",
    company: "PT BSA Logistics Indonesia Tbk",
    listingDate: "2026-04-10",
    ipoPrice: 168,
    sharesOffered: 1_800_000_000,
    proceeds: 302_400_000_000,
    underwriters: [
      "PT Semesta Indovest Sekuritas",
      "PT OCBC Sekuritas Indonesia",
      "PT Indo Capital Sekuritas",
    ],
    board: "Pengembangan",
    firstDayClosePct: 34.52,
    firstDayAra: true,
  },
  {
    ticker: "JELI",
    company: "PT Niramas Utama Tbk",
    listingDate: "2026-07-07",
    ipoPrice: 900,
    sharesOffered: 266_000_000,
    proceeds: 239_400_000_000,
    underwriters: ["PT Sucor Sekuritas"],
    board: "Pengembangan",
    firstDayClosePct: 25,
    firstDayAra: true,
  },
  {
    ticker: "JECX",
    company: "PT Nitrasanata Dharma Tbk",
    listingDate: "2026-07-07",
    ipoPrice: 1250,
    sharesOffered: 487_983_500,
    proceeds: 609_980_000_000,
    underwriters: ["PT Trimegah Sekuritas Indonesia Tbk"],
    board: "Utama",
    firstDayClosePct: 24.8,
    firstDayAra: false,
  },
  {
    ticker: "BACH",
    company: "PT Bach Multi Global Tbk",
    listingDate: "2026-07-08",
    ipoPrice: 442,
    sharesOffered: 615_000_000,
    proceeds: 271_830_000_000,
    underwriters: ["PT Erdikha Elit Sekuritas"],
    board: null,
    firstDayClosePct: 24.43,
    firstDayAra: false,
  },
  {
    ticker: "EMMI",
    company: "PT Esa Medika Mandiri Tbk",
    listingDate: "2026-07-08",
    ipoPrice: 470,
    sharesOffered: 522_857_000,
    proceeds: 245_740_000_000,
    underwriters: ["PT BRI Danareksa Sekuritas", "PT INA Sekuritas Indonesia"],
    board: null,
    firstDayClosePct: 17.02,
    firstDayAra: false,
  },
  {
    ticker: "PRDL",
    company: "PT Prodia Diagnostic Line Tbk",
    listingDate: "2026-07-09",
    ipoPrice: 120,
    sharesOffered: 522_900_000,
    proceeds: 62_750_000_000,
    underwriters: ["PT Sucor Sekuritas"],
    board: null,
    firstDayClosePct: 35,
    firstDayAra: true,
  },
  {
    ticker: "RANS",
    company: "PT Rans Entertainmen Indonesia Tbk",
    listingDate: "2026-07-10",
    ipoPrice: 170,
    sharesOffered: 2_525_000_000,
    proceeds: 429_250_000_000,
    underwriters: ["PT Trimegah Sekuritas Indonesia Tbk"],
    board: "Pengembangan",
    firstDayClosePct: 34.12,
    firstDayAra: true,
  },
];

export type UpcomingIpo = {
  ticker: string;
  company: string;
  /** Portal stage label, e.g. "Menunggu Listing". */
  stage: string;
  bookBuilding: string | null;
  offeringPeriod: string | null;
  /** Book-building price range [low, high], Rp. */
  priceRange: [number, number] | null;
  /** Final offer price once set, Rp. */
  finalPrice: number | null;
  sharesOffered: number | null;
  sharesNote: string | null;
  /** Proceeds at the final price, or the maximum at the top of the range. */
  proceeds: number | null;
  proceedsNote: string | null;
  underwriters: string[];
  /** ISO date of the scheduled listing, when published. */
  plannedListing: string | null;
  note: string | null;
};

export const UPCOMING_IPOS: UpcomingIpo[] = [
  {
    ticker: "BUAT",
    company: "PT Bumi Atsiri Prima Tbk",
    stage: "Menunggu Listing",
    bookBuilding: "23–25 Nov 2026",
    offeringPeriod: "1–7 Des 2026 (selesai)",
    priceRange: [135, 190],
    finalPrice: 168,
    sharesOffered: 534_000_000,
    sharesNote: "25,02% dari modal ditempatkan",
    proceeds: 89_710_000_000,
    proceedsNote: "pada harga final",
    underwriters: ["PT MNC Sekuritas"],
    plannedListing: "2026-12-09",
    note: null,
  },
  {
    ticker: "ANDA",
    company: "PT Andalan Artha Primanusa Tbk",
    stage: "Menunggu Penawaran Umum",
    bookBuilding: "5–17 Nov 2026 (selesai)",
    offeringPeriod: null,
    priceRange: [158, 189],
    finalPrice: null,
    sharesOffered: 1_676_000_000,
    sharesNote: "maksimum · 25,1% dari modal ditempatkan · + hingga 239.429.000 Waran Seri I (7:1, harga pelaksanaan Rp695)",
    proceeds: 316_760_000_000,
    proceedsNote: "maksimum, pada batas atas kisaran",
    underwriters: ["PT Henan Putihrai Sekuritas"],
    plannedListing: null,
    note: "Jadwal tertunda dari rencana awal (listing 1 Des 2026) — BEI menunggu konfirmasi OJK dan penjamin emisi; tanggal baru belum diterbitkan.",
  },
];

/** BEI registration-stage pipeline, 4 Dec 2026 — names are not published. */
export const PIPELINE_NOTE =
  "Pipeline BEI per 4 Des 2026: 7 perusahaan tahap pendaftaran (basic materials 3 · healthcare 2 · energi 1 · finansial 1) — nama belum dipublikasikan BEI.";

export type IpoSummary = {
  listedCount: number;
  totalProceeds: number;
  largest: PastIpo;
  upcomingCount: number;
};

export function getIpoSummary(): IpoSummary {
  const totalProceeds = PAST_IPOS_2026.reduce((sum, ipo) => sum + ipo.proceeds, 0);
  const largest = PAST_IPOS_2026.reduce((best, ipo) => (ipo.proceeds > best.proceeds ? ipo : best), PAST_IPOS_2026[0]);
  return {
    listedCount: PAST_IPOS_2026.length,
    totalProceeds,
    largest,
    upcomingCount: UPCOMING_IPOS.length,
  };
}

export type PastIpoRow = PastIpo & {
  /** Latest live price from the terminal feed, null when unavailable. */
  livePrice: number | null;
  /** (live − IPO price) / IPO price, % — arithmetic on the two sourced prices. */
  returnSinceIpoPct: number | null;
};

/** Past IPOs enriched with live quotes; degrades to "—" when the feed is down. */
export async function getPastIpoRows(): Promise<PastIpoRow[]> {
  let prices = new Map<string, number>();
  try {
    const quotes = await marketData.getQuotes(PAST_IPOS_2026.map((ipo) => ipo.ticker));
    prices = new Map(quotes.map((quote) => [quote.code.toUpperCase(), quote.price]));
  } catch {
    // Feed unavailable: rows still render with live fields empty.
  }
  return PAST_IPOS_2026.map((ipo) => {
    const livePrice = prices.get(ipo.ticker) ?? null;
    return {
      ...ipo,
      livePrice,
      returnSinceIpoPct:
        livePrice != null && ipo.ipoPrice > 0 ? ((livePrice - ipo.ipoPrice) / ipo.ipoPrice) * 100 : null,
    };
  });
}
