import { createHash } from "node:crypto";
import { safeHttpsUrl } from "./rules";

export type NewsSource = {
  sourceDocumentId:string;title:string;sourceUrl:string;adapter:string;
  status:string;aiStatus:string|null;aiSummary:string|null;
  publishedAt:Date|null;fetchedAt:Date;
};
const OFFICIAL_HOSTS=new Set([
  "web.ksei.co.id","ksei.co.id","www.ksei.co.id",
  "idx.co.id","www.idx.co.id","ojk.go.id","www.ojk.go.id",
  "msci.com","www.msci.com","lseg.com","www.lseg.com",
  "vaneck.com","www.vaneck.com"
]);

export function eligibleNewsSource(source:NewsSource,now:Date):boolean {
  const age=now.getTime()-source.fetchedAt.getTime();
  if(!Number.isFinite(age)||age<0||age>3*60*60_000) return false;
  if(source.status==="UNAVAILABLE"||source.status==="ERROR") return false;
  const url=safeHttpsUrl(source.sourceUrl);
  if(!url) return false;
  return OFFICIAL_HOSTS.has(new URL(url).hostname);
}
export function newsSourceKey(id:string):string {
 return "news:"+createHash("sha256").update(id).digest("hex");
}
export function tickerInNewsTitle(title:string):string|null {
 // KSEI often ends titles with "(TICKER)" and that is not the AI's prediction.
 const match=title.match(/\(([A-Z]{4,5})\)/);
 return match?.[1]??null;
}
export function issuerInNewsTitle(title:string):{ticker:string;name:string|null}|null {
 // KSEI titles carry the issuer as "... <COMPANY NAME> Tbk (TICKER)": the name
 // is the run of ALL-CAPS words directly before the "Tbk" suffix. Without the
 // "Tbk" anchor the run could be headline words (e.g. "CASH DIVIDEND"), so the
 // name is only trusted when "Tbk" is present; otherwise ticker only.
 const ticker=tickerInNewsTitle(title);
 if(!ticker) return null;
 const before=title.slice(0,title.indexOf("("+ticker+")")).replace(/[\s.]+$/,"");
 const words=before.split(/\s+/).filter(Boolean);
 if(!/^tbk\.?$/i.test(words[words.length-1]??"")) return {ticker,name:null};
 const nameWords:string[]=[];
 for(let i=words.length-2;i>=0;i--){
   const word=words[i];
   if(/^[A-Z0-9][A-Z0-9&.'-]*$/.test(word)&&/[A-Z]/.test(word)){nameWords.unshift(word);continue;}
   break;
 }
 if(nameWords.length===0) return {ticker,name:null};
 return {ticker,name:nameWords.join(" ")+" Tbk"};
}
function sourceSymbol(source:NewsSource):string {
 const adapter=source.adapter.toLowerCase();
 let host="";
 try{host=new URL(source.sourceUrl).hostname;}catch{/* host is re-verified by the caller */}
 if(adapter.includes("ksei")||host.endsWith("ksei.co.id")) return "🏛️";
 if(host.endsWith("idx.co.id")||adapter.includes("idx")||adapter.includes("bei")) return "📈";
 return "📰";
}
function clean(value:string,max:number){
 return value.replace(/@/g,"@\u200b").replace(/[\u0000-\u001f\u007f]/g," ")
   .replace(/\s+/g," ").trim().slice(0,max);
}
export function marketNewsEmbed(source:NewsSource){
 const href=safeHttpsUrl(source.sourceUrl);
 if(!href || !OFFICIAL_HOSTS.has(new URL(href).hostname)) throw Error("Source URL not verified");
 const statusLine=source.aiStatus==="CONFIRMED"
  ?"✅ Ringkasan AI tersedia"
  :"🟡 Dokumen ditemukan · ringkasan AI belum terverifikasi";
 const sourceDate=source.publishedAt
  ?new Intl.DateTimeFormat("id-ID",{timeZone:"Asia/Jakarta",day:"numeric",month:"long",year:"numeric"}).format(source.publishedAt)
  :"Tanggal publikasi belum terverifikasi";
 const issuer=issuerInNewsTitle(source.title);
 const emitenValue=issuer
  ?(issuer.name?"**"+issuer.ticker+"** — "+clean(issuer.name,90):issuer.ticker)
  :"Belum teridentifikasi";
 const paragraphs=source.aiSummary
  ?[clean(source.aiSummary,900)]
  :["Dokumen sumber baru terdeteksi oleh IDX Terminal.","Ringkasan AI belum tersedia atau belum terverifikasi."];
 paragraphs.push(statusLine);
 // Display-only spelling cleanup: KSEI headlines often write "Deviden".
 const displayTitle=clean(source.title,210).replace(/Deviden/g,"Dividen").replace(/deviden/g,"dividen");
 return {
   title:("IDX Market News · "+displayTitle).slice(0,256),
   url:href,
   description:paragraphs.join("\n\n"),
   color:0xd9ad6b,
   fields:[
     {name:"🏢 Emiten",value:emitenValue,inline:true},
     {name:"📰 Sumber",value:sourceSymbol(source)+" "+clean(source.adapter,90),inline:true},
     {name:"\u200b",value:"\u200b",inline:true},
     {name:"📅 Tanggal publikasi",value:sourceDate,inline:true},
     {name:"🔗 Artikel / dokumen",value:"[Buka sumber asli]("+href+")",inline:true},
   ],
   footer:{text:"IDX Terminal · Dokumen sumber, bukan konfirmasi aksi korporasi atau rekomendasi investasi"},
   timestamp:new Date().toISOString(),
 };
}
