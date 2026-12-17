// Curated major market news. Every headline is sourced and dated; update
// this dataset when refreshing — never invent headlines or figures.
export const NEWS_UPDATED = "17 Desember 2026";

export type NewsCategory = "Indonesia" | "Global" | "Komoditas";
export type NewsItem = {
  category: NewsCategory;
  headline: string;
  summary: string;
  source: string;
  url: string;
  date: string;
  major?: boolean;
};

export const NEWS: NewsItem[] = [
  {
    category: "Indonesia",
    headline: "BI-Rate naik 25 bps ke 6,25% — kenaikan kelima sepanjang 2026",
    summary:
      "RDG Bank Indonesia 15–16 Desember 2026 menaikkan BI-Rate menjadi 6,25%, Deposit Facility 5,50%, dan Lending Facility 7,00% untuk memperkuat stabilisasi rupiah dan menjaga inflasi 2027 pada sasaran 2,5±1%. Total kenaikan sepanjang 2026 mencapai 150 bps dari 4,75%.",
    source: "Bloomberg Technoz",
    url: "https://www.bloombergtechnoz.com/detail-news/130867/bank-sentral-kembali-naikkan-bi-rate-jadi-6-25",
    date: "16 Des 2026",
    major: true,
  },
  {
    category: "Indonesia",
    headline: "IHSG turun 0,87% ke 5.076,01 — empat hari beruntun melemah",
    summary:
      "IHSG ditutup turun 0,87% pada Rabu 16 Desember 2026 setelah kenaikan BI-Rate di atas ekspektasi konsensus 6,00%. Rupiah menguat 0,14% ke Rp18.394 per dolar AS, yield SBN 10 tahun naik ke 8,13%, dan asing mencatat jual bersih sekitar Rp356 miliar.",
    source: "Bareksa",
    url: "https://www.bareksa.com/berita/bareksa-insight/2026-12-17/bareksa-insight-bi-rate-naik-625-ihsg-turun-4-hari-beruntun",
    date: "17 Des 2026",
    major: true,
  },
  {
    category: "Indonesia",
    headline: "IHSG berbalik melemah Kamis pagi, saham bank besar menekan indeks",
    summary:
      "Setelah dibuka rebound 0,25%, IHSG berbalik turun sekitar 0,59% ke kisaran 5.046 dalam 30 menit perdagangan Kamis 17 Desember 2026, ditekan BBCA, BBRI, TLKM, BMRI, dan BBNI seiring rupiah yang kembali tertekan.",
    source: "InvestorTrust",
    url: "https://investortrust.id/market/125891/ihsg-kembali-melemah-saham-big-cap-tertekan-ini-deretan-saham-yang-terbang",
    date: "17 Des 2026",
  },
  {
    category: "Global",
    headline: "The Fed naikkan suku bunga ke 4,00–4,25%, sinyal dua kenaikan lagi pada 2027",
    summary:
      "Federal Reserve menaikkan target federal funds rate 25 bps menjadi 4,00–4,25% pada 9 Desember 2026 dengan suara bulat 12–0. Proyeksi median pejabat Fed menempatkan suku bunga akhir 2027 di 4,6%, mengisyaratkan dua kenaikan lanjutan.",
    source: "Roberts Wealth / Federal Reserve SEP",
    url: "https://robertswealth.com/weekly-market-commentary-december-13-2026/",
    date: "13 Des 2026",
    major: true,
  },
  {
    category: "Global",
    headline: "Wall Street rebound dipimpin saham chip: S&P 500 +1,17%, Nasdaq +1,48%",
    summary:
      "Bursa AS ditutup menguat pada Rabu 16 Desember 2026 — S&P 500 naik 1,17% ke 6.974,08, Nasdaq naik 1,48% ke 23.448,50, Dow Jones naik 0,43% — memutus pelemahan lima hari beruntun, dipimpin reli saham chip termasuk Micron dan AMD.",
    source: "Bareksa",
    url: "https://www.bareksa.com/berita/bareksa-insight/2026-12-17/bareksa-insight-bi-rate-naik-625-ihsg-turun-4-hari-beruntun",
    date: "17 Des 2026",
  },
  {
    category: "Komoditas",
    headline: "Minyak melonjak: Brent US$86,18 dan WTI US$78,34 per barel",
    summary:
      "Harga minyak naik tajam pada 16 Desember 2026 — Brent menguat 3,62% ke US$86,18 dan WTI naik 2,97% ke US$78,34 per barel — didorong serangan kapal tanker di Timur Tengah dan penurunan persediaan minyak mentah AS sebesar 2,1 juta barel.",
    source: "FSF / EIA",
    url: "https://www.fsf.co.id/berita/3942/wti-dan-brent-kembali-menguat-serangan-kapal-tanker-di-timur-tengah-picu-kekhawatiran-pasokan",
    date: "17 Des 2026",
    major: true,
  },
  {
    category: "Komoditas",
    headline: "Harga batu bara tembus US$160,65/ton, tertinggi sejak Mei 2023",
    summary:
      "Harga batu bara mencapai US$160,65 per ton pada 16 Desember 2026, level tertinggi sejak Mei 2023 — sentimen positif bagi emiten batu bara BEI di tengah tekanan suku bunga domestik.",
    source: "Konfirm Morning Briefing",
    url: "https://konfirm.news/briefings/2026-12-17-am",
    date: "17 Des 2026",
  },
  {
    category: "Komoditas",
    headline: "Emas spot turun ke US$3.660,83/ons, terendah dua pekan",
    summary:
      "Emas spot melemah 1,19% ke US$3.660,83 per ons troi pada 16 Desember 2026, level terendah dalam dua pekan, seiring penguatan dolar dan sikap hawkish bank sentral.",
    source: "Konfirm Morning Briefing",
    url: "https://konfirm.news/briefings/2026-12-17-am",
    date: "17 Des 2026",
  },
];
