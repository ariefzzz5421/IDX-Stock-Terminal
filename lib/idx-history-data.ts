/**
 * Sejarah BEI & IHSG — shared timeline data (client-safe: no server imports).
 *
 * Event facts and "IHSG saat itu" levels are sourced per event (BEI/IDX Fact
 * Book, OJK statistics, Wikipedia's IDX Composite milestone tables, and the
 * Indonesian financial press) — a level a source did not state stays null and
 * renders "—", never estimated. See lib/idx-history.ts for the live series.
 */

export type HistoryCategory = "Pendirian" | "Tonggak" | "Krisis" | "Regulasi" | "Rekor";

export const CATEGORY_COLORS: Record<HistoryCategory, string> = {
  Pendirian: "#b9a3ff",
  Tonggak: "#47a8d8",
  Krisis: "#ff4b57",
  Regulasi: "#ffc46b",
  Rekor: "#2bd97c",
};

export type HistoryEvent = {
  /** ISO date (first day of the period for range events). */
  date: string;
  /** Display override for range/period events, e.g. "1914–1918". */
  dateLabel?: string;
  title: string;
  category: HistoryCategory;
  /** IHSG level at the event, as stated by a source; null when none states it. */
  ihsg: number | null;
  description: string;
};

export const HISTORY_EVENTS: HistoryEvent[] = [
  { date: "1912-12-14", title: "Bursa efek pertama dibuka di Batavia", category: "Pendirian", ihsg: null, description: "Pemerintah Hindia Belanda melalui Amsterdamse Effectenbeurs mendirikan cabang bursa di Batavia bernama Vereniging voor de Effectenhandel — bursa efek pertama di Indonesia dan tertua keempat di Asia, beranggotakan 13 anggota bursa; yang diperdagangkan saham dan obligasi perusahaan perkebunan Belanda." },
  { date: "1914-01-01", dateLabel: "1914–1918", title: "Bursa ditutup selama Perang Dunia I", category: "Krisis", ihsg: null, description: "Pecahnya Perang Dunia I menghentikan aktivitas perdagangan saham di Batavia selama 1914–1918." },
  { date: "1925-01-01", dateLabel: "1925", title: "Bursa dibuka kembali; bursa Surabaya & Semarang berdiri", category: "Tonggak", ihsg: null, description: "Bursa Batavia beroperasi lagi pada 1925 dan dua bursa baru dibentuk di Surabaya dan Semarang." },
  { date: "1940-05-10", title: "Bursa ditutup menjelang Perang Dunia II", category: "Krisis", ihsg: null, description: "Bursa Surabaya dan Semarang ditutup lebih dulu (1939, perdagangan dipusatkan di Batavia), disusul penutupan Bursa Jakarta pada 10 Mei 1940; seluruh kegiatan bursa berhenti selama pendudukan Jepang." },
  { date: "1952-06-03", title: "Bursa Efek Jakarta dibuka kembali oleh Presiden Soekarno", category: "Pendirian", ihsg: null, description: "Berdasarkan UU Darurat No. 13/1951 yang ditetapkan menjadi UU No. 15/1952 tentang Bursa, BEJ diaktifkan kembali untuk menampung obligasi pemerintah. Bursa kembali mati suri setelah nasionalisasi perusahaan Belanda (1958) hingga 1977." },
  { date: "1977-08-10", title: "Pasar modal diaktifkan kembali; emiten pertama Semen Cibinong", category: "Pendirian", ihsg: null, description: "Presiden Soeharto meresmikan pengaktifan kembali pasar modal; BEJ dijalankan di bawah Bapepam (Badan Pelaksana Pasar Modal). Pengaktifan ditandai go public PT Semen Cibinong sebagai emiten pertama." },
  { date: "1982-08-10", title: "Tanggal dasar IHSG: nilai 100", category: "Tonggak", ihsg: 100, description: "Tanggal dasar perhitungan IHSG ditetapkan 10 Agustus 1982 dengan nilai dasar 100 dan 13 saham tercatat (dihitung mundur/back-calculated)." },
  { date: "1983-04-01", title: "IHSG pertama kali diperkenalkan sebagai indikator", category: "Tonggak", ihsg: null, description: "IHSG pertama kali dikenalkan sebagai indikator pergerakan saham di BEJ pada 1 April 1983, dengan basis perhitungan 10 Agustus 1982 = 100." },
  { date: "1987-12-01", dateLabel: "Des 1987", title: "Paket Desember 1987 (PakDes 87)", category: "Regulasi", ihsg: 82.58, description: "Deregulasi pertama: kemudahan bagi perusahaan untuk melakukan penawaran umum dan bagi investor asing menanamkan modal; pintu BEJ terbuka untuk asing. IHSG menutup 1987 di 82,58." },
  { date: "1988-12-01", dateLabel: "Des 1988", title: "Paket Desember 1988 (PakDes 88)", category: "Regulasi", ihsg: 305.12, description: "Paket deregulasi lanjutan mempermudah go public; IHSG melonjak +269% sepanjang 1988 (penutupan akhir 1988: 305,12) dan jumlah emiten meledak menuju era booming IPO." },
  { date: "1989-06-16", title: "Bursa Efek Surabaya didirikan", category: "Pendirian", ihsg: 293.55, description: "BES berdiri di Surabaya sebagai bursa efek swasta pertama di Indonesia, dikelola PT Bursa Efek Surabaya. IHSG saat itu 293,55." },
  { date: "1992-07-13", title: "Privatisasi Bursa Efek Jakarta", category: "Tonggak", ihsg: 321.54, description: "BEJ resmi menjadi perusahaan swasta (PT Bursa Efek Jakarta); Bapepam berubah fungsi dari Badan Pelaksana menjadi Badan Pengawas Pasar Modal." },
  { date: "1995-05-22", title: "Sistem perdagangan otomatis JATS diluncurkan", category: "Tonggak", ihsg: 461.39, description: "Jakarta Automated Trading System (JATS) menggantikan perdagangan manual di BEJ. JATS kemudian digantikan JATS-NextG pada 2 Maret 2009." },
  { date: "1995-11-10", title: "UU No. 8/1995 tentang Pasar Modal", category: "Regulasi", ihsg: null, description: "Undang-Undang Pasar Modal disahkan 10 November 1995 (berlaku Januari 1996) dan mengukuhkan bursa efek sebagai Self-Regulatory Organization (SRO)." },
  { date: "1997-07-08", title: "Puncak IHSG sebelum krisis Asia: 740,8", category: "Krisis", ihsg: 740.8, description: "IHSG mencapai posisi tertinggi pra-krisis 740,8 pada 8 Juli 1997, sesaat sebelum krisis keuangan Asia menghantam rupiah dan pasar modal." },
  { date: "1998-09-21", title: "Titik terendah krisis moneter: 256,8", category: "Krisis", ihsg: 256.84, description: "IHSG runtuh ke titik terendah 256,84 pada 21 September 1998 — turun sekitar 65% dari puncak 1997; rupiah ambruk dan rezim Orde Baru berakhir di tahun yang sama." },
  { date: "2004-12-28", title: "IHSG pertama kali ditutup di atas 1.000", category: "Rekor", ihsg: 1003.92, description: "Enam tahun setelah krisis, IHSG untuk pertama kalinya menembus dan ditutup di atas level psikologis 1.000 (penutupan 1.003,92)." },
  { date: "2007-04-26", title: "IHSG tembus 2.000", category: "Rekor", ihsg: 2016.03, description: "IHSG pertama kali ditutup di atas 2.000 pada 26 April 2007 di tengah booming komoditas." },
  { date: "2007-11-30", title: "BEJ dan BES merger menjadi Bursa Efek Indonesia", category: "Tonggak", ihsg: 2688.33, description: "Penggabungan Bursa Efek Jakarta dan Bursa Efek Surabaya menjadi PT Bursa Efek Indonesia disahkan 30 November 2007; BEI mulai beroperasi 1 Desember 2007." },
  { date: "2008-10-08", title: "BEI suspensi perdagangan — krisis finansial global", category: "Krisis", ihsg: 1451.67, description: "IHSG anjlok 10,38% ke 1.451,67 sehingga BEI menghentikan (suspensi) perdagangan; penghentian berlanjut hingga 10 Oktober 2008 di tengah krisis finansial global." },
  { date: "2008-10-28", title: "Titik terendah IHSG pada krisis 2008", category: "Krisis", ihsg: 1111.39, description: "IHSG menyentuh titik terendah intraday 1.089,34 dan ditutup 1.111,39 pada 28 Oktober 2008 — turun sekitar 61% dari rekor Januari 2008 (2.838)." },
  { date: "2009-03-02", title: "JATS-NextG diluncurkan", category: "Tonggak", ihsg: 1256.11, description: "BEI mengganti JATS dengan sistem perdagangan baru JATS-NextG yang dipakai hingga kini." },
  { date: "2010-07-21", title: "IHSG tembus 3.000", category: "Rekor", ihsg: 3013.4, description: "IHSG pertama kali ditutup di atas 3.000 pada 21 Juli 2010 dalam pemulihan pasca-krisis global." },
  { date: "2011-07-08", title: "IHSG tembus 4.000", category: "Rekor", ihsg: 4003.69, description: "IHSG pertama kali ditutup di atas 4.000 pada 8 Juli 2011." },
  { date: "2013-04-18", title: "IHSG tembus 5.000", category: "Rekor", ihsg: 5012.64, description: "IHSG pertama kali ditutup di atas 5.000 pada 18 April 2013; reli berlanjut ke rekor penutupan 5.214,98 pada 20 Mei 2013 sebelum koreksi taper tantrum." },
  { date: "2017-10-25", title: "IHSG tembus 6.000", category: "Rekor", ihsg: 6025.43, description: "IHSG menembus 6.000 dan ditutup 6.025,43 pada 25 Oktober 2017 — rekor tertinggi sepanjang masa saat itu, ditopang saham energi dan keuangan." },
  { date: "2020-03-12", title: "Trading halt pertama era pandemi Covid-19", category: "Krisis", ihsg: null, description: "BEI memberlakukan trading halt 30 menit pertama pada 12 Maret 2020 setelah IHSG jatuh >5%; sepanjang 2020 trading halt terjadi enam kali menyusul aturan darurat 10 Maret 2020." },
  { date: "2020-03-24", title: "Titik terendah pandemi: 3.937,63", category: "Krisis", ihsg: 3937.63, description: "Panic selling Covid-19 menyeret IHSG ke penutupan terendah 3.937,63 pada 24 Maret 2020 (intraday 3.911,71) — terendah sejak 2012, turun ±37% dari awal tahun. Indeks bangkit +10,19% dua hari kemudian." },
  { date: "2022-03-22", title: "IHSG tembus 7.000", category: "Rekor", ihsg: 7000.82, description: "Pemulihan pasca-pandemi membawa IHSG pertama kali ditutup di atas 7.000 pada 22 Maret 2022." },
  { date: "2024-09-19", title: "Rekor tertinggi 2024: 7.905,39", category: "Rekor", ihsg: 7905.39, description: "IHSG mencetak rekor penutupan tertinggi 7.905,39 pada 19 September 2024 (intraday 7.910,55) menyusul pemangkasan suku bunga BI dan The Fed; level ini menjadi ATH hingga Agustus 2025." },
  { date: "2025-03-18", title: "Trading halt pertama sejak 2020", category: "Krisis", ihsg: 6223.38, description: "IHSG anjlok >5% intraday (sempat −7,1% ke 6.011,8, penurunan intraday terbesar sejak September 2011) memicu trading halt 30 menit — yang pertama sejak era pandemi — akibat arus keluar asing dan rumor mundurnya Menkeu Sri Mulyani; ditutup melemah 3,84% ke 6.223,38." },
  { date: "2025-04-08", title: "Crash tarif Trump: IHSG −7,9%", category: "Krisis", ihsg: 5996.14, description: "Hari perdagangan pertama setelah libur panjang Lebaran, IHSG dibuka anjlok ±9% (intraday terendah 5.882,6) merespons tarif resiprokal 32% AS; trading halt diberlakukan pukul 09.00 di bawah ambang baru 8% yang mulai berlaku hari itu juga. Ditutup −7,90% ke 5.996,14." },
  { date: "2025-08-15", title: "IHSG sentuh 8.000 untuk pertama kalinya (intraday)", category: "Rekor", ihsg: 8017.07, description: "Menjelang HUT ke-80 RI dan di tengah pidato kenegaraan Presiden Prabowo, IHSG menembus 8.000 secara intraday (tertinggi 8.017,07) untuk pertama kalinya, meski ditutup di bawahnya (7.898,38)." },
  { date: "2025-09-17", title: "IHSG pertama kali ditutup di atas 8.000", category: "Rekor", ihsg: 8025.18, description: "IHSG ditutup 8.025,18 pada 17 September 2025 — penutupan pertama di atas 8.000 — dengan kapitalisasi pasar rekor Rp14.516 triliun." },
  { date: "2026-01-14", title: "IHSG pertama kali ditutup di atas 9.000", category: "Rekor", ihsg: 9032.58, description: "Setelah menyentuh 9.000 secara intraday pada 8 Januari 2026 (9.003), IHSG pertama kali ditutup di atas 9.000 pada Rabu 14 Januari 2026 (+0,94% ke 9.032,58)." },
  { date: "2026-01-20", title: "Rekor tertinggi sepanjang sejarah: 9.134,70", category: "Rekor", ihsg: 9134.7, description: "IHSG mencetak rekor penutupan tertinggi sepanjang masa 9.134,70 pada 20 Januari 2026 (intraday 9.174,47) — ATH terakhir sebelum kejatuhan 2026; sepanjang 2025 IHSG naik +22,10% dengan 24 kali rekor baru." },
  { date: "2026-01-28", title: "Crash MSCI I: trading halt, IHSG −7,35%", category: "Krisis", ihsg: 8320.56, description: "Sehari setelah MSCI mengumumkan pembekuan penyesuaian indeks saham Indonesia (kekhawatiran transparansi kepemilikan & free float, ancaman penurunan status Emerging Market), IHSG anjlok 8% memicu trading halt pukul 13.43 sesi II; ditutup −7,35% ke 8.320,56 dengan net sell asing ±Rp6,17 triliun." },
  { date: "2026-01-29", title: "Crash MSCI II: trading halt kedua beruntun", category: "Krisis", ihsg: 8232.2, description: "Tekanan jual berlanjut: IHSG kembali jatuh 8% intraday ke 7.654,66 sehingga trading halt kedua dalam dua hari diberlakukan; indeks memangkas kerugian dan ditutup −1,06% ke 8.232,20." },
  { date: "2026-01-30", title: "Dirut BEI dan pimpinan OJK mengundurkan diri", category: "Regulasi", ihsg: null, description: "Direktur Utama BEI mengundurkan diri sebagai bentuk tanggung jawab atas gejolak pasar; di hari yang sama Ketua Dewan Komisioner OJK Mahendra Siregar dan Kepala Eksekutif Pengawas Pasar Modal Inarno Djajadi turut mundur." },
  { date: "2026-10-16", title: "Crash MSCI III: hari terburuk dalam sejarah IHSG", category: "Krisis", ihsg: 5185.11, description: "Di tengah konsultasi MSCI soal reklasifikasi Indonesia dari Emerging Market menjadi Standalone Market, IHSG dibuka anjlok 8,01% ke 5.393,92 (trading halt ketiga pada 2026) dan berakhir −11,57% ke 5.185,11 — penurunan poin harian terbesar dalam sejarah (−678,68 poin)." },
];

/** One monthly IHSG close from the Yahoo ^JKSE series. */
export type IhsgPoint = { time: string; value: number };

/** A timeline event enriched with its chart position (server-computed). */
export type SejarahEventView = HistoryEvent & {
  /** Series time of the event's month; null when the event predates the series. */
  markerTime: string | null;
  /** Monthly close of the event's month; null when outside the series. */
  monthValue: number | null;
};

/* ------------------------------------------------------------------ */
/* Investor pasar modal (SID) — year-end totals, KSEI                */
/* ------------------------------------------------------------------ */

/**
 * Jumlah investor pasar modal berdasarkan Single Investor Identification
 * (SID) yang diterbitkan KSEI, posisi akhir tahun. Sumber: KSEI — Statistik
 * Pasar Modal Indonesia & siaran pers akhir tahun (2012–2015 dari seri
 * pertumbuhan SID KSEI sebagaimana direproduksi Bareksa dan tesis UKMC/UIB;
 * 2016 angka final 894.116; 2021 OJK Statistik Pasar Modal Sem II-2021,
 * cocok dengan Statistik KSEI Des 2024; 2022–2024 Statistik KSEI Des 2024).
 * Bukan "total SID terbit" (basis lebih luas, termasuk SID institusi).
 * Lonjakan 2016 (+105,97%) sebagian besar peristiwa basis: konsolidasi
 * S-INVEST (Agu 2016) dan KSEI menjadi SID Generator investor SBN (Okt 2016).
 * 2025: angka eksak belum diterbitkan KSEI — nilai di bawah adalah publikasi
 * resmi ±20,32 juta per 29 Des 2025 (ditandai approx).
 */
export type SidPoint = { year: number; investors: number; approx?: boolean };

export const SID_SERIES: SidPoint[] = [
  { year: 2012, investors: 281256 },
  { year: 2013, investors: 320506 },
  { year: 2014, investors: 364465 },
  { year: 2015, investors: 434107 },
  { year: 2016, investors: 894116 },
  { year: 2017, investors: 1122668 },
  { year: 2018, investors: 1619372 },
  { year: 2019, investors: 2484354 },
  { year: 2020, investors: 3880753 },
  { year: 2021, investors: 7489337 },
  { year: 2022, investors: 10311152 },
  { year: 2023, investors: 12168061 },
  { year: 2024, investors: 14871639 },
  { year: 2025, investors: 20320000, approx: true },
];
