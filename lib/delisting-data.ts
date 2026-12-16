export type DelistingType = "Voluntary" | "Forced" | "Merger" | "Bankruptcy";
export type DelistingEntry = { ticker: string; name: string; date: string; type: DelistingType; reason: string; source: string; sourceName: string };
// Real sourced entries only. Coverage: verified lists 2019-2026 plus notable sourced older cases; not a complete pre-2019 registry. Last price intentionally omitted (unverified = —).
export const DELISTING_ENTRIES: DelistingEntry[] = [
 {
  "ticker": "EDGE",
  "name": "PT Indointernet Tbk",
  "date": "2026-12-01",
  "type": "Voluntary",
  "reason": "Delisting sukarela",
  "source": "https://www.hargasaham.id/daftar-emiten-delisting-bei-2023-2026/",
  "sourceName": "HargaSaham"
 },
 {
  "ticker": "COWL",
  "name": "PT Cowell Development Tbk",
  "date": "2026-11-10",
  "type": "Bankruptcy",
  "reason": "Dinyatakan pailit — forced delisting BEI (Peng-DEL 11-2026)",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202604/10ade8013c_af82be06c9.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "MTRA",
  "name": "PT Mitra Pemuda Tbk",
  "date": "2026-11-10",
  "type": "Bankruptcy",
  "reason": "Dinyatakan pailit — forced delisting BEI (Peng-DEL 11-2026)",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202604/10ade8013c_af82be06c9.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "SRIL",
  "name": "PT Sri Rejeki Isman Tbk",
  "date": "2026-11-10",
  "type": "Bankruptcy",
  "reason": "Dinyatakan pailit — forced delisting BEI (Peng-DEL 11-2026)",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202604/10ade8013c_af82be06c9.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "TOYS",
  "name": "PT Sunindo Adipersada Tbk",
  "date": "2026-11-10",
  "type": "Bankruptcy",
  "reason": "Dinyatakan pailit — forced delisting BEI (Peng-DEL 11-2026)",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202604/10ade8013c_af82be06c9.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "SBAT",
  "name": "PT Sejahtera Bintang Abadi Textile Tbk",
  "date": "2026-11-10",
  "type": "Bankruptcy",
  "reason": "Dinyatakan pailit — forced delisting BEI (Peng-DEL 11-2026)",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202604/10ade8013c_af82be06c9.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "TDPM",
  "name": "PT Tianrong Chemicals Industry Tbk",
  "date": "2026-11-10",
  "type": "Bankruptcy",
  "reason": "Dinyatakan pailit — forced delisting BEI (Peng-DEL 11-2026)",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202604/10ade8013c_af82be06c9.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "TELE",
  "name": "PT Omni Inovasi Indonesia Tbk",
  "date": "2026-11-10",
  "type": "Bankruptcy",
  "reason": "Dinyatakan pailit — forced delisting BEI (Peng-DEL 11-2026)",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202604/10ade8013c_af82be06c9.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "LCGP",
  "name": "PT Eureka Prima Jakarta Tbk",
  "date": "2026-11-10",
  "type": "Forced",
  "reason": "Suspensi lebih dari 50 bulan — forced delisting BEI",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202604/10ade8013c_af82be06c9.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "SUGI",
  "name": "PT Sugih Energy Tbk",
  "date": "2026-11-10",
  "type": "Forced",
  "reason": "Suspensi lebih dari 50 bulan — forced delisting BEI",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202604/10ade8013c_af82be06c9.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "MABA",
  "name": "PT Marga Abhinaya Abadi Tbk",
  "date": "2026-11-10",
  "type": "Forced",
  "reason": "Suspensi lebih dari 50 bulan — forced delisting BEI",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202604/10ade8013c_af82be06c9.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "LMAS",
  "name": "PT Limas Indonesia Makmur Tbk",
  "date": "2026-11-10",
  "type": "Forced",
  "reason": "Suspensi lebih dari 50 bulan — forced delisting BEI",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202604/10ade8013c_af82be06c9.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "SKYB",
  "name": "PT Northcliff Citranusa Indonesia Tbk",
  "date": "2026-11-10",
  "type": "Forced",
  "reason": "Suspensi lebih dari 50 bulan — forced delisting BEI",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202604/10ade8013c_af82be06c9.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "ENVY",
  "name": "PT Envy Technologies Indonesia Tbk",
  "date": "2026-11-10",
  "type": "Forced",
  "reason": "Suspensi lebih dari 50 bulan — forced delisting BEI",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202604/10ade8013c_af82be06c9.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "GOLL",
  "name": "PT Golden Plantation Tbk",
  "date": "2026-11-10",
  "type": "Forced",
  "reason": "Suspensi lebih dari 50 bulan — forced delisting BEI",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202604/10ade8013c_af82be06c9.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "PLAS",
  "name": "PT Polaris Investama Tbk",
  "date": "2026-11-10",
  "type": "Forced",
  "reason": "Suspensi lebih dari 50 bulan — forced delisting BEI",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202604/10ade8013c_af82be06c9.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "TRIL",
  "name": "PT Triwira Insanlestari Tbk",
  "date": "2026-11-10",
  "type": "Forced",
  "reason": "Suspensi lebih dari 50 bulan — forced delisting BEI",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202604/10ade8013c_af82be06c9.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "UNIT",
  "name": "PT Nusantara Inti Corpora Tbk",
  "date": "2026-11-10",
  "type": "Forced",
  "reason": "Suspensi lebih dari 50 bulan — forced delisting BEI",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202604/10ade8013c_af82be06c9.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "DUCK",
  "name": "PT Jaya Bersama Indo Tbk",
  "date": "2026-11-10",
  "type": "Forced",
  "reason": "Suspensi lebih dari 50 bulan — forced delisting BEI",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202604/10ade8013c_af82be06c9.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "CNTX",
  "name": "PT Century Textile Industry Tbk",
  "date": "2026-07-30",
  "type": "Voluntary",
  "reason": "Delisting sukarela (rencana disampaikan 5 Agu 2024)",
  "source": "https://www.hargasaham.id/daftar-emiten-delisting-bei-2023-2026/",
  "sourceName": "HargaSaham"
 },
 {
  "ticker": "MASA",
  "name": "PT Multistrada Arah Sarana Tbk",
  "date": "2025-10-30",
  "type": "Voluntary",
  "reason": "Permohonan delisting perseroan",
  "source": "https://www.hargasaham.id/daftar-emiten-delisting-bei-2023-2026/",
  "sourceName": "HargaSaham"
 },
 {
  "ticker": "MFIN",
  "name": "PT Mandala Multifinance Tbk",
  "date": "2025-10-02",
  "type": "Forced",
  "reason": "Penghapusan pencatatan BEI",
  "source": "https://www.fortuneidn.com/market/daftar-33-perusahaan-delisting-dari-bei-terbanyak-pada-2026-d7w02-00-lflgw-c5lfz4/amp",
  "sourceName": "Fortune Indonesia"
 },
 {
  "ticker": "FORZ",
  "name": "PT Forza Land Indonesia Tbk",
  "date": "2025-07-21",
  "type": "Forced",
  "reason": "Forced delisting BEI — suspensi lama / kelangsungan usaha (Peraturan I-N)",
  "source": "https://www.fortuneidn.com/market/daftar-33-perusahaan-delisting-dari-bei-terbanyak-pada-2026-d7w02-00-lflgw-c5lfz4/amp",
  "sourceName": "Fortune Indonesia"
 },
 {
  "ticker": "HDTX",
  "name": "PT Panasia Indo Resources Tbk",
  "date": "2025-07-21",
  "type": "Forced",
  "reason": "Forced delisting BEI — suspensi lama / kelangsungan usaha (Peraturan I-N)",
  "source": "https://www.fortuneidn.com/market/daftar-33-perusahaan-delisting-dari-bei-terbanyak-pada-2026-d7w02-00-lflgw-c5lfz4/amp",
  "sourceName": "Fortune Indonesia"
 },
 {
  "ticker": "JKSW",
  "name": "PT Jakarta Kyoei Steel Works Tbk",
  "date": "2025-07-21",
  "type": "Forced",
  "reason": "Forced delisting BEI — suspensi lama / kelangsungan usaha (Peraturan I-N)",
  "source": "https://www.fortuneidn.com/market/daftar-33-perusahaan-delisting-dari-bei-terbanyak-pada-2026-d7w02-00-lflgw-c5lfz4/amp",
  "sourceName": "Fortune Indonesia"
 },
 {
  "ticker": "KPAL",
  "name": "PT Steadfast Marine Tbk",
  "date": "2025-07-21",
  "type": "Forced",
  "reason": "Forced delisting BEI — suspensi lama / kelangsungan usaha (Peraturan I-N)",
  "source": "https://www.fortuneidn.com/market/daftar-33-perusahaan-delisting-dari-bei-terbanyak-pada-2026-d7w02-00-lflgw-c5lfz4/amp",
  "sourceName": "Fortune Indonesia"
 },
 {
  "ticker": "KPAS",
  "name": "PT Cottonindo Ariesta Tbk",
  "date": "2025-07-21",
  "type": "Forced",
  "reason": "Forced delisting BEI — suspensi lama / kelangsungan usaha (Peraturan I-N)",
  "source": "https://www.fortuneidn.com/market/daftar-33-perusahaan-delisting-dari-bei-terbanyak-pada-2026-d7w02-00-lflgw-c5lfz4/amp",
  "sourceName": "Fortune Indonesia"
 },
 {
  "ticker": "KRAH",
  "name": "PT Grand Kartech Tbk",
  "date": "2025-07-21",
  "type": "Forced",
  "reason": "Forced delisting BEI — suspensi lama / kelangsungan usaha (Peraturan I-N)",
  "source": "https://www.fortuneidn.com/market/daftar-33-perusahaan-delisting-dari-bei-terbanyak-pada-2026-d7w02-00-lflgw-c5lfz4/amp",
  "sourceName": "Fortune Indonesia"
 },
 {
  "ticker": "MAMI",
  "name": "PT Mas Murni Indonesia Tbk",
  "date": "2025-07-21",
  "type": "Forced",
  "reason": "Forced delisting BEI — suspensi lama / kelangsungan usaha (Peraturan I-N)",
  "source": "https://www.fortuneidn.com/market/daftar-33-perusahaan-delisting-dari-bei-terbanyak-pada-2026-d7w02-00-lflgw-c5lfz4/amp",
  "sourceName": "Fortune Indonesia"
 },
 {
  "ticker": "MYRX",
  "name": "PT Hanson International Tbk",
  "date": "2025-07-21",
  "type": "Forced",
  "reason": "Forced delisting BEI — suspensi lama / kelangsungan usaha (Peraturan I-N)",
  "source": "https://www.fortuneidn.com/market/daftar-33-perusahaan-delisting-dari-bei-terbanyak-pada-2026-d7w02-00-lflgw-c5lfz4/amp",
  "sourceName": "Fortune Indonesia"
 },
 {
  "ticker": "NIPS",
  "name": "PT Nipress Tbk",
  "date": "2025-07-21",
  "type": "Forced",
  "reason": "Forced delisting BEI — suspensi lama / kelangsungan usaha (Peraturan I-N)",
  "source": "https://www.fortuneidn.com/market/daftar-33-perusahaan-delisting-dari-bei-terbanyak-pada-2026-d7w02-00-lflgw-c5lfz4/amp",
  "sourceName": "Fortune Indonesia"
 },
 {
  "ticker": "PRAS",
  "name": "PT Prima Alloy Steel Universal Tbk",
  "date": "2025-07-21",
  "type": "Forced",
  "reason": "Forced delisting BEI — suspensi lama / kelangsungan usaha (Peraturan I-N)",
  "source": "https://www.fortuneidn.com/market/daftar-33-perusahaan-delisting-dari-bei-terbanyak-pada-2026-d7w02-00-lflgw-c5lfz4/amp",
  "sourceName": "Fortune Indonesia"
 },
 {
  "ticker": "FREN",
  "name": "PT Smartfren Telecom Tbk",
  "date": "2025-04-17",
  "type": "Merger",
  "reason": "Penggabungan usaha ke XL Axiata (XLSMART), akta merger 15 Apr 2025",
  "source": "https://www.idx.co.id/StaticData/NewsAndAnnouncement/ANNOUNCEMENTSTOCK/From_EREP/202504/a1cbf3e14e_1a00dd196c.pdf",
  "sourceName": "BEI"
 },
 {
  "ticker": "RMBA",
  "name": "PT Bentoel International Investama Tbk",
  "date": "2024-01-16",
  "type": "Voluntary",
  "reason": "Go private — tender offer BAT",
  "source": "https://market.bisnis-cdn.com/read/20261110/7/2019959/bei-delisting-33-emiten-dalam-lima-tahun-terakhir-terbanyak-pada-2026",
  "sourceName": "Bisnis.com"
 },
 {
  "ticker": "TURI",
  "name": "PT Tunas Ridean Tbk",
  "date": "2023-04-06",
  "type": "Voluntary",
  "reason": "Berubah menjadi perusahaan tertutup",
  "source": "https://www.hargasaham.id/daftar-emiten-delisting-bei-2023-2026/",
  "sourceName": "HargaSaham"
 },
 {
  "ticker": "FINN",
  "name": "PT First Indo American Leasing Tbk",
  "date": "2021",
  "type": "Forced",
  "reason": "Izin usaha dibekukan OJK; suspensi lama",
  "source": "https://online.flipbuilder.com/Majalah_Stabilitas/rzwl/files/basic-html/page63.html",
  "sourceName": "Majalah Stabilitas"
 },
 {
  "ticker": "BORN",
  "name": "PT Borneo Lumbung Energi & Metal Tbk",
  "date": "2020-01-20",
  "type": "Forced",
  "reason": "Suspensi sejak 2015, laporan keuangan tidak disampaikan",
  "source": "https://online.flipbuilder.com/Majalah_Stabilitas/rzwl/files/basic-html/page63.html",
  "sourceName": "Majalah Stabilitas"
 },
 {
  "ticker": "ITTG",
  "name": "PT Leo Investments Tbk",
  "date": "2020-01-23",
  "type": "Forced",
  "reason": "Suspensi lama",
  "source": "https://online.flipbuilder.com/Majalah_Stabilitas/rzwl/files/basic-html/page63.html",
  "sourceName": "Majalah Stabilitas"
 },
 {
  "ticker": "APOL",
  "name": "PT Arpeni Pratama Ocean Line Tbk",
  "date": "2020-04-06",
  "type": "Bankruptcy",
  "reason": "Dinyatakan pailit (PK MA 4 Feb 2020)",
  "source": "https://online.flipbuilder.com/Majalah_Stabilitas/rzwl/files/basic-html/page63.html",
  "sourceName": "Majalah Stabilitas"
 },
 {
  "ticker": "SCBD",
  "name": "PT Danayasa Arthatama Tbk",
  "date": "2020-04-20",
  "type": "Forced",
  "reason": "Delisting dengan tender offer",
  "source": "https://online.flipbuilder.com/Majalah_Stabilitas/rzwl/files/basic-html/page63.html",
  "sourceName": "Majalah Stabilitas"
 },
 {
  "ticker": "GREN",
  "name": "PT Evergreen Invesco Tbk",
  "date": "2020",
  "type": "Forced",
  "reason": "Delisting BEI 2020",
  "source": "https://online.flipbuilder.com/Majalah_Stabilitas/rzwl/files/basic-html/page63.html",
  "sourceName": "Majalah Stabilitas"
 },
 {
  "ticker": "CKRA",
  "name": "PT Cakra Mineral Tbk",
  "date": "2020",
  "type": "Forced",
  "reason": "Delisting BEI 2020",
  "source": "https://online.flipbuilder.com/Majalah_Stabilitas/rzwl/files/basic-html/page63.html",
  "sourceName": "Majalah Stabilitas"
 },
 {
  "ticker": "NAGA",
  "name": "PT Bank Mitraniaga Tbk",
  "date": "2019",
  "type": "Merger",
  "reason": "Buyback Rp409/lembar",
  "source": "https://online.flipbuilder.com/Majalah_Stabilitas/rzwl/files/basic-html/page63.html",
  "sourceName": "Majalah Stabilitas"
 },
 {
  "ticker": "SIAP",
  "name": "PT Sekawan Intipratama Tbk",
  "date": "2019",
  "type": "Forced",
  "reason": "Kinerja & kepatuhan buruk",
  "source": "https://online.flipbuilder.com/Majalah_Stabilitas/rzwl/files/basic-html/page63.html",
  "sourceName": "Majalah Stabilitas"
 },
 {
  "ticker": "ATPK",
  "name": "PT Bara Jaya Internasional Tbk",
  "date": "2019",
  "type": "Forced",
  "reason": "Suspensi & kewajiban pencatatan",
  "source": "https://online.flipbuilder.com/Majalah_Stabilitas/rzwl/files/basic-html/page63.html",
  "sourceName": "Majalah Stabilitas"
 },
 {
  "ticker": "BBNP",
  "name": "PT Bank Nusantara Parahyangan Tbk",
  "date": "2019",
  "type": "Merger",
  "reason": "Merger dengan Bank Danamon",
  "source": "https://online.flipbuilder.com/Majalah_Stabilitas/rzwl/files/basic-html/page63.html",
  "sourceName": "Majalah Stabilitas"
 },
 {
  "ticker": "GMCW",
  "name": "PT Grahamas Citrawisata Tbk",
  "date": "2019",
  "type": "Forced",
  "reason": "Delisting BEI 2019",
  "source": "https://online.flipbuilder.com/Majalah_Stabilitas/rzwl/files/basic-html/page63.html",
  "sourceName": "Majalah Stabilitas"
 },
 {
  "ticker": "TMPI",
  "name": "PT Sigmagold Inti Perkasa Tbk",
  "date": "2019-11-11",
  "type": "Forced",
  "reason": "Delisting BEI",
  "source": "https://online.flipbuilder.com/Majalah_Stabilitas/rzwl/files/basic-html/page63.html",
  "sourceName": "Majalah Stabilitas"
 },
 {
  "ticker": "CPGT",
  "name": "PT Citra Maharlika Nusantara Corpora Tbk",
  "date": "2017-10-19",
  "type": "Forced",
  "reason": "Lalai kewajiban perusahaan publik",
  "source": "https://www.industry.co.id/read/18200/bei-hapus-tiga-saham-emiten-karena-lalai-kewajibannya",
  "sourceName": "Industry.co.id"
 },
 {
  "ticker": "INVS",
  "name": "PT Inovisi Infracom Tbk",
  "date": "2017-10-23",
  "type": "Forced",
  "reason": "Salah saji laporan keuangan Q3-2014",
  "source": "https://www.industry.co.id/read/18200/bei-hapus-tiga-saham-emiten-karena-lalai-kewajibannya",
  "sourceName": "Industry.co.id"
 },
 {
  "ticker": "TKGA",
  "name": "PT Permata Prima Sakti Tbk",
  "date": "2017-11-16",
  "type": "Forced",
  "reason": "Lalai kewajiban perusahaan publik",
  "source": "https://www.industry.co.id/read/18200/bei-hapus-tiga-saham-emiten-karena-lalai-kewajibannya",
  "sourceName": "Industry.co.id"
 },
 {
  "ticker": "BRAU",
  "name": "PT Berau Coal Energy Tbk",
  "date": "2017-11-16",
  "type": "Forced",
  "reason": "Lalai kewajiban perusahaan publik",
  "source": "https://www.industry.co.id/read/18200/bei-hapus-tiga-saham-emiten-karena-lalai-kewajibannya",
  "sourceName": "Industry.co.id"
 },
 {
  "ticker": "BAEK",
  "name": "PT Bank Ekonomi Raharja Tbk",
  "date": "2015",
  "type": "Voluntary",
  "reason": "Go private / privatisasi HSBC",
  "source": "https://chatnews.id/smbc-indonesia-delisting-go-private",
  "sourceName": "CNBC via ChatNews"
 },
 {
  "ticker": "DAVO",
  "name": "PT Davomas Abadi Tbk",
  "date": "2015",
  "type": "Forced",
  "reason": "Forced delisting BEI",
  "source": "https://123dok.com/id/docs/perlindungan-pemegang-minoritas-akibat-delisting-indonesia-amerika-serikat.11690302",
  "sourceName": "Jurnal hukum"
 },
 {
  "ticker": "AQUA",
  "name": "PT Aqua Golden Mississippi Tbk",
  "date": "2011",
  "type": "Voluntary",
  "reason": "Go private — tender offer",
  "source": "https://stockbit.com/post/21466921",
  "sourceName": "Stockbit"
 },
 {
  "ticker": "DYNA",
  "name": "PT Dynaplast Tbk",
  "date": "2011",
  "type": "Voluntary",
  "reason": "Go private — tender offer",
  "source": "https://stockbit.com/post/21466921",
  "sourceName": "Stockbit"
 },
 {
  "ticker": "LPBN",
  "name": "PT Bank Lippo Tbk",
  "date": "2008-11-03",
  "type": "Merger",
  "reason": "Merger ke CIMB Niaga (efektif 1 Nov 2008)",
  "source": "https://chatnews.id/smbc-indonesia-delisting-go-private",
  "sourceName": "CNBC via ChatNews"
 },
 {
  "ticker": "BNPK",
  "name": "PT Bank Pikko Tbk",
  "date": "2004-12-15",
  "type": "Merger",
  "reason": "Merger Bank Century",
  "source": "https://chatnews.id/smbc-indonesia-delisting-go-private",
  "sourceName": "CNBC via ChatNews"
 },
 {
  "ticker": "BDPC",
  "name": "PT Bank Danpac Tbk",
  "date": "2004-12-15",
  "type": "Merger",
  "reason": "Merger Bank Century",
  "source": "https://chatnews.id/smbc-indonesia-delisting-go-private",
  "sourceName": "CNBC via ChatNews"
 }
];
