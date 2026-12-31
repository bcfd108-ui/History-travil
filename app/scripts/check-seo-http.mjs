// Run against the exact local production build (npm start) or an approved preview.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
registerHooks({resolve(s,c,n) {
  return n(s.startsWith("@/") ? new URL("../"+s.slice(2)+".ts",import.meta.url).href : s,c);
}});
const data = await import("../lib/data.ts"), seo = await import("../lib/seo.ts");
const base = process.env.SEO_TEST_URL || "http://127.0.0.1:43811";
const rows = JSON.parse(readFileSync("data/navigation.json","utf8"));
const places = data.getSites();
const decode = s => s.replaceAll("&amp;","&").replaceAll("&quot;",'"').replaceAll("&#x27;","'").replaceAll("&lt;","<").replaceAll("&gt;",">");
const clean = s => decode(s);
async function get(path) {
  const r = await fetch(base + path, {headers:{"User-Agent":"Googlebot"}});
  assert.equal(r.status,200,path);
  return await r.text();
}
function links(html) {
  return [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(m=>clean(m[1]));
}
const placeLinks = html => links(html).filter(l=>l.startsWith("/sites/")).map(l=>decodeURIComponent(l.slice(7)));
const canonical = html => clean(html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/)?.[1] || "");
const tags = (html,key) => [...html.matchAll(/<meta\s+(?:name|property)="([^"]+)"\s+content="([^"]*)"/g)].filter(m=>m[1]===key).map(m=>clean(m[2]));
const stateCounts = new Map();
for(const row of rows) stateCounts.set(row.stateCode,(stateCounts.get(row.stateCode)||0)+1);
let states=0, statePages=0; const reached=new Set();
const home = await get("/");
const homePlaces = placeLinks(home);
assert.deepEqual(homePlaces, seo.homepagePhotoCards().map(c => c.site.slug), "home links match six exact source cards");
assert.ok(!homePlaces.includes("PA-gettysburg-visitor-center"), "no fabricated visitor-center route");
for (const slug of homePlaces) {
  const record = data.getSite(slug);
  assert.ok(record, "home card resolves actual catalog record: " + slug);
  const page = await get(seo.entryPath(record));
  assert.equal(canonical(page), seo.entryUrl(record), "home card canonical " + slug);
}
const gettysburg = data.getSite("PA-gettysburg-national-military-park");
assert.ok(gettysburg);
assert.equal(canonical(await get(seo.entryPath(gettysburg))), seo.entryUrl(gettysburg));
assert.equal((await fetch(base + "/sites/PA-gettysburg-visitor-center")).status, 404, "invalid slug must remain absent");

for(const [code,count] of stateCounts) {
  const prefix="/states/"+code.toLowerCase();
  assert.ok(links(home).includes(prefix),"home state link "+code);
  let page=prefix;
  const seen=new Set();
  while(page) {
    assert.ok(!seen.has(page),"repeated state pager "+page); seen.add(page);
    const html=await get(page);
    assert.equal(canonical(html), seo.SITE_URL+page, "state canonical "+page);
    const p=placeLinks(html);
    assert.ok(p.length>0, "no server-rendered entries "+page);
    p.forEach(x=>reached.add(x)); statePages++;
    page=links(html).find(l=>l.startsWith(prefix+"?page=")&&Number(new URL(l,seo.SITE_URL).searchParams.get("page"))>Number(new URL(page,seo.SITE_URL).searchParams.get("page")||1));
  }
  states++;
}
assert.equal(reached.size,places.length);
const themePaths = [...new Set(links(await get("/themes")).filter(x=>x.startsWith("/themes/")))];
let themePages=0;
for(const path of themePaths) {
  let page=path;
  const themeReached=new Set(), seen=new Set();
  while(page) {
    assert.ok(!seen.has(page),"repeated theme pager "+page); seen.add(page);
    const h=await get(page);
    assert.equal(canonical(h),seo.SITE_URL+page,"theme canonical "+page);
    placeLinks(h).forEach(x=>themeReached.add(x)); themePages++;
    const current=Number(new URL(page,seo.SITE_URL).searchParams.get("page")||1);
    page=links(h).find(l=>l.startsWith(path+"?page=")&&Number(new URL(l,seo.SITE_URL).searchParams.get("page"))===current+1&& !l.includes("#"));
  }
  const name = rows.flatMap(r=>r.themes).find(t=>t.toLowerCase().normalize("NFKD").replace(/\p{M}/gu,"").replace(/[^a-z0-9]+/g," ").trim().replaceAll(" ","-")===path.slice(8));
  if(name) assert.equal(themeReached.size,rows.filter(r=>r.themes.includes(name)).length,"complete theme "+path);
}
const townPath="/states/md?view=area&group=Annapolis";
const town=await get(townPath);
assert.equal(canonical(town),seo.SITE_URL+townPath);
assert.ok(placeLinks(town).includes("MD-annapolis-maryland-state-house"));
const samples=["CO-florissant-big-stump","ID-shoshone-falls","KY-cedar-sink","MI-miners-castle","NE-toadstool-geologic-park","NY-kaaterskill-falls","OR-painted-hills-overlook","UT-bryce-natural-bridge","WV-grandview-main-overlook","KS-rock-city-park","NM-valley-of-fires-carrizozo","WI-copper-falls-bad-river","NV-yerington-immigrant-agriculture","UT-mountain-meadows-reflection","AZ-hopi-public-history","MT-fort-benton-river-labor","MT-miles-city-stockgrowers","WY-eastern-shoshone-public-history","OR-fort-rock-homesteading","OR-portland-oregonian-labor","RI-new-touro","AL-dexter-avenue-king-memorial-baptist-church","AL-birmingham-civil-rights-institute","TN-beale-street-historic-district"];
let photos=0, geos=0;
for(const slug of samples) {
  const site=data.getSite(slug); assert.ok(site,slug);
  const h=await get("/sites/"+slug);
  assert.equal(canonical(h),seo.entryUrl(site),slug+" canonical");
  for(const key of ["description","og:description","twitter:description"]) assert.ok(tags(h,key).includes(seo.entryDescription(site)),slug+" "+key);
  assert.ok(h.includes("<title>"+seo.entryTitle(site).replaceAll("&","&amp;")+"</title>")||clean(h).includes("<title>"+seo.entryTitle(site)+"</title>"),slug+" title");
  const ld=[...h.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map(m=>JSON.parse(m[1]));
  assert.ok(ld.some(x=>x["@type"]==="BreadcrumbList"),slug+" breadcrumbs");
  const entity=ld.find(x=>["Place","TouristAttraction"].includes(x["@type"]));
  assert.equal(entity.description,seo.entryDescription(site));
  const image=seo.entryImage(site);
  if(image){assert.ok(tags(h,"og:image").includes(image.url),slug+" image");assert.equal(entity.image,image.url);photos++;}
  if(entity.geo) geos++;
}
for(const path of ["/desk","/tours","/hunts","/map","/maps","/near","/themes"]) {
  const html=await get(path);
  assert.ok(tags(html,"description").some(d=>d!==seo.SITE_DESCRIPTION), "unique section description "+path);
}
console.log(JSON.stringify({entries:places.length,homeCards:homePlaces.length,gettysburgCanonical:seo.entryPath(gettysburg),states,statePages,reached:reached.size,themes:themePaths.length,themePages,sampledPlaces:samples.length,photos,geos},null,2));
