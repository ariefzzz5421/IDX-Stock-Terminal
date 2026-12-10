/** Catalog for /global/[slug] detail endpoints: identity, founding year and
 *  a short summary. Prices/charts are fetched live from Yahoo Finance. */
export type GlobalAsset = {
  slug: string;
  symbol: string;
  name: string;
  kind: "index" | "stock";
  founded: number;
  origin: string;
  summary: string;
  logoUrl?: string;
  flag?: string;
};

const stock = (
  ticker: string,
  name: string,
  founded: number,
  origin: string,
  summary: string,
): GlobalAsset => ({
  slug: ticker.toLowerCase(),
  symbol: ticker,
  name,
  kind: "stock",
  founded,
  origin,
  summary,
  logoUrl: `https://companiesmarketcap.com/img/company-logos/256/${ticker === "GOOGL" ? "GOOG" : ticker}.png`,
});

const index = (
  slug: string,
  symbol: string,
  name: string,
  founded: number,
  origin: string,
  flag: string,
  summary: string,
): GlobalAsset => ({ slug, symbol, name, kind: "index", founded, origin, summary, flag });

export const GLOBAL_ASSETS: GlobalAsset[] = [
  index("sp500", "^GSPC", "S&P 500", 1957, "S&P Dow Jones Indices · New York, AS", "us",
    "Indeks 500 perusahaan publik terbesar Amerika Serikat, ditimbang berdasarkan kapitalisasi pasar free-float. Diperkenalkan 4 Maret 1957 dan menjadi tolok ukur utama pasar saham AS serta acuan dana indeks di seluruh dunia."),
  index("nikkei225", "^N225", "Nikkei 225", 1950, "Nikkei Inc. · Tokyo, Jepang", "jp",
    "Indeks harga 225 saham blue-chip di Bursa Tokyo, dihitung sejak 1950 dengan metode rata-rata harga (price-weighted). Tolok ukur tertua dan paling diikuti untuk pasar saham Jepang."),
  index("hangseng", "^HSI", "Hang Seng", 1969, "Hang Seng Indexes · Hong Kong", "hk",
    "Indeks utama Bursa Hong Kong berisi perusahaan-perusahaan terbesar yang tercatat di sana, diluncurkan 24 November 1969. Geraknya sangat dipengaruhi emiten Tiongkok daratan yang listing di Hong Kong."),
  index("stoxx50", "^STOXX50E", "EURO STOXX 50", 1998, "STOXX Ltd · Frankfurt, Jerman", "eu",
    "Indeks 50 perusahaan blue-chip terbesar dari negara-negara zona euro, diluncurkan 26 Februari 1998. Menjadi acuan utama investor untuk eksposur saham Eropa."),
  index("ftse100", "^FTSE", "FTSE 100", 1984, "FTSE Russell · London, Inggris", "gb",
    "Indeks 100 perusahaan terbesar di London Stock Exchange berdasarkan kapitalisasi pasar, dimulai 3 Januari 1984. Didominasi sektor energi, tambang, bank, dan farmasi global."),
  index("shanghai", "000001.SS", "Shanghai Composite", 1991, "Shanghai Stock Exchange · Shanghai, Tiongkok", "cn",
    "Indeks seluruh saham A dan B yang tercatat di Bursa Shanghai, diterbitkan sejak 15 Juli 1991. Cerminan utama pasar saham domestik Tiongkok daratan."),
  index("kospi", "^KS11", "KOSPI", 1983, "Korea Exchange · Seoul, Korea Selatan", "kr",
    "Indeks utama Korea Selatan yang mencakup seluruh saham biasa di divisi KOSPI Bursa Korea, diperkenalkan 4 Januari 1983. Sangat dipengaruhi raksasa semikonduktor seperti Samsung Electronics dan SK hynix."),
  index("sti", "^STI", "STI", 1966, "FTSE Russell · Singapura", "sg",
    "Straits Times Index adalah indeks utama Bursa Singapura berisi 30 perusahaan terbesar, berakar dari indeks tahun 1966 dan direstrukturisasi bersama FTSE Russell pada 1998."),
  index("asx200", "^AXJO", "S&P/ASX 200", 2000, "S&P Dow Jones Indices · Sydney, Australia", "au",
    "Indeks 200 perusahaan terbesar di Australian Securities Exchange, diluncurkan 31 Maret 2000. Didominasi bank-bank besar dan perusahaan tambang Australia."),
  index("nifty50", "^NSEI", "Nifty 50", 1996, "NSE Indices · Mumbai, India", "in",
    "Indeks 50 perusahaan terbesar dan paling likuid di National Stock Exchange India, diluncurkan 22 April 1996. Tolok ukur utama pasar saham India."),
  stock("NVDA", "NVIDIA Corporation", 1993, "Santa Clara, California, AS",
    "Perusahaan semikonduktor dan komputasi AI yang didirikan Jensen Huang, Chris Malachowsky, dan Curtis Priem pada April 1993. GPU-nya menjadi tulang punggung pelatihan model AI, gaming, dan pusat data di seluruh dunia."),
  stock("AAPL", "Apple Inc.", 1976, "Cupertino, California, AS",
    "Didirikan Steve Jobs, Steve Wozniak, dan Ronald Wayne pada 1 April 1976. Produsen iPhone, Mac, dan layanan digital seperti App Store dan iCloud; salah satu perusahaan paling bernilai di dunia."),
  stock("MSFT", "Microsoft Corporation", 1975, "Redmond, Washington, AS",
    "Didirikan Bill Gates dan Paul Allen pada 4 April 1975. Pembuat Windows dan Microsoft 365, pemilik platform cloud Azure, dan investor besar di OpenAI."),
  stock("GOOGL", "Alphabet Inc.", 1998, "Mountain View, California, AS",
    "Google didirikan Larry Page dan Sergey Brin pada September 1998; Alphabet menjadi perusahaan induknya pada 2015. Menguasai pencarian, YouTube, Android, dan periklanan digital global."),
  stock("AMZN", "Amazon.com, Inc.", 1994, "Seattle, Washington, AS",
    "Didirikan Jeff Bezos pada 5 Juli 1994 sebagai toko buku online. Kini raksasa e-commerce global dan penyedia cloud terbesar lewat Amazon Web Services (AWS)."),
  stock("AVGO", "Broadcom Inc.", 1991, "Palo Alto, California, AS",
    "Broadcom Corporation didirikan 1991 (berakar dari divisi semikonduktor HP tahun 1961). Produsen chip jaringan, konektivitas, dan akselerator AI, serta pemilik VMware."),
  stock("TSM", "Taiwan Semiconductor Manufacturing", 1987, "Hsinchu, Taiwan",
    "Didirikan Morris Chang pada 21 Februari 1987. Pabrik chip kontrak (foundry) terbesar dunia yang memproduksi chip paling canggih untuk Apple, NVIDIA, dan AMD."),
  stock("META", "Meta Platforms, Inc.", 2004, "Menlo Park, California, AS",
    "Didirikan Mark Zuckerberg sebagai Facebook pada 4 Februari 2004. Mengoperasikan Facebook, Instagram, WhatsApp, dan Threads, serta mengembangkan AI dan perangkat realitas virtual."),
  stock("BRK-B", "Berkshire Hathaway Inc.", 1839, "Omaha, Nebraska, AS",
    "Berawal sebagai perusahaan tekstil tahun 1839, lalu diubah Warren Buffett menjadi konglomerat investasi sejak 1960-an. Memiliki GEICO, BNSF, dan portofolio saham raksasa termasuk Apple."),
  stock("LLY", "Eli Lilly and Company", 1876, "Indianapolis, Indiana, AS",
    "Didirikan Kolonel Eli Lilly pada 10 Mei 1876. Perusahaan farmasi di balik obat diabetes dan obesitas Mounjaro/Zepbound serta insulin dan terapi kanker."),
  stock("WMT", "Walmart Inc.", 1962, "Bentonville, Arkansas, AS",
    "Didirikan Sam Walton pada 2 Juli 1962. Peritel terbesar dunia berdasarkan pendapatan, dengan ribuan supercenter dan bisnis e-commerce yang tumbuh pesat."),
  stock("JPM", "JPMorgan Chase & Co.", 1799, "New York, AS",
    "Berakar dari Bank of the Manhattan Company tahun 1799. Bank terbesar Amerika Serikat dan salah satu yang terbesar di dunia, bergerak di perbankan konsumen, investasi, dan manajemen aset."),
  stock("V", "Visa Inc.", 1958, "San Francisco, California, AS",
    "Berawal dari program kartu BankAmericard tahun 1958. Jaringan pembayaran elektronik terbesar dunia yang memproses transaksi kartu di lebih dari 200 negara."),
  stock("MA", "Mastercard Incorporated", 1966, "Purchase, New York, AS",
    "Didirikan tahun 1966 sebagai Interbank Card Association. Jaringan pembayaran global kedua terbesar yang menghubungkan bank, merchant, dan pemegang kartu di seluruh dunia."),
  stock("XOM", "Exxon Mobil Corporation", 1882, "Spring, Texas, AS",
    "Berakar dari Standard Oil Company of New Jersey tahun 1882. Salah satu perusahaan energi terintegrasi terbesar dunia, dari eksplorasi minyak-gas hingga petrokimia."),
  stock("UNH", "UnitedHealth Group Incorporated", 1977, "Minnetonka, Minnesota, AS",
    "Didirikan tahun 1977. Perusahaan layanan kesehatan terbesar AS melalui asuransi UnitedHealthcare dan layanan data/kesehatan Optum."),
];

export function getGlobalAsset(slug: string): GlobalAsset | null {
  return GLOBAL_ASSETS.find((asset) => asset.slug === slug.toLowerCase()) ?? null;
}

export function slugForSymbol(symbol: string): string | null {
  return GLOBAL_ASSETS.find((asset) => asset.symbol === symbol)?.slug ?? null;
}
