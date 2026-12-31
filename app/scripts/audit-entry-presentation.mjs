import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
registerHooks({resolve(s,c,n){return n(s.startsWith("@/")?new URL("../"+s.slice(2)+".ts",import.meta.url).href:s,c)}});
const data=await import("../lib/data.ts");
const p=await import("../lib/entry-presentation.ts");
const reference=JSON.parse(readFileSync("lib/entry-presentation-samples.json","utf8"));
const az=JSON.parse(readFileSync("lib/entry-presentation-arizona.json","utf8"));
const manifest={...reference,...az};
const rows=Object.entries(manifest).map(([slug,r])=>{
 const site=data.getSite(slug),view=p.getEntryPresentation(site),cards=p.presentationCards(site);
 return {slug,wave:slug in az?"AZ-01":"reference",source:r.sourcePath,sourceSha256:r.sourceSha256,place:view.place,townSource:site.town||null,
  glance:view.glance.map(g=>({field:g.field,index:g.sourceIndex,text:g.text})),
  chronology:view.events.map(e=>({date:e.date,field:e.field,index:e.sourceIndex})),
  chronologyGap:view.events.length?null:"No eligible, responsibly dated event selected from this record; timeline omitted",
  quote:view.quote?{attribution:view.quote.attribution,field:view.quote.field,index:view.quote.sourceIndex}:null,
  quoteGap:view.quote?null:"No verified attributed quotation selected from this entry's own record; section omitted",
  access:view.access?"Existing exact source access retained":"No source access field; existing honest fallback unchanged",
  cards:cards.map(c=>({slug:c.site.slug,connection:c.connection,photo:c.photo?.rowId||null,source:c.photo?.sourceUrl||null,credit:c.photo?.credit||null,textOnlyReason:c.textOnlyReason||null})),
  cardsGap:cards.length?null:"No source-supported related entry in existing connection logic/approved explicit relation; section omitted",
 };
});
console.log(JSON.stringify({catalog:data.getSites().length,sample:rows.length,rows},null,2));
