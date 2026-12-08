/**
 * The 50 largest IPOs in the history of the Indonesian exchange
 * (BEJ / BES / IDX), ranked by gross offering value in nominal rupiah as
 * reported at the time — NOT inflation-adjusted.
 *
 * Basis: total offering value (new shares + shareholder divestment +
 * realised greenshoe) where reliably reported; the per-row `basis` field
 * states what each figure contains. Where only the primary figure is
 * reliable, that is what is used and the basis says so.
 *
 * Sources per row (prospectuses, issuer annual reports / use-of-proceeds
 * reports, OJK/IDX statistics, contemporary reputable reporting) are
 * documented in ~/workspace/idx-biggest-ipos-history.md, including the
 * conflicts section. Notable documented choices: GOTO uses the Rp15,80 T
 * total including the treasury-share greenshoe (primary alone Rp13,73 T —
 * the figure the 2022 cohort pages use); MTEL Rp18,79 T total per its 2021
 * annual report; MBMA includes the realised upsize (Rp9,18 T vs Rp8,75 T
 * base). Rank 50 is indicative: TBIG (public offering + greenshoe only,
 * excluding a simultaneous private placement) edges BJTM by <Rp0,5 miliar.
 */
export type BiggestIpo = {
  ticker: string;
  company: string;
  /** ISO listing date; null when only the year is documented (BIPI). */
  listingDate: string | null;
  listingYear: number;
  /** Gross offering value in rupiah (nominal, at the time). */
  proceeds: number;
  /** What the figure contains — see header note. */
  basis: string;
};

export const BIGGEST_IPOS: BiggestIpo[] = [
  { ticker: "BUKA", company: "PT Bukalapak.com Tbk", listingDate: "2021-08-06", listingYear: 2021, proceeds: 21900715035000, basis: "Saham baru (termasuk greenshoe)" },
  { ticker: "MTEL", company: "PT Dayamitra Telekomunikasi Tbk (Mitratel)", listingDate: "2021-11-22", listingYear: 2021, proceeds: 18794819840000, basis: "Saham baru + divestasi" },
  { ticker: "GOTO", company: "PT GoTo Gojek Tokopedia Tbk", listingDate: "2022-04-11", listingYear: 2022, proceeds: 15800000000000, basis: "Saham baru + treasuri greenshoe" },
  { ticker: "ADRO", company: "PT Adaro Energy Tbk (kini Alamtri Resources)", listingDate: "2008-07-16", listingYear: 2008, proceeds: 12253264100000, basis: "Saham baru" },
  { ticker: "AMMN", company: "PT Amman Mineral Internasional Tbk", listingDate: "2023-07-07", listingYear: 2023, proceeds: 10726314000000, basis: "Saham baru" },
  { ticker: "NCKL", company: "PT Trimegah Bangun Persada Tbk (Harita Nickel)", listingDate: "2023-04-12", listingYear: 2023, proceeds: 9970000000000, basis: "Saham baru" },
  { ticker: "MBMA", company: "PT Merdeka Battery Materials Tbk", listingDate: "2023-04-18", listingYear: 2023, proceeds: 9182250000000, basis: "Saham baru (termasuk upsize)" },
  { ticker: "PGEO", company: "PT Pertamina Geothermal Energy Tbk", listingDate: "2023-02-24", listingYear: 2023, proceeds: 9056250000000, basis: "Saham baru" },
  { ticker: "BELI", company: "PT Global Digital Niaga Tbk (Blibli)", listingDate: "2022-11-08", listingYear: 2022, proceeds: 7990000000000, basis: "Saham baru" },
  { ticker: "ICBP", company: "PT Indofood CBP Sukses Makmur Tbk", listingDate: "2010-10-07", listingYear: 2010, proceeds: 6291600445000, basis: "Saham baru" },
  { ticker: "AVIA", company: "PT Avia Avian Tbk", listingDate: "2021-12-08", listingYear: 2021, proceeds: 5766000000000, basis: "Saham baru" },
  { ticker: "BORN", company: "PT Borneo Lumbung Energi & Metal Tbk", listingDate: "2010-11-26", listingYear: 2010, proceeds: 5174910000000, basis: "Saham baru · delisting 2020" },
  { ticker: "WSBP", company: "PT Waskita Beton Precast Tbk", listingDate: "2016-09-20", listingYear: 2016, proceeds: 5170000000000, basis: "Saham baru" },
  { ticker: "BYAN", company: "PT Bayan Resources Tbk", listingDate: "2008-08-12", listingYear: 2008, proceeds: 4833334300000, basis: "Divestasi + saham baru" },
  { ticker: "GIAA", company: "PT Garuda Indonesia (Persero) Tbk", listingDate: "2011-02-11", listingYear: 2011, proceeds: 4755000000000, basis: "Saham baru + divestasi" },
  { ticker: "EMAS", company: "PT Merdeka Gold Resources Tbk", listingDate: "2025-09-23", listingYear: 2025, proceeds: 4659907104000, basis: "Saham baru" },
  { ticker: "AADI", company: "PT Adaro Andalan Indonesia Tbk", listingDate: "2024-12-05", listingYear: 2024, proceeds: 4321725060000, basis: "Saham baru" },
  { ticker: "BBRI", company: "PT Bank Rakyat Indonesia (Persero) Tbk", listingDate: "2003-11-10", listingYear: 2003, proceeds: 4169116875000, basis: "Divestasi + saham baru" },
  { ticker: "MDIY", company: "PT Daya Intiguna Yasa Tbk (Mr. DIY)", listingDate: "2024-12-19", listingYear: 2024, proceeds: 4156415010000, basis: "Mayoritas divestasi" },
  { ticker: "TLKM", company: "PT Telekomunikasi Indonesia (Persero) Tbk", listingDate: "1995-11-14", listingYear: 1995, proceeds: 3826667350000, basis: "Total semua tranche" },
  { ticker: "CMRY", company: "PT Cisarua Mountain Dairy Tbk (Cimory)", listingDate: "2021-12-06", listingYear: 2021, proceeds: 3665825240000, basis: "Saham baru" },
  { ticker: "SIMP", company: "PT Salim Ivomas Pratama Tbk", listingDate: "2011-06-09", listingYear: 2011, proceeds: 3479586000000, basis: "Saham baru" },
  { ticker: "JSMR", company: "PT Jasa Marga (Persero) Tbk", listingDate: "2007-11-12", listingYear: 2007, proceeds: 3468000000000, basis: "Saham baru + divestasi" },
  { ticker: "ITMG", company: "PT Indo Tambangraya Megah Tbk", listingDate: "2007-12-18", listingYear: 2007, proceeds: 3163790000000, basis: "Saham baru" },
  { ticker: "BREN", company: "PT Barito Renewables Energy Tbk", listingDate: "2023-10-09", listingYear: 2023, proceeds: 3131700000000, basis: "Saham baru" },
  { ticker: "HRUM", company: "PT Harum Energy Tbk", listingDate: "2010-10-06", listingYear: 2010, proceeds: 2860000000000, basis: "Saham baru + saham lama" },
  { ticker: "EXCL", company: "PT Excelcomindo Pratama Tbk (kini XLSmart)", listingDate: "2005-09-29", listingYear: 2005, proceeds: 2855000000000, basis: "Saham baru" },
  { ticker: "SUPA", company: "PT Super Bank Indonesia Tbk (Superbank)", listingDate: "2025-12-17", listingYear: 2025, proceeds: 2794000000000, basis: "Saham baru" },
  { ticker: "INDY", company: "PT Indika Energy Tbk", listingDate: "2008-06-11", listingYear: 2008, proceeds: 2764987800000, basis: "Saham baru + saham lama" },
  { ticker: "BMRI", company: "PT Bank Mandiri (Persero) Tbk", listingDate: "2003-07-14", listingYear: 2003, proceeds: 2700000000000, basis: "Divestasi + saham baru" },
  { ticker: "KRAS", company: "PT Krakatau Steel (Persero) Tbk", listingDate: "2010-11-10", listingYear: 2010, proceeds: 2681750000000, basis: "Saham baru + divestasi" },
  { ticker: "ISAT", company: "PT Indosat Tbk", listingDate: "1994-10-19", listingYear: 1994, proceeds: 2536975000000, basis: "Total tranche domestik + internasional" },
  { ticker: "BIRD", company: "PT Blue Bird Tbk", listingDate: "2014-11-05", listingYear: 2014, proceeds: 2447250000000, basis: "Saham baru" },
  { ticker: "POWR", company: "PT Cikarang Listrindo Tbk", listingDate: "2016-06-14", listingYear: 2016, proceeds: 2413074000000, basis: "Saham baru" },
  { ticker: "CDIA", company: "PT Chandra Daya Investasi Tbk", listingDate: "2025-07-09", listingYear: 2025, proceeds: 2371758125000, basis: "Saham baru" },
  { ticker: "CBDK", company: "PT Bangun Kosambi Sukses Tbk", listingDate: "2025-01-13", listingYear: 2025, proceeds: 2301591670000, basis: "Saham baru" },
  { ticker: "CNMA", company: "PT Nusantara Sejahtera Raya Tbk (Cinema XXI)", listingDate: "2023-08-02", listingYear: 2023, proceeds: 2250450000000, basis: "Saham baru + divestasi" },
  { ticker: "APLN", company: "PT Agung Podomoro Land Tbk", listingDate: "2010-11-11", listingYear: 2010, proceeds: 2244750000000, basis: "Saham baru" },
  { ticker: "GEMS", company: "PT Golden Energy Mines Tbk", listingDate: "2011-11-17", listingYear: 2011, proceeds: 2205882500000, basis: "Saham baru" },
  { ticker: "MSKY", company: "PT MNC Sky Vision Tbk", listingDate: "2012-07-09", listingYear: 2012, proceeds: 2147420320000, basis: "Saham baru + divestasi" },
  { ticker: "ABMM", company: "PT ABM Investama Tbk", listingDate: "2011-12-06", listingYear: 2011, proceeds: 2106171225000, basis: "Saham baru" },
  { ticker: "YUPI", company: "PT Yupi Indo Jelly Gum Tbk", listingDate: "2025-03-25", listingYear: 2025, proceeds: 2042132871000, basis: "Total penawaran (mayoritas divestasi)" },
  { ticker: "BRMS", company: "PT Bumi Resources Minerals Tbk", listingDate: "2010-12-09", listingYear: 2010, proceeds: 2010000000000, basis: "Saham baru" },
  { ticker: "PGAS", company: "PT Perusahaan Gas Negara (Persero) Tbk", listingDate: "2003-12-15", listingYear: 2003, proceeds: 1940000000000, basis: "Divestasi + saham baru" },
  { ticker: "BBTN", company: "PT Bank Tabungan Negara (Persero) Tbk", listingDate: "2009-12-17", listingYear: 2009, proceeds: 1888045600000, basis: "Saham baru + divestasi" },
  { ticker: "BIPI", company: "PT Benakat Petroleum Energy Tbk (kini Astrindo Nusantara Infrastruktur)", listingDate: null, listingYear: 2010, proceeds: 1610000000000, basis: "Saham baru" },
  { ticker: "SILO", company: "PT Siloam International Hospitals Tbk", listingDate: "2013-09-12", listingYear: 2013, proceeds: 1404900000000, basis: "Saham baru" },
  { ticker: "BRAU", company: "PT Berau Coal Energy Tbk", listingDate: "2010-08-19", listingYear: 2010, proceeds: 1360000000000, basis: "Saham baru" },
  { ticker: "BRIS", company: "PT Bank BRISyariah Tbk (kini Bank Syariah Indonesia)", listingDate: "2018-05-09", listingYear: 2018, proceeds: 1337908806000, basis: "Saham baru" },
  { ticker: "TBIG", company: "PT Tower Bersama Infrastructure Tbk", listingDate: "2010-10-26", listingYear: 2010, proceeds: 1283399437500, basis: "Penawaran umum + greenshoe" },
];
