import "server-only";

/**
 * GDP data from the same source as GDP Observatory
 * (https://gdp-observatory.vercel.app): World Bank World Development
 * Indicators, nominal GDP in current US$ (NY.GDP.MKTP.CD), real growth
 * (NY.GDP.MKTP.KD.ZG) and GDP per capita (NY.GDP.PCAP.CD).
 * Aggregates (regions, income groups) are excluded from the ranking.
 */

export type GdpCountry = {
  code: string;
  iso2: string | null;
  name: string;
  gdp: number;
  growth: number | null;
  perCapita: number | null;
};

export type GdpData = {
  year: number;
  indonesia: (GdpCountry & { rank: number }) | null;
  indonesiaHistory: { year: number; gdp: number; growth: number | null }[];
  top20: GdpCountry[];
  sourceUpdated: string | null;
};

const WB = "https://api.worldbank.org/v2";

type WbRow = {
  countryiso3code?: string;
  country?: { value?: string };
  date?: string;
  value?: number | null;
};

async function wb(path: string): Promise<{ meta: { lastupdated?: string }; rows: WbRow[] }> {
  const response = await fetch(`${WB}${path}`, {
    next: { revalidate: 86_400 },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`World Bank ${response.status}`);
  const body = (await response.json()) as [{ lastupdated?: string }, WbRow[] | null];
  return { meta: body[0] ?? {}, rows: body[1] ?? [] };
}

async function realCountryCodes(): Promise<Map<string, string | null>> {
  const response = await fetch(`${WB}/country?format=json&per_page=400`, {
    next: { revalidate: 604_800 },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`World Bank ${response.status}`);
  const body = (await response.json()) as [
    unknown,
    { id: string; iso2Code?: string; region?: { value?: string } }[] | null,
  ];
  return new Map(
    (body[1] ?? [])
      .filter((c) => c.region?.value && c.region.value !== "Aggregates")
      .map((c) => [c.id, c.iso2Code?.toLowerCase() ?? null] as const),
  );
}

export async function getGdpData(): Promise<GdpData | null> {
  try {
    const [codes, gdpAll, growthAll, perCapitaAll, idnGdp, idnGrowth] = await Promise.all([
      realCountryCodes(),
      wb("/country/all/indicator/NY.GDP.MKTP.CD?format=json&per_page=20000&date=2023:2026"),
      wb("/country/all/indicator/NY.GDP.MKTP.KD.ZG?format=json&per_page=20000&date=2023:2026"),
      wb("/country/all/indicator/NY.GDP.PCAP.CD?format=json&per_page=20000&date=2023:2026"),
      wb("/country/IDN/indicator/NY.GDP.MKTP.CD?format=json&per_page=30&date=2000:2026"),
      wb("/country/IDN/indicator/NY.GDP.MKTP.KD.ZG?format=json&per_page=30&date=2000:2026"),
    ]);

    // Latest year with broad coverage (>= 150 real countries reporting).
    const byYear = new Map<number, WbRow[]>();
    for (const row of gdpAll.rows) {
      if (!row.countryiso3code || !codes.has(row.countryiso3code) || row.value == null) continue;
      const year = Number(row.date);
      byYear.set(year, [...(byYear.get(year) ?? []), row]);
    }
    const year = [...byYear.entries()]
      .filter(([, rows]) => rows.length >= 150)
      .sort((a, b) => b[0] - a[0])[0]?.[0];
    if (!year) return null;

    const lookup = (rows: WbRow[]) =>
      new Map(
        rows
          .filter((r) => Number(r.date) === year && r.countryiso3code)
          .map((r) => [r.countryiso3code as string, r.value ?? null]),
      );
    const growth = lookup(growthAll.rows);
    const perCapita = lookup(perCapitaAll.rows);

    const ranked: GdpCountry[] = (byYear.get(year) ?? [])
      .map((row) => ({
        code: row.countryiso3code as string,
        iso2: codes.get(row.countryiso3code as string) ?? null,
        name: row.country?.value ?? (row.countryiso3code as string),
        gdp: row.value as number,
        growth: growth.get(row.countryiso3code as string) ?? null,
        perCapita: perCapita.get(row.countryiso3code as string) ?? null,
      }))
      .sort((a, b) => b.gdp - a.gdp);

    const idnIndex = ranked.findIndex((c) => c.code === "IDN");
    const growthByYear = new Map(
      idnGrowth.rows.map((r) => [Number(r.date), r.value ?? null]),
    );
    const indonesiaHistory = idnGdp.rows
      .filter((r) => r.value != null)
      .map((r) => ({
        year: Number(r.date),
        gdp: r.value as number,
        growth: growthByYear.get(Number(r.date)) ?? null,
      }))
      .sort((a, b) => a.year - b.year)
      .slice(-16);

    return {
      year,
      indonesia: idnIndex >= 0 ? { ...ranked[idnIndex], rank: idnIndex + 1 } : null,
      indonesiaHistory,
      top20: ranked.slice(0, 20),
      sourceUpdated: gdpAll.meta.lastupdated ?? null,
    };
  } catch (error) {
    console.error("[gdp] World Bank fetch failed:", error);
    return null;
  }
}
