import assert from "node:assert/strict";
import test from "node:test";
import { eligibleNewsSource, newsSourceKey, marketNewsEmbed, tickerInNewsTitle, issuerInNewsTitle } from "../lib/alerts/news-rules";

const now=new Date("2026-11-05T03:00:00Z");
const entry={
 sourceDocumentId:"ksei:dividend:SSMS:2026-11-05",
 title:"Schedule of Interim Dividend SAWIT SUMBERMAS SARANA Tbk (SSMS).",
 sourceUrl:"https://web.ksei.co.id/publications/corporate-action-schedules/cash-dividend",
 adapter:"KSEI Announcements",status:"UNCONFIRMED",
 aiStatus:null,aiSummary:null,publishedAt:new Date("2026-11-05T01:00:00Z"),
 fetchedAt:new Date("2026-11-05T02:58:00Z")
};
test("new KSEI documents eligible but outdated / unauthorised sources excluded",()=>{
 assert.equal(eligibleNewsSource(entry,now),true);
 assert.equal(eligibleNewsSource({...entry,fetchedAt:new Date("2026-11-04T23:00:00Z")},now),false);
 assert.equal(eligibleNewsSource({...entry,sourceUrl:"https://attacker.example/phishing"},now),false);
 assert.equal(eligibleNewsSource({...entry,status:"UNAVAILABLE"},now),false);
 assert.equal(eligibleNewsSource({...entry,sourceUrl:"http://web.ksei.co.id/foo"},now),false);
});
test("source-based news includes real article URL, date and an honest verification label",()=>{
 const embed=marketNewsEmbed(entry);
 assert.equal(embed.url,entry.sourceUrl);
 assert.equal(embed.fields[0].name,"🏢 Emiten");
 assert.equal(embed.fields[0].value,"**SSMS** — SAWIT SUMBERMAS SARANA Tbk");
 assert.equal(embed.fields[1].value,"🏛️ KSEI Announcements");
 assert.match(embed.description,/🟡 Dokumen ditemukan · ringkasan AI belum terverifikasi/);
 assert.doesNotMatch(embed.description,/AI NOT CONFIRMED/);
 assert.match(embed.fields[4].value,/Buka sumber asli/);
 assert.doesNotMatch(embed.description,/CONFIRMED.*keterbukaan final/);
 assert.equal(tickerInNewsTitle(entry.title),"SSMS");
 assert.equal(tickerInNewsTitle("No stock ticker"),null);
 assert.deepEqual(issuerInNewsTitle(entry.title),{ticker:"SSMS",name:"SAWIT SUMBERMAS SARANA Tbk"});
 assert.deepEqual(issuerInNewsTitle("Schedule of Cash Dividend (ABCD)"),{ticker:"ABCD",name:null});
 assert.equal(issuerInNewsTitle("No stock ticker"),null);
});
test("KSEI headline spelling is normalised and the issuer name is parsed from the title",()=>{
 const vast={...entry,
  sourceDocumentId:"ksei:dividend:VAST:2026-11-26",
  title:"Schedule of Interim Deviden VASTLAND INDONESIA Tbk (VAST).",
  publishedAt:new Date("2026-11-26T01:00:00Z"),fetchedAt:new Date("2026-11-26T02:00:00Z")};
 const embed=marketNewsEmbed(vast);
 assert.match(embed.title,/Interim Dividen VASTLAND INDONESIA Tbk \(VAST\)/);
 assert.doesNotMatch(embed.title,/Deviden/);
 assert.equal(embed.fields[0].value,"**VAST** — VASTLAND INDONESIA Tbk");
 assert.equal(embed.fields[3].value,"26 November 2026");
});
test("confirmed AI summary is labelled as available without overstating it",()=>{
 const confirmed={...entry,aiStatus:"CONFIRMED",aiSummary:"Ringkasan terverifikasi untuk SSMS."};
 const embed=marketNewsEmbed(confirmed);
 assert.match(embed.description,/Ringkasan terverifikasi untuk SSMS\./);
 assert.match(embed.description,/✅ Ringkasan AI tersedia/);
 assert.doesNotMatch(embed.description,/belum terverifikasi/);
});
test("source id hash supplies stable dedupe without exposing raw external id",()=>{
 const key=newsSourceKey(entry.sourceDocumentId);
 assert.match(key,/^news:[a-f0-9]{64}$/);
 assert.equal(key,newsSourceKey(entry.sourceDocumentId));
 assert.notEqual(key,newsSourceKey(entry.sourceDocumentId+":2"));
});
