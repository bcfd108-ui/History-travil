import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { registerHooks } from "node:module";
registerHooks({resolve(s,c,n){return n(s.startsWith("@/")?new URL("../"+s.slice(2)+".ts",import.meta.url).href:s,c)}});
const data=await import("../lib/data.ts"), seo=await import("../lib/seo.ts");
const p=await import("../lib/entry-presentation.ts");
const sampleIds=["UT-mountain-meadows-reflection","NV-yerington-immigrant-agriculture","PA-allegheny-portage-railroad","PA-gettysburg-national-military-park","TN-lorraine-motel-national-civil-rights-museum","ID-craters-of-the-moon","spokane-fire-1889","NY-saratoga-battlefield","lewiston-main-street","TX-port-isabel-lighthouse-maritime-work","LA-cabildo","IN-madison-shrewsbury-house"];
const original=JSON.parse(readFileSync("lib/entry-presentation-samples.json","utf8"));
const arizona=JSON.parse(readFileSync("lib/entry-presentation-arizona.json","utf8"));
const manifest={...original,...arizona};
const ids=[...sampleIds,...Object.keys(arizona)];
test("presentation is gated exactly to the 12 reference samples and 55 Arizona entries",()=>{
 assert.deepEqual(Object.keys(original).sort(), sampleIds.slice().sort());
 // Freeze the exact released AZ cohort. A later catalog addition is not an implicit
 // entry-presentation release; every existing cohort member must still resolve.
 assert.ok(Object.keys(arizona).every(slug=>data.getSite(slug)?.stateCode==="AZ"));
 assert.equal(Object.keys(arizona).length,55);
 assert.deepEqual(data.getSites().filter(s=>!!p.getEntryPresentation(s)).map(s=>s.slug).sort(),ids.slice().sort());
 assert.equal(p.getEntryPresentation(data.getSite("AL-ag-gaston-motel")),null);
});
test("every source digest, selected date, event and glance excerpt is in the actual dossier",()=>{
 for(const id of ids){
  const site=data.getSite(id),sample=manifest[id],v=p.getEntryPresentation(site);
  assert.ok(v);
  assert.equal(createHash("sha256").update(readFileSync("../"+sample.sourcePath)).digest("hex"),sample.sourceSha256,id);
  assert.equal(v.place,[site.town,site.state].filter(Boolean).join(", "));
  assert.equal(v.access,site.access,id+" access wording");
  for(const g of sample.glance) assert.ok(seo.plainText(site[g.field].split(/\n\s*\n/)[g.sourceIndex]).includes(g.text),id+" glance "+g.text);
  for(const e of sample.events){
   const src=seo.plainText(site[e.field].split(/\n\s*\n/)[e.sourceIndex]);
   assert.ok(src.includes(e.date),id+" exact date "+e.date);
   assert.ok(src.includes(e.text),id+" literal event "+e.text);
  }
  for(const day of sample.dates) assert.ok(sample.events.some(e=>e.date===day),id+" at-a-glance date "+day);
  assert.equal(v.events.length,sample.events.length);
  assert.deepEqual([...v.events].sort((a,b)=>p.chronologyKey(a.date)-p.chronologyKey(b.date)),v.events,id);
  for(const e of v.events) assert.ok(Number.isFinite(p.chronologyKey(e.date)),id+" parse "+e.date);
 }
});
test("seven actual primary voices, five omitted, literal wording and attributed source",()=>{
 const quotes=sampleIds.filter(id=>manifest[id].quote);
 assert.equal(quotes.length,7);
 assert.equal(Object.values(arizona).filter(v=>v.quote).length,22);
 for(const id of ids){
  const site=data.getSite(id),sample=manifest[id],v=p.getEntryPresentation(site);
  if(!sample.quote){assert.equal(v.quote,undefined,id);continue;}
  const q=sample.quote,src=seo.plainText(site[q.field].split(/\n\s*\n/)[q.sourceIndex]);
  const anchorSrc=seo.plainText(site[q.anchorField||q.field].split(/\n\s*\n/)[q.anchorIndex??q.sourceIndex]);
  assert.ok(src.includes(q.text)&&anchorSrc.includes(q.anchor),id+" quote + attribution source");
  if(q.context) assert.ok(src.includes(q.context)||anchorSrc.includes(q.context),id+" source context");
  assert.equal(v.quote.text,q.text);assert.equal(v.quote.attribution,q.attribution);
 }
});
test("archive and reflection samples are plain and exact access is preserved",()=>{
 const ut=data.getSite(sampleIds[0]),nv=data.getSite(sampleIds[1]);
 for(const s of [ut,nv]){
  const v=p.getEntryPresentation(s);
  assert.equal(v.quiet,true);assert.equal(v.remote,true);
  assert.equal(v.access,s.access);
  assert.equal(p.presentationCards(s).length,0);
  assert.equal(s.photoEligibility,"ARCHIVAL-ONLY");
  assert.equal(s.mapPoint,null);
 }
 assert.ok(p.getEntryPresentation(data.getSite("TN-lorraine-motel-national-civil-rights-museum")).quiet);
 assert.ok(p.getEntryPresentation(data.getSite("LA-cabildo")).quiet);
 assert.ok(!p.getEntryPresentation(data.getSite("lewiston-main-street")).quiet);
});
test("cards preserve verified source connections and every assigned lead photo, with explicit no-photo reasons",()=>{
 let pics=0,missing=0;
 for(const id of ids){
  const site=data.getSite(id),rows=p.presentationCards(site),old=data.getConnectedSites(site);
  if(id==="TX-port-isabel-lighthouse-maritime-work"){
   assert.ok(rows.some(c=>c.site.slug==="TX-houston-ship-channel-port-work"));
  }else assert.deepEqual(rows.map(c=>[c.site.slug,c.connection]),old.map(c=>[c.site.slug,c.connection]),id);
  for(const c of rows){
   assert.equal(c.href,seo.entryPath(c.site));
   assert.equal(c.photo,data.getHistoricPhoto(c.site.slug),id+" "+c.site.slug);
   if(c.photo){
    pics++; assert.equal(c.textOnlyReason,undefined);
    for(const k of ["src","alt","caption","credit","license","licenseUrl","sourceUrl","sourceName"]) assert.ok(c.photo[k],k);
    assert.ok(existsSync("public"+c.photo.src),c.photo.src);
   }else{missing++;assert.ok(c.textOnlyReason,id);}
  }
 }
 assert.ok(pics>4);assert.ok(missing>0);
});
test("Cabildo corrected tags are source-relevant; unrelated metadata unchanged",()=>{
 assert.deepEqual(data.getSite("LA-cabildo").themes,["Faith & missions","Civil rights"]);
 assert.match(data.getSite("LA-cabildo").story,/Plessy v\. Ferguson/);
});
test("chronology uses source date bounds without modifying the events",()=>{
 assert.equal(p.getEntryPresentation(data.getSite("ID-craters-of-the-moon")).events[0].date,"1920");
 assert.equal(p.getEntryPresentation(data.getSite("TX-port-isabel-lighthouse-maritime-work")).events[0].date,"February 1852");
 assert.equal(p.getEntryPresentation(data.getSite("AZ-montezuma-well-national-monument")).events[0].date,"12,000 and 15,000 years ago");
 assert.equal(p.getEntryPresentation(data.getSite("AZ-boothill-graveyard-tombstone")).events.length,0);
 assert.equal(p.getEntryPresentation(data.getSite("AZ-hole-in-the-rock-papago-park")).events.length,0);
});
