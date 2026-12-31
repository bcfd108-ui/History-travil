import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { registerHooks } from "node:module";
registerHooks({resolve(s,c,n){return n(s.startsWith("@/")?new URL("../"+s.slice(2)+".ts",import.meta.url).href:s,c)}});
const data=await import("../lib/data.ts"), seo=await import("../lib/seo.ts");
const p=await import("../lib/entry-presentation.ts");
const ids=["UT-mountain-meadows-reflection","NV-yerington-immigrant-agriculture","PA-allegheny-portage-railroad","PA-gettysburg-national-military-park","TN-lorraine-motel-national-civil-rights-museum","ID-craters-of-the-moon","spokane-fire-1889","NY-saratoga-battlefield","lewiston-main-street","TX-port-isabel-lighthouse-maritime-work","LA-cabildo","IN-madison-shrewsbury-house"];
const manifest=JSON.parse(readFileSync("lib/entry-presentation-samples.json","utf8"));
test("presentation is gated exactly to the 12 ordered samples",()=>{
 assert.deepEqual(Object.keys(manifest).sort(), ids.slice().sort());
 assert.deepEqual(data.getSites().filter(s=>!!p.getEntryPresentation(s)).map(s=>s.slug).sort(),ids.slice().sort());
 assert.equal(p.getEntryPresentation(data.getSite("AL-ag-gaston-motel")),null);
});
test("every source digest, selected date, event and glance excerpt is in the actual dossier",()=>{
 for(const id of ids){
  const site=data.getSite(id),sample=manifest[id],v=p.getEntryPresentation(site);
  assert.ok(v);
  assert.equal(createHash("sha256").update(readFileSync("../"+sample.sourcePath)).digest("hex"),sample.sourceSha256,id);
  assert.ok(v.place);
  assert.equal(v.access,site.access,id+" access wording");
  for(const g of sample.glance) assert.ok(seo.plainText(site[g.field].split(/\n\s*\n/)[g.sourceIndex]).includes(g.text),id+" glance "+g.text);
  for(const e of sample.events){
   const src=seo.plainText(site[e.field].split(/\n\s*\n/)[e.sourceIndex]);
   assert.ok(src.includes(e.date),id+" exact date "+e.date);
   assert.ok(src.includes(e.text),id+" literal event "+e.text);
  }
  for(const day of sample.dates) assert.ok(sample.events.some(e=>e.date===day),id+" at-a-glance date "+day);
  assert.equal(v.events.length,sample.events.length);
 }
});
test("seven actual primary voices, five omitted, literal wording and attributed source",()=>{
 const quotes=ids.filter(id=>manifest[id].quote);
 assert.equal(quotes.length,7);
 for(const id of ids){
  const site=data.getSite(id),sample=manifest[id],v=p.getEntryPresentation(site);
  if(!sample.quote){assert.equal(v.quote,undefined,id);continue;}
  const q=sample.quote,src=seo.plainText(site[q.field].split(/\n\s*\n/)[q.sourceIndex]);
  assert.ok(src.includes(q.text)&&src.includes(q.anchor),id+" quote + attribution source");
  if(q.context) assert.ok(src.includes(q.context),id+" source context");
  assert.equal(v.quote.text,q.text);assert.equal(v.quote.attribution,q.attribution);
 }
});
test("archive and reflection samples are plain and exact access is preserved",()=>{
 const ut=data.getSite(ids[0]),nv=data.getSite(ids[1]);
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
const photoIds={
 "WA-spokane-davenport-palm-court-grill":"de4fec93e6d0",
 "lewiston-depot":"a05a2d790c",
 "lewiston-normal-hill":"e469d6474b10",
 "lewiston-confluence":"38d4ac3e2889"
};
test("cards preserve existing source connections, eligible photo assignments, and full credit",()=>{
 let pics=0;
 for(const id of ids){
  const s=data.getSite(id),rows=p.presentationCards(s),old=data.getConnectedSites(s);
  assert.deepEqual(rows.map(c=>[c.site.slug,c.connection]),old.map(c=>[c.site.slug,c.connection]),id);
  for(const c of rows){
   assert.equal(c.href,seo.entryPath(c.site));
   if(s.stopType==="reflection" || s.photoEligibility==="ARCHIVAL-ONLY") assert.equal(c.photo,undefined,id);
   if(c.photo){
    pics++; assert.equal(c.photo.rowId,photoIds[c.site.slug],id);
    assert.equal(data.getHistoricPhoto(c.site.slug),c.photo);
    for(const k of ["src","alt","caption","credit","license","licenseUrl","sourceUrl","sourceName"]) assert.ok(c.photo[k],k);
    assert.ok(existsSync("public"+c.photo.src),c.photo.src);
   }
  }
 }
 assert.equal(pics,4);
 assert.equal(p.presentationCards(data.getSite("lewiston-main-street")).filter(c=>!c.photo).length,1);
});
