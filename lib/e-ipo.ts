import "server-only";

import { PAST_IPOS_ARCHIVE } from "./e-ipo-data";

/**
 * E-IPO dataset — every IDX IPO from 2020 to today, the live e-IPO pipeline,
 * and ringkasan-prospektus offering breakdowns for the 2026 cohort.
 *
 * Past IPOs 2020–2025 live in lib/e-ipo-data.ts (310 rows; yearly counts
 * reconcile exactly with BEI's official counts). 2026 rows, the upcoming
 * pipeline, and the prospectus breakdowns are curated here from the OJK 2026
 * issuance summary, e-ipo.co.id, BEI listing announcements, and the
 * prospectus-based reporting cited per company in OFFERING_DETAILS.
 * A figure no source states stays null and renders "—" — never estimated.
 * Live prices come from Yahoo Finance in bulk (v7 quote + crumb handshake,
 * the same pattern as lib/market-data/global.ts); per-IPO performance series
 * come from the keyless v8 chart API.
 */

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type PastIpo = {
  ticker: string;
  company: string;
  /** ISO listing date. */
  listingDate: string;
  ipoPrice: number | null;
  sharesOffered: number | null;
  /** Gross proceeds in full Rupiah. */
  proceeds: number | null;
  underwriters: string[];
  board: string | null;
  /** First-day close vs IPO price in percent; researched for 2026 only. */
  firstDayClosePct?: number | null;
  firstDayAra?: boolean;
};

export type IpoStage = "bookbuilding" | "offering" | "waiting";

export type UpcomingIpo = {
  ticker: string;
  company: string;
  stage: IpoStage;
  stageLabel: string;
  priceRange: [number, number] | null;
  finalPrice: number | null;
  maxShares: number;
  pctCapital: number | null;
  maxProceeds: number | null;
  underwriters: string[];
  warrants: string | null;
  bookBuilding: string | null;
  offeringPeriod: string | null;
  listingDate: string | null;
  note: string | null;
  /** Structured phase dates (ISO) driving the board's live highlight; the
   * strings above remain the display copy. */
  bookBuildingStart?: string;
  bookBuildingEnd?: string;
  offeringStart?: string;
  offeringEnd?: string;
};

export type ProceedUse = {
  label: string;
  /** Percent of net proceeds as stated in the ringkasan prospektus. */
  pct: number | null;
  /** Rupiah amount when the prospectus states one. */
  amount: number | null;
  approx?: boolean;
};

export type OfferingDetail = {
  pctCapital: number | null;
  /** Total listed shares after the IPO, only where a source states the total
   * itself (BEI announcements / prospectus reporting) — never back-solved
   * from the offered percentage. Used for a live market-cap figure. */
  totalShares?: number;
  newShares: number | null;
  divestmentShares: number | null;
  divestmentNote: string | null;
  nominal: number | null;
  priceRange: [number, number] | null;
  warrants: string | null;
  effectiveLabel: string | null;
  offeringLabel: string | null;
  uses: ProceedUse[];
  usesNote: string | null;
  sources: string[];
};

/* ------------------------------------------------------------------ */
/* 2026 cohort (listed)                                                */
/* ------------------------------------------------------------------ */

export const PAST_IPOS_2026: PastIpo[] = [
  { ticker: "WBSA", company: "PT BSA Logistics Indonesia Tbk", listingDate: "2026-04-10", ipoPrice: 168, sharesOffered: 1800000000, proceeds: 302400000000, underwriters: ["PT Semesta Indovest Sekuritas", "PT OCBC Sekuritas Indonesia", "PT Indo Capital Sekuritas"], board: "Pengembangan", firstDayClosePct: 34.52, firstDayAra: true },
  { ticker: "JELI", company: "PT Niramas Utama Tbk", listingDate: "2026-07-07", ipoPrice: 900, sharesOffered: 266000000, proceeds: 239400000000, underwriters: ["PT Sucor Sekuritas"], board: "Pengembangan", firstDayClosePct: 25, firstDayAra: true },
  { ticker: "JECX", company: "PT Nitrasanata Dharma Tbk", listingDate: "2026-07-07", ipoPrice: 1250, sharesOffered: 487983500, proceeds: 609980000000, underwriters: ["PT Trimegah Sekuritas Indonesia Tbk"], board: "Utama", firstDayClosePct: 24.8, firstDayAra: false },
  { ticker: "BACH", company: "PT Bach Multi Global Tbk", listingDate: "2026-07-08", ipoPrice: 442, sharesOffered: 615000000, proceeds: 271830000000, underwriters: ["PT Erdikha Elit Sekuritas"], board: null, firstDayClosePct: 24.43, firstDayAra: false },
  { ticker: "EMMI", company: "PT Esa Medika Mandiri Tbk", listingDate: "2026-07-08", ipoPrice: 470, sharesOffered: 522857000, proceeds: 245740000000, underwriters: ["PT BRI Danareksa Sekuritas", "PT INA Sekuritas Indonesia"], board: "Pengembangan", firstDayClosePct: 17.02, firstDayAra: false },
  { ticker: "PRDL", company: "PT Prodia Diagnostic Line Tbk", listingDate: "2026-07-09", ipoPrice: 120, sharesOffered: 522900000, proceeds: 62750000000, underwriters: ["PT Sucor Sekuritas"], board: null, firstDayClosePct: 35, firstDayAra: true },
  { ticker: "BUAT", company: "PT Bumi Atsiri Prima Tbk", listingDate: "2026-12-09", ipoPrice: 168, sharesOffered: 534000000, proceeds: 89712000000, underwriters: ["PT MNC Sekuritas"], board: null, firstDayClosePct: 4.17, firstDayAra: false },
  { ticker: "RANS", company: "PT Rans Entertainmen Indonesia Tbk", listingDate: "2026-07-10", ipoPrice: 170, sharesOffered: 2525000000, proceeds: 429250000000, underwriters: ["PT Trimegah Sekuritas Indonesia Tbk"], board: "Pengembangan", firstDayClosePct: 34.12, firstDayAra: true },
];

/** Every listed IPO 2020 → 2026, newest first. */
export const PAST_IPOS_ALL: PastIpo[] = [...PAST_IPOS_ARCHIVE, ...PAST_IPOS_2026].sort((a, b) =>
  a.listingDate < b.listingDate ? 1 : -1,
);

/* ------------------------------------------------------------------ */
/* Yearly summary                                                      */
/* ------------------------------------------------------------------ */

export type YearSummary = {
  year: number;
  count: number;
  /** Sum of sourced gross proceeds; null when coverage is too thin to total. */
  totalProceeds: number | null;
  largestTicker: string | null;
  largestProceeds: number | null;
};

function buildYearSummaries(): YearSummary[] {
  const years = [...new Set(PAST_IPOS_ALL.map((ipo) => Number(ipo.listingDate.slice(0, 4))))].sort((a, b) => b - a);
  return years.map((year) => {
    const rows = PAST_IPOS_ALL.filter((ipo) => Number(ipo.listingDate.slice(0, 4)) === year);
    const withProceeds = rows.filter((ipo) => ipo.proceeds != null);
    const coverage = rows.length ? withProceeds.length / rows.length : 0;
    const largest = withProceeds.reduce<PastIpo | null>(
      (best, ipo) => (best == null || (ipo.proceeds ?? 0) > (best.proceeds ?? 0) ? ipo : best),
      null,
    );
    return {
      year,
      count: rows.length,
      totalProceeds: coverage >= 0.9 ? withProceeds.reduce((sum, ipo) => sum + (ipo.proceeds ?? 0), 0) : null,
      largestTicker: largest?.ticker ?? null,
      largestProceeds: largest?.proceeds ?? null,
    };
  });
}

export const YEAR_SUMMARIES: YearSummary[] = buildYearSummaries();

export const YEAR_SOURCES: Record<number, string> = {
  2020: "Lampiran tesis underpricing Unpad (data BEI); sahamu.com; daftar saham BEI (idx.co.id)",
  2021: "OJK Capital Market Fact Book 2021; daftar saham BEI",
  2022: "OJK Capital Market Fact Book 2022; daftar saham BEI",
  2023: "IDX — Newly Listed Stock Performance (idx.co.id, per 30 Sep 2026)",
  2024: "IDX — Newly Listed Stock Performance (idx.co.id, per 30 Sep 2026)",
  2025: "IDX — Newly Listed Stock Performance (idx.co.id, per 30 Sep 2026)",
  2026: "OJK — Ikhtisar Emisi Efek 2026; e-ipo.co.id; pengumuman pencatatan BEI",
};

/* ------------------------------------------------------------------ */
/* Upcoming pipeline (status per 7 Dec 2026)                           */
/* ------------------------------------------------------------------ */

export const UPCOMING_IPOS: UpcomingIpo[] = [
  {
    ticker: "ANDA",
    company: "PT Andalan Artha Primanusa Tbk",
    stage: "offering",
    stageLabel: "Masa penawaran",
    priceRange: [158, 189],
    finalPrice: 189,
    maxShares: 1676000000,
    pctCapital: 25.1,
    maxProceeds: 316760000000,
    underwriters: ["PT Henan Putihrai Sekuritas"],
    warrants: "Waran Seri I hingga 239.429.000 waran (7:1), harga pelaksanaan Rp695",
    bookBuilding: "5–17 Nov 2026",
    offeringPeriod: "8–11 Des 2026",
    listingDate: "2026-12-15",
    bookBuildingStart: "2026-11-05",
    bookBuildingEnd: "2026-11-17",
    offeringStart: "2026-12-08",
    offeringEnd: "2026-12-11",
    note: null,
  },
];

export const PIPELINE_NOTE =
  "Selain nama di atas, BEI mencatat 7 perusahaan lain dalam antrean registrasi IPO (per 4 Des 2026): 3 bahan baku (basic materials), 2 kesehatan, 1 energi, 1 keuangan. Namanya belum dipublikasikan BEI.";

/**
 * Origin of the e-IPO system itself. Sources: IDX Annual Report 2020 and the
 * joint OJK–SRO press release of 10 Aug 2020 (soft launch, coinciding with
 * the 43rd anniversary of the capital market's reactivation); POJK No.
 * 41/POJK.04/2020 (2 Jul 2020, effective 1 Jan 2021); OJK decree
 * Kep-45/D.04/2020 appointing BEI, KPEI and KSEI as system providers. No
 * official source names a first IPO run through e-IPO (adoption was phased
 * through H2 2020), so none is claimed here.
 */
export const EIPO_ABOUT = {
  launchedLabel: "10 Agustus 2020",
  text: "Sistem e-IPO (e-ipo.co.id) diluncurkan OJK bersama SRO — BEI, KPEI, dan KSEI — pada 10 Agustus 2020, bertepatan dengan HUT ke-43 pengaktifan kembali pasar modal Indonesia, berdasarkan POJK No. 41/POJK.04/2020. Penggunaannya menjadi wajib mulai 1 Januari 2021 untuk penawaran umum yang memakai penjamin emisi dan akan dicatatkan di bursa. Sebelum e-IPO, pemesanan saham IPO dilakukan manual lewat perusahaan sekuritas; sejak e-IPO seluruh proses — dari penjajakan minat sampai distribusi saham ke akun efek — berjalan elektronik dan terpusat, dan investor cukup memesan lewat e-ipo.co.id atau partisipan sistem di sekuritasnya. BEI/OJK tidak mencatat secara resmi IPO pertama yang memakai sistem ini karena adopsinya berjalan bertahap sepanjang 2020.",
  flow: [
    { step: "Penawaran awal", desc: "Book building — investor menyatakan minat; harga penawaran final ditetapkan dari hasil penjajakan." },
    { step: "Penawaran umum", desc: "Pemesanan mengikat selama 3–5 hari kerja; dana ditampung di RDN investor." },
    { step: "Penjatahan", desc: "Alokasi saham ditetapkan; pesanan yang tidak teralokasi dananya dikembalikan (refund)." },
    { step: "Distribusi elektronik", desc: "Saham masuk ke akun efek investor di KSEI." },
    { step: "Pencatatan", desc: "Saham resmi tercatat dan mulai diperdagangkan di BEI." },
  ],
  sources: [
    "BEI — Laporan Tahunan 2020; siaran pers bersama OJK–SRO, 10 Agu 2020",
    "POJK No. 41/POJK.04/2020 tentang Penawaran Umum Secara Elektronik (2 Jul 2020; efektif 1 Jan 2021)",
    "Kep-45/D.04/2020 — BEI, KPEI, KSEI sebagai Penyedia Sistem Penawaran Umum Elektronik",
  ],
};

/* ------------------------------------------------------------------ */
/* Prospectus breakdowns + company summaries (2026 cohort)             */
/* ------------------------------------------------------------------ */

/** Official offering documents on e-ipo.co.id (verified document ids). */
export type ProspectusDoc = { label: string; href: string };
export const PROSPECTUS_DOCS: Record<string, ProspectusDoc[]> = {
  ANDA: [
    { label: "Prospektus", href: "https://e-ipo.co.id/pipeline/get-propectus-file?id=356&type=" },
    { label: "Ringkasan Prospektus", href: "https://e-ipo.co.id/pipeline/get-propectus-file?id=356&type=summary" },
    { label: "Informasi Tambahan Prospektus Ringkas", href: "https://e-ipo.co.id/pipeline/get-additional-info?id=356" },
  ],
  BUAT: [
    { label: "Prospektus", href: "https://e-ipo.co.id/pipeline/get-propectus-file?id=357&type=" },
    { label: "Ringkasan Prospektus", href: "https://e-ipo.co.id/pipeline/get-propectus-file?id=357&type=summary" },
    { label: "Informasi Tambahan Prospektus Ringkas", href: "https://e-ipo.co.id/pipeline/get-additional-info?id=357" },
  ],
};

export const OFFERING_DETAILS: Record<string, OfferingDetail> = {
  BUAT: {
    pctCapital: 25.02, newShares: 534000000, divestmentShares: null, divestmentNote: null,
    nominal: 50, priceRange: [135, 190], warrants: null,
    effectiveLabel: "30 Nov 2026", offeringLabel: "1–7 Des 2026",
    uses: [
      { label: "Modal kerja — pembelian bahan baku minyak nilam (patchouli)", pct: 70, amount: null, approx: true },
      { label: "Modal kerja — pembelian bahan baku minyak pala (nutmeg)", pct: 20, amount: null, approx: true },
      { label: "Modal kerja — pembelian bahan baku kulit massoia", pct: 10, amount: null, approx: true },
    ],
    usesNote: "Seluruh dana bersih IPO dialokasikan untuk modal kerja pembelian bahan baku melalui kemitraan penyuling/kelompok pemasok.",
    sources: ["Ringkasan Prospektus BUAT via e-ipo.co.id", "Ajaib — pembacaan Prospektus BUAT (rincian penggunaan dana)"],
  },
  ANDA: {
    pctCapital: 25.1, newShares: 1676000000, divestmentShares: null, divestmentNote: null,
    nominal: 10, priceRange: [158, 189],
    warrants: "Waran Seri I hingga 239.429.000 waran, diterbitkan cuma-cuma dengan rasio 7:1 (7 saham baru → 1 waran); harga pelaksanaan Rp695; periode pelaksanaan 1 Jun 2027 – 1 Des 2028; potensi dana tambahan ±Rp166,40 miliar untuk modal kerja.",
    effectiveLabel: null, offeringLabel: null,
    uses: [
      { label: "Pelunasan seluruh sisa pokok kredit PT Radana Bhaskara Finance Tbk", pct: 21.26, amount: 65010000000, approx: true },
      { label: "Pelunasan sebagian pokok kredit PT Bank Mandiri (Persero) Tbk", pct: 13.74, amount: 42000000000, approx: true },
      { label: "Modal kerja — BBM armada & alat berat", pct: 20.14, amount: null, approx: true },
      { label: "Modal kerja — upah, tunjangan & fasilitas tenaga kerja operasional langsung", pct: 30.98, amount: null, approx: true },
      { label: "Modal kerja — perawatan & pengadaan suku cadang, pelumas & ban", pct: 13.88, amount: null, approx: true },
    ],
    usesNote: "Persentase dari dana bersih pada penawaran maksimum (Rp189). Tranche modal kerja 65% dirinci per Prospektus Ringkas/IDXChannel.",
    sources: ["Prospektus Ringkas ANDA, 5 Nov 2026 (via Pluang; Periskop)", "Prospektus Awal ANDA via e-ipo.co.id", "IDXChannel — rincian penggunaan dana ANDA"],
  },
  WBSA: {
    pctCapital: 20.75,
    totalShares: 8675000000, newShares: 1800000000, divestmentShares: null, divestmentNote: null,
    nominal: 40, priceRange: [150, 170], warrants: "Tidak ada",
    effectiveLabel: null, offeringLabel: "dibuka 2 Apr 2026",
    uses: [
      { label: "Akuisisi 99,99% PT Bermuda Inovasi Logistik dari PT Bermuda Nusantara Logistik (transaksi afiliasi; tuntas 25 Jun 2026)", pct: null, amount: 215000000000 },
      { label: "Sisa dana bersih — modal kerja dan ekspansi usaha", pct: null, amount: null },
    ],
    usesNote: "Rencana penggunaan dana dalam prospektus berbentuk nominal tetap (bukan persentase).",
    sources: ["Pengumuman pencatatan BEI Peng-P-00518/BEI.PP1/04-2026", "Keterbukaan informasi WBSA ke OJK/BEI, 26 Jun 2026", "OJK — Ikhtisar Emisi Efek 2026"],
  },
  JELI: {
    pctCapital: 21.01,
    totalShares: 1266000000, newShares: 266000000, divestmentShares: null, divestmentNote: null,
    nominal: 100, priceRange: [900, 1120], warrants: null,
    effectiveLabel: null, offeringLabel: "1–3 Jul 2026",
    uses: [
      { label: "Setoran modal ke anak usaha PT NPS (Niramas Pandaan Sejahtera) — belanja modal ekspansi kapasitas produksi permen gummy & jelly", pct: 56.7, amount: null },
      { label: "Pembelian mesin & peralatan produksi, peningkatan kapasitas gudang dan efisiensi logistik", pct: 10.04, amount: null },
      { label: "Pelunasan sebagian utang jangka pendek", pct: 10.9, amount: null },
      { label: "Modal kerja (pengadaan bahan baku, operasional, pengembangan usaha)", pct: 22.36, amount: null },
    ],
    usesNote: "Struktur final untuk penawaran terlaksana 266 juta saham (dari rencana awal hingga 350 juta saham).",
    sources: ["Prospektus JELI via e-ipo.co.id (1 Jul 2026)", "KabarBursa; Industry.co.id — rincian penggunaan dana final", "OJK — Ikhtisar Emisi Efek 2026"],
  },
  JECX: {
    pctCapital: 15, newShares: 325322300, divestmentShares: 162661200,
    divestmentNote: "Saham divestasi 162.661.200 lembar (5,00%) milik DR. Dr. Waldensius Girsang — hasilnya (±Rp203,33 miliar) diterima pemegang saham penjual, bukan perusahaan.",
    nominal: 16, priceRange: [1200, 1400], warrants: "Tidak ada",
    effectiveLabel: null, offeringLabel: "1–3 Jul 2026",
    uses: [
      { label: "Disalurkan ke anak usaha — pelunasan utang anak usaha (Bali, Semarang, Sulawesi) & modal kerja", pct: 30.33, amount: 185000000000, approx: true },
      { label: "Pelunasan utang bank perusahaan — BCA Rp40 miliar + HSBC Indonesia Rp100 miliar", pct: 22.95, amount: 140000000000, approx: true },
      { label: "Sisa — modal kerja perusahaan (termasuk gaji karyawan hingga akhir 2027)", pct: null, amount: null },
    ],
    usesNote: null,
    sources: ["Analisis prospektus JECX — Aluna; MediaKompeten", "Pluang — rincian komponen dana JECX", "OJK — Ikhtisar Emisi Efek 2026"],
  },
  BACH: {
    pctCapital: 15.06,
    totalShares: 4084430000, newShares: 615000000, divestmentShares: null, divestmentNote: null,
    nominal: 50, priceRange: [400, 500], warrants: "Tidak ada",
    effectiveLabel: "29 Jun 2026", offeringLabel: "1–3 Jul 2026",
    uses: [
      { label: "Modal kerja — pembayaran ke pemasok untuk pengadaan genset (penjualan & rental), disalurkan sebagai setoran modal ke anak usaha", pct: 70.11, amount: 213480000000 },
      { label: "Pelunasan sebagian pinjaman PT Bank Permata Tbk (fasilitas Omnibus Revolving Loan jangka panjang)", pct: 29.89, amount: 91020000000 },
    ],
    usesNote: "Nominal penggunaan dana disusun prospektus pada estimasi dana ±Rp304,5 miliar; dana terlaksana pada harga final Rp442 sebesar Rp271,83 miliar.",
    sources: ["Riset IPO Kiwoom Sekuritas — mengutip Prospektus BACH", "Analisis prospektus BACH — Aluna; Pluang", "OJK — Ikhtisar Emisi Efek 2026"],
  },
  EMMI: {
    pctCapital: 30,
    totalShares: 1742857000, newShares: 522857000, divestmentShares: null, divestmentNote: null,
    nominal: 50, priceRange: [446, 515], warrants: null,
    effectiveLabel: null, offeringLabel: "2–6 Jul 2026",
    uses: [
      { label: "Pelunasan sebagian pokok pinjaman", pct: null, amount: 50000000000, approx: true },
      { label: "Belanja modal — pembangunan gedung pabrik baru di Cikupa, Tangerang", pct: 11.8, amount: null, approx: true },
      { label: "Modal kerja — pengadaan persediaan alat kesehatan/barang proyek, bahan baku, kebutuhan operasional proyek", pct: 68.7, amount: null, approx: true },
    ],
    usesNote: "Persentase bersifat hingga (maksimum) per laporan IPO Ajaib Sekuritas yang mengutip prospektus.",
    sources: ["Laporan IPO Ajaib Sekuritas — mengutip Prospektus EMMI", "Pengumuman BEI Peng-P-00869/BEI.PP1/07-2026", "OJK — Ikhtisar Emisi Efek 2026"],
  },
  PRDL: {
    pctCapital: 30, newShares: 522900000, divestmentShares: null,
    divestmentNote: "Termasuk program alokasi saham karyawan (ESA) hingga 36.600.000 saham di dalam penawaran.",
    nominal: 50, priceRange: [100, 120], warrants: null,
    effectiveLabel: "29 Jun 2026", offeringLabel: "1–7 Jul 2026",
    uses: [
      { label: "Pelunasan pokok pinjaman bank — PT Bank Central Asia Tbk (BCA) dan PT Bank Pan Indonesia Tbk (Bank Panin)", pct: 62, amount: 35666666667, approx: true },
      { label: "Belanja modal — mesin produksi, alat kalibrasi, kendaraan operasional, sistem perangkat lunak, relayout area produksi, AHU Laboratorium Biomolekuler", pct: 28.92, amount: null, approx: true },
      { label: "Modal kerja — bahan baku, biaya produk & pengembangan, penjualan & pemasaran", pct: 8.51, amount: null, approx: true },
    ],
    usesNote: null,
    sources: ["Prospektus Awal PRDL via Emitenhub; Pluang", "Prospektus PRDL via e-ipo.co.id", "OJK — Ikhtisar Emisi Efek 2026"],
  },
  RANS: {
    pctCapital: 20.02,
    totalShares: 12609250000, newShares: 2525000000, divestmentShares: null, divestmentNote: null,
    nominal: null, priceRange: [135, 170], warrants: null,
    effectiveLabel: null, offeringLabel: "2–8 Jul 2026",
    uses: [
      { label: "Modal kerja promosi konser — penyelenggaraan konser nasional & internasional", pct: 37.61, amount: 161400000000, approx: true },
      { label: "Akuisisi 51% PT Rans Kosmetika Indonesia (merek kecantikan Slavina)", pct: 19.8, amount: 85000000000, approx: true },
      { label: "Belanja modal — taman bermain edukasi Cipungland", pct: 18.64, amount: 80000000000, approx: true },
      { label: "Pengembangan bisnis AI — joint venture dengan PT Feedloop Global Teknologi", pct: 8.15, amount: 35000000000, approx: true },
      { label: "Percepatan pelunasan seluruh pinjaman PT Bank Negara Indonesia (Persero) Tbk (BNI)", pct: 6.98, amount: 29950000000, approx: true },
      { label: "Setoran modal ke anak usaha RNS — pengembangan usaha & jaringan", pct: 8.82, amount: 37900000000, approx: true },
    ],
    usesNote: null,
    sources: ["Prospektus Ringkas RANS, 23 Jun 2026 (via Bareksa)", "Ajaib — rincian penggunaan dana RANS", "OJK — Ikhtisar Emisi Efek 2026"],
  },
};

export const COMPANY_SUMMARIES: Record<string, string> = {
  BUAT: "PT Bumi Atsiri Prima Tbk adalah produsen minyak atsiri (essential oil) — produk utamanya minyak nilam (patchouli), minyak pala, dan kulit massoia — yang bahan bakunya dipasok melalui kemitraan dengan penyuling dan kelompok pemasok. IPO-nya melepas 534 juta saham baru (25,02% modal ditempatkan pasca-IPO) dan seluruh dana bersihnya dialokasikan untuk modal kerja pembelian bahan baku.",
  ANDA: "PT Andalan Artha Primanusa Tbk adalah calon emiten yang operasionalnya bertumpu pada armada dan alat berat — struktur penggunaan dana IPO-nya didominasi pelunasan kredit (35%) dan modal kerja operasional: BBM armada & alat berat, upah tenaga operasional langsung, serta perawatan dan suku cadang. Penawarannya disertai Waran Seri I dengan rasio 7:1.",
  WBSA: "PT BSA Logistics Indonesia Tbk adalah perusahaan jasa logistik. IPO-nya melepas 1,8 miliar saham baru (20,75% modal pasca-IPO); Rp215 miliar dari dana hasil IPO dipakai mengakuisisi 99,99% PT Bermuda Inovasi Logistik (tuntas 25 Juni 2026) dan sisanya menjadi modal kerja dan ekspansi usaha.",
  JELI: "PT Niramas Utama Tbk adalah produsen makanan dan minuman pemilik merek Inaco (jelly, nata de coco, permen gummy). Penawaran awalnya hingga 350 juta saham dan terlaksana 266 juta saham (21,01%); mayoritas dana disuntikkan ke anak usaha PT Niramas Pandaan Sejahtera untuk ekspansi kapasitas produksi permen gummy dan jelly.",
  JECX: "PT Nitrasanata Dharma Tbk adalah operator jaringan rumah sakit mata Jakarta Eye Center (JEC). IPO-nya satu-satunya di 2026 yang memadukan saham baru (10,00%) dengan saham divestasi pemegang saham existing (5,00%); dana saham baru dipakai melunasi utang anak usaha dan utang bank perusahaan (BCA dan HSBC Indonesia).",
  BACH: "PT Bach Multi Global Tbk bergerak di perdagangan dan penyewaan genset (generator set). IPO-nya melepas 615 juta saham baru (15,06%); dana hasil IPO dialokasikan untuk modal kerja pengadaan genset melalui anak usaha dan pelunasan sebagian pinjaman PT Bank Permata Tbk.",
  EMMI: "PT Esa Medika Mandiri Tbk bergerak di pengadaan alat kesehatan dan barang proyek medis. IPO-nya melepas 522,86 juta saham baru (30,00%) di Papan Pengembangan; dananya untuk pelunasan sebagian pinjaman, pembangunan gedung pabrik baru di Cikupa, Tangerang, dan modal kerja proyek.",
  PRDL: "PT Prodia Diagnostic Line Tbk adalah produsen produk diagnostik in-vitro (reagen dan instrumen laboratorium) dari grup Prodia. Penawarannya 522,9 juta saham baru (30,00%) termasuk program alokasi saham karyawan (ESA) hingga 36,6 juta saham; mayoritas dana untuk pelunasan pinjaman BCA dan Bank Panin.",
  RANS: "PT Rans Entertainmen Indonesia Tbk adalah perusahaan hiburan grup RANS Entertainment — promotor konser, taman bermain edukasi Cipungland, dan merek kecantikan Slavina. IPO-nya merupakan yang terbesar kedua di 2026 (Rp429,25 miliar) dan ditutup di harga puncak kisaran book building, Rp170.",
};

/* ------------------------------------------------------------------ */
/* Live prices (bulk, Yahoo v7 + crumb)                                */
/* ------------------------------------------------------------------ */

type YahooQuoteBody = {
  quoteResponse?: { result?: Array<{ symbol?: string; regularMarketPrice?: number }> };
};

let crumbSession: { cookie: string; crumb: string; at: number } | null = null;
let priceCache: { at: number; prices: Map<string, number> } | null = null;
const PRICE_TTL_MS = 300_000;

async function fetchCrumbSession(): Promise<{ cookie: string; crumb: string } | null> {
  try {
    const seed = await fetch("https://fc.yahoo.com", { headers: { "User-Agent": UA } });
    const cookies = (seed.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).filter(Boolean);
    if (!cookies.length) return null;
    const cookie = cookies.join("; ");
    const res = await fetch("https://query1.finance.yahoo.com/v1/test/getcrumb", {
      headers: { "User-Agent": UA, Cookie: cookie },
    });
    if (!res.ok) return null;
    const crumb = (await res.text()).trim();
    if (!crumb || crumb.length > 64 || /[<>{}\s]/.test(crumb)) return null;
    return { cookie, crumb };
  } catch {
    return null;
  }
}

/** Latest price per ticker for the whole IPO archive (bulk v7 quotes). */
export async function getBulkLivePrices(tickers: string[]): Promise<Map<string, number>> {
  // Bulk callers (the board) may reuse the warm cache; small callers (a detail
  // page) always fetch fresh and merge, so a single-ticker fetch can never
  // poison the board's cache.
  if (tickers.length > 5 && priceCache && Date.now() - priceCache.at < PRICE_TTL_MS) {
    return new Map([...priceCache.prices].filter(([ticker]) => tickers.includes(ticker)));
  }
  const prices = new Map<string, number>(priceCache?.prices ?? []);
  try {
    if (!crumbSession || Date.now() - crumbSession.at > 1_200_000) {
      const session = await fetchCrumbSession();
      crumbSession = session ? { ...session, at: Date.now() } : null;
    }
    if (crumbSession) {
      for (let i = 0; i < tickers.length; i += 100) {
        const symbols = tickers.slice(i, i + 100).map((t) => `${t}.JK`).join(",");
        const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(symbols)}&crumb=${encodeURIComponent(crumbSession.crumb)}`;
        const res = await fetch(url, { headers: { "User-Agent": UA, Cookie: crumbSession.cookie } });
        if (!res.ok) continue;
        const body = (await res.json()) as YahooQuoteBody;
        for (const row of body.quoteResponse?.result ?? []) {
          if (row.symbol && row.regularMarketPrice != null && Number.isFinite(row.regularMarketPrice)) {
            prices.set(row.symbol.replace(/\.JK$/, ""), row.regularMarketPrice);
          }
        }
      }
    }
  } catch {
    /* Prices stay empty; the UI renders "—". */
  }
  if (prices.size > 0) priceCache = { at: Date.now(), prices };
  return prices;
}

export type PastIpoRow = PastIpo & { livePrice: number | null; returnSinceIpo: number | null };

export async function getPastIpoRows(): Promise<PastIpoRow[]> {
  const prices = await getBulkLivePrices(PAST_IPOS_ALL.map((ipo) => ipo.ticker));
  return PAST_IPOS_ALL.map((ipo) => {
    const livePrice = prices.get(ipo.ticker) ?? null;
    return {
      ...ipo,
      livePrice,
      returnSinceIpo:
        livePrice != null && ipo.ipoPrice != null && ipo.ipoPrice > 0
          ? (livePrice / ipo.ipoPrice - 1) * 100
          : null,
    };
  });
}

/* ------------------------------------------------------------------ */
/* Performance since IPO (Yahoo v8 chart closes)                       */
/* ------------------------------------------------------------------ */

export type IpoPerformance = {
  points: { time: string; value: number }[];
  high: number | null;
  low: number | null;
};

const perfCache = new Map<string, { at: number; data: IpoPerformance }>();

export async function getIpoPerformance(ticker: string, listingDate: string): Promise<IpoPerformance> {
  const cached = perfCache.get(ticker);
  if (cached && Date.now() - cached.at < 3_600_000) return cached.data;
  const empty: IpoPerformance = { points: [], high: null, low: null };
  try {
    const start = Math.floor(new Date(`${listingDate}T00:00:00Z`).getTime() / 1000);
    const ageDays = (Date.now() / 1000 - start) / 86_400;
    const interval = ageDays <= 370 ? "1d" : "1wk";
    const url = `https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(`${ticker}.JK`)}?period1=${start}&period2=${Math.floor(Date.now() / 1000)}&interval=${interval}`;
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok) return empty;
    const body = (await res.json()) as {
      chart?: { result?: Array<{ timestamp?: number[]; indicators?: { quote?: Array<{ close?: (number | null)[] }> } }> };
    };
    const result = body.chart?.result?.[0];
    const stamps = result?.timestamp ?? [];
    const closes = result?.indicators?.quote?.[0]?.close ?? [];
    const points: { time: string; value: number }[] = [];
    let high: number | null = null;
    let low: number | null = null;
    stamps.forEach((ts, i) => {
      const close = closes[i];
      if (close == null || !Number.isFinite(close)) return;
      points.push({ time: new Date(ts * 1000).toISOString().slice(0, 10), value: Math.round(close * 100) / 100 });
      high = high == null ? close : Math.max(high, close);
      low = low == null ? close : Math.min(low, close);
    });
    const data: IpoPerformance = { points, high, low };
    if (points.length > 0) perfCache.set(ticker, { at: Date.now(), data });
    return data;
  } catch {
    return empty;
  }
}

/* ------------------------------------------------------------------ */
/* Lookup                                                              */
/* ------------------------------------------------------------------ */

export function findPastIpo(ticker: string): PastIpo | null {
  return PAST_IPOS_ALL.find((ipo) => ipo.ticker === ticker.toUpperCase()) ?? null;
}

export function findUpcomingIpo(ticker: string): UpcomingIpo | null {
  return UPCOMING_IPOS.find((ipo) => ipo.ticker === ticker.toUpperCase()) ?? null;
}

/* ------------------------------------------------------------------ */
/* Live highlight for the upcoming board                               */
/* ------------------------------------------------------------------ */

const HIGHLIGHT_DATE_FMT = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

function fmtHighlightDate(iso: string): string {
  return HIGHLIGHT_DATE_FMT.format(new Date(`${iso}T12:00:00+07:00`));
}

/** Today's date in Jakarta as an ISO date string (YYYY-MM-DD). */
export function jakartaTodayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function dayDiff(fromIso: string, toIso: string): number {
  const parse = (iso: string) => {
    const [y, m, d] = iso.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((parse(toIso) - parse(fromIso)) / 86_400_000);
}

export type UpcomingHighlight = { label: string };

/**
 * The live-phase highlight for an upcoming IPO, or null when nothing about
 * it is happening right now. Priority: imminent listing, then a running
 * offering, then a running book building, then a finished offering that is
 * still waiting for its listing day.
 */
export function getUpcomingHighlight(ipo: UpcomingIpo, todayIso: string): UpcomingHighlight | null {
  if (ipo.listingDate && todayIso > ipo.listingDate) return null;
  if (ipo.listingDate) {
    const inDays = dayDiff(todayIso, ipo.listingDate);
    if (inDays >= 0 && inDays <= 3) {
      const when = inDays === 0 ? "Listing hari ini" : inDays === 1 ? "Listing besok" : `Listing ${inDays} hari lagi`;
      return { label: `${when} — ${fmtHighlightDate(ipo.listingDate)}` };
    }
  }
  if (ipo.offeringStart && ipo.offeringEnd && todayIso >= ipo.offeringStart && todayIso <= ipo.offeringEnd) {
    return { label: `Masa penawaran sedang berjalan — berakhir ${fmtHighlightDate(ipo.offeringEnd)}` };
  }
  if (ipo.bookBuildingStart && ipo.bookBuildingEnd && todayIso >= ipo.bookBuildingStart && todayIso <= ipo.bookBuildingEnd) {
    return { label: `Book building sedang berjalan — berakhir ${fmtHighlightDate(ipo.bookBuildingEnd)}` };
  }
  if (ipo.offeringEnd && todayIso > ipo.offeringEnd && ipo.listingDate && dayDiff(todayIso, ipo.listingDate) > 3) {
    return { label: `Penawaran selesai — listing ${fmtHighlightDate(ipo.listingDate)}` };
  }
  return null;
}
