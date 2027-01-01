// Exact record advisories approved for the Pennsylvania initial photo wave.
// An archive's advisory is evidence for these files, not a blanket license.
const noKnown = "No known restrictions on publication";
const federal = "No known restrictions on images made by the U.S. Government; images copied from other sources may be restricted.";
const reviewedLoc = new Map([
  ["MA-charlestown-navy-yard", [
    "https://www.loc.gov/pictures/item/2013647062/", noKnown,
  ]],
  ["MD-baltimore-fire-1904", [
    "https://www.loc.gov/pictures/item/2012646415/", noKnown,
  ]],
  ["ME-katahdin-baxter-state-park", [
    "https://www.loc.gov/pictures/item/2011630251/", noKnown,
  ]],
  ["MI-flint-sit-down-strike", [
    "https://www.loc.gov/item/2017790322/", noKnown,
  ]],
  ["ME-sabbathday-lake-shaker-village", [
    "https://www.loc.gov/pictures/item/me0005/", federal,
  ]],
  ["ME-victoria-mansion-portland", [
    "https://www.loc.gov/item/me0023/", federal,
  ]],
  ["ME-wadsworth-longfellow-house", [
    "https://www.loc.gov/pictures/item/me0018/", federal,
  ]],
  ["LA-louisiana-state-capitol", [
    "https://www.loc.gov/item/2011630726/", noKnown,
  ]],
  ["LA-plaquemine-lock", [
    "https://www.loc.gov/item/2008679086/", noKnown,
  ]],
  ["KY-zachary-taylor-national-cemetery-louisville", [
    "https://www.loc.gov/pictures/item/ky0421.photos.364902p/", federal,
  ]],
  ["KY-belle-of-louisville", [
    "https://www.loc.gov/pictures/item/2020722187/", noKnown,
  ]],
  ["KY-south-union-shaker-village", [
    "https://www.loc.gov/pictures/item/ky0026/", federal,
  ]],
  ["KY-jefferson-davis-monument-fairview", [
    "https://www.loc.gov/pictures/item/2005680087/", noKnown,
  ]],
  ["KY-farmington-louisville", [
    "https://www.loc.gov/pictures/item/2020722181/", noKnown,
  ]],
  ["KY-locust-grove-louisville", [
    "https://www.loc.gov/pictures/item/2020722234/", noKnown,
  ]],
  ["MT-bannack-state-park", [
    "https://www.loc.gov/pictures/item/2017815203/", noKnown,
  ]],
  ["OR-fort-stevens-state-park", [
    "https://www.loc.gov/pictures/item/2018698876/", noKnown,
  ]],
  ["OR-crater-lake-national-park", [
    "https://www.loc.gov/pictures/item/2011630046/", noKnown,
  ]],
  ["ID-boise-union-pacific-depot", [
    "https://www.loc.gov/pictures/item/id0010.photos.058849p/", federal,
  ]],
  ["ID-swan-falls-dam-1901-hydroelectric", [
    "https://www.loc.gov/pictures/item/id0150.photos.059849p/", federal,
  ]],
  ["ID-arrowrock-dam-1915-reclamation", [
    "https://www.loc.gov/pictures/item/2008676796/", noKnown,
  ]],
  ["ID-milner-dam-1905-magic-valley", [
    "https://www.loc.gov/pictures/item/id0139.photos.059575p/", federal,
  ]],
  ["ID-palouse-loess-and-moscow-university-of-idaho", [
    "https://www.loc.gov/pictures/item/2023698438/", noKnown,
  ]],
  ["KY-old-state-capitol-frankfort", [
    "https://www.loc.gov/pictures/item/ky0124/", federal,
  ]],
  ["KY-shaker-village-pleasant-hill", [
    "https://www.loc.gov/pictures/item/ky0034/", federal,
  ]],
  ["KY-ashland-henry-clay-estate-lexington", [
    "https://www.loc.gov/pictures/item/2020722138/", noKnown,
  ]],
  ["KY-berea-college", [
    "https://www.loc.gov/pictures/item/ky0189/", federal,
  ]],
  ["KY-cumberland-falls", [
    "https://www.loc.gov/pictures/item/2020722326/", noKnown,
  ]],
  ["KS-monument-rocks-gove-county", [
    "https://www.loc.gov/pictures/item/2020742067/", noKnown,
  ]],
  ["KS-strataca-hutchinson-salt-museum", [
    "https://www.loc.gov/pictures/item/2020741957/", noKnown,
  ]],
  ["KS-shawnee-indian-mission-fairway", [
    "https://www.loc.gov/pictures/item/ks0018/", federal,
  ]],
  ["KS-kansas-state-capitol-topeka", [
    "https://www.loc.gov/pictures/item/2020742077/", noKnown,
  ]],
  ["KS-haskell-indian-nations-university-lawrence", [
    "https://www.loc.gov/pictures/item/2007662168/", noKnown,
  ]],
  ["KS-goodnow-house-manhattan", [
    "https://www.loc.gov/pictures/item/ks0036/", federal,
  ]],
  ["KS-fort-riley-first-territorial-capitol", [
    "https://www.loc.gov/pictures/item/ks0035/", federal,
  ]],
  ["IA-old-capitol-iowa-city", [
    "https://www.loc.gov/pictures/item/ia0045/", federal,
  ]],
  ["IA-iowa-state-capitol-des-moines", [
    "https://www.loc.gov/pictures/item/2017778434/", "No known restrictions. For information, see U.S. Farm Security Administration/Office of War Information Black & White Photographs http://www.loc.gov/rr/print/res/071_fsab.html",
  ]],
  ["IA-dubuque-shot-tower", [
    "https://www.loc.gov/pictures/resource/hhh.ia0032.color.571495c/", federal,
  ]],
  ["IL-old-state-capitol-springfield", [
    "https://www.loc.gov/pictures/item/2011633468/", noKnown,
  ]],
  ["IL-north-alton-confederate-cemetery-prison", [
    "https://www.loc.gov/pictures/item/il0916/", federal,
  ]],
  ["IL-fort-de-chartres-french-colonial-illinois", [
    "https://www.loc.gov/pictures/item/il0210/", federal,
  ]],
  ["IN-columbus-first-christian-church-saarinen", [
    "https://www.loc.gov/item/2016631800/", noKnown,
  ]],
  ["IN-corydon-first-state-capitol-and-battle-of-corydon", [
    "https://www.loc.gov/resource/hhh.in0189.photos.064639p/", federal,
  ]],
  ["IN-west-baden-springs-hotel", [
    "https://www.loc.gov/item/in0122/", federal,
  ]],
  ["IN-new-harmony-historic-district", [
    "https://www.loc.gov/pictures/item/2010630151/", noKnown,
  ]],
  ["IN-crown-hill-cemetery-indianapolis", [
    "https://www.loc.gov/item/in0048/", federal,
  ]],
  ["DE-barratts-chapel-frederica", [
    "https://www.loc.gov/resource/hhh.de0018.photos/?sp=1", federal,
  ]],
  ["DE-dover-green-old-state-house", [
    "https://www.loc.gov/item/de0223/", federal,
  ]],
  ["DE-historic-odessa-corbit-sharp-house", [
    "https://www.loc.gov/pictures/item/de0123.photos.031827p/", federal,
  ]],
  ["DE-wilmington-1968-occupation-civil-rights", [
    "https://www.loc.gov/pictures/item/de0237.photos.215237p/", federal,
  ]],
  ["DE-thomas-garrett-underground-railroad-wilmington", [
    "https://www.loc.gov/pictures/item/de0251/", federal,
  ]],
  ["DE-coochs-bridge-1777-battlefield-newark", [
    "https://www.loc.gov/pictures/item/de0050.photos.031381p/", federal,
  ]],
  ["DE-fort-delaware-pea-patch-island-reflection", [
    "https://www.loc.gov/pictures/item/de0497.photos.384065p/", federal,
  ]],
  ["GA-atlanta-1906-race-massacre-reflection", [
    "https://www.loc.gov/pictures/item/93504999/", "No known restrictions on publication. No renewal in Copyright office.",
  ]],
  ["GA-oakland-cemetery-atlanta", [
    "https://www.loc.gov/pictures/item/2017883822/", noKnown,
  ]],
  ["GA-stone-mountain-geology-carving", [
    "https://www.loc.gov/pictures/item/2017883473/", noKnown,
  ]],
  ["GA-first-african-baptist-church-savannah", [
    "https://www.loc.gov/resource/highsm.43604/", noKnown,
  ]],
  ["FL-kingsley-plantation-jacksonville-reflection", [
    "https://www.loc.gov/pictures/item/fl0539/", federal,
  ]],
  ["FL-fort-caroline-jacksonville", [
    "https://www.loc.gov/item/fl0601/", federal,
  ]],
  ["FL-mission-san-luis-tallahassee", [
    "https://www.loc.gov/pictures/item/2020720417/", noKnown,
  ]],
  ["FL-tallahassee-old-capitol-1956-boycott", [
    "https://www.loc.gov/pictures/item/2020720320/", noKnown,
  ]],
  ["FL-jacksonville-great-fire-1901-lavilla", [
    "https://www.loc.gov/pictures/item/fl0265/", federal,
  ]],
  ["FL-florida-keys-memorial-1935-hurricane-islamorada", [
    "https://www.loc.gov/item/2021670725/", "Library of Congress World Digital Library: no known restrictions; collection materials free to use and reuse absent restrictions",
  ]],
  ["CT-west-rock-ridge-judges-cave", [
    "https://www.loc.gov/item/2025663574/", noKnown,
  ]],
  ["CT-battle-of-ridgefield-keeler-tavern-1777", [
    "https://www.loc.gov/item/2012631662/", noKnown,
  ]],
  ["CT-grove-street-cemetery-new-haven", [
    "https://www.loc.gov/item/ct0065/", federal,
  ]],
  ["CT-mystic-seaport-charles-w-morgan", [
    "https://www.loc.gov/pictures/item/2011630234/", noKnown,
  ]],
  ["CT-prudence-crandall-museum-canterbury", [
    "https://www.loc.gov/pictures/item/ct0227/", federal,
  ]],
  ["CT-willimantic-thread-mills-windham", [
    "https://www.loc.gov/pictures/item/ct0586/", federal,
  ]],
  ["CT-gillette-castle-east-haddam", [
    "https://www.loc.gov/pictures/item/2012631702/", noKnown,
  ]],
  ["CT-harriet-beecher-stowe-house-hartford", [
    "https://www.loc.gov/pictures/item/2016796291/", noKnown,
  ]],
  ["AL-tannehill-ironworks-state-park", [
    "https://www.loc.gov/item/al1170/", federal,
  ]],
  ["AL-brierfield-ironworks-state-park", [
    "https://www.loc.gov/item/al0991/", federal,
  ]],
  ["AR-old-state-house-little-rock", [
    "https://www.loc.gov/item/2020741772/", noKnown,
  ]],
  ["AR-little-rock-arsenal-macarthur-park", [
    "https://www.loc.gov/item/ar0004/", federal,
  ]],
  ["AR-historic-washington-state-park", [
    "https://www.loc.gov/item/2020741688/", noKnown,
  ]],
  ["AZ-sedav-vaaki-museum-phoenix", [
    "https://www.loc.gov/pictures/item/2018663465/", noKnown,
  ]],
  ["AZ-phoenix-indian-school-reflection", [
    "https://www.loc.gov/pictures/item/az0417/", federal,
  ]],
  ["AZ-heritage-square-rosson-house", [
    "https://www.loc.gov/pictures/item/az0041/", federal,
  ]],
  ["AZ-taliesin-west-scottsdale", [
    "https://www.loc.gov/pictures/item/2018703244/", noKnown,
  ]],
  ["AZ-arizona-biltmore-phoenix", [
    "https://www.loc.gov/pictures/item/2018663548/", noKnown,
  ]],
  ["AZ-mission-san-xavier-del-bac", [
    "https://www.loc.gov/pictures/item/2018703832/", noKnown,
  ]],
  ["TN-lorraine-motel-national-civil-rights-museum", [
    "https://www.loc.gov/pictures/item/2010630679/", noKnown,
  ]],
  ["TN-beale-street-historic-district", [
    "https://www.loc.gov/pictures/item/2010630375/", noKnown,
  ]],
  ["TN-sun-studio-memphis", [
    "https://www.loc.gov/pictures/item/2021756406/", noKnown,
  ]],
  ["TN-stax-museum-memphis", [
    "https://www.loc.gov/pictures/item/2010630848/", noKnown,
  ]],
  ["TN-graceland-memphis", [
    "https://www.loc.gov/pictures/item/2010630456/", noKnown,
  ]],
  ["TN-memphis-cotton-exchange", [
    "https://www.loc.gov/pictures/item/2017755136/", noKnown,
  ]],
  ["TN-victorian-village-memphis", [
    "https://www.loc.gov/pictures/item/2021756387/", noKnown,
  ]],
  ["AL-court-square-fountain-montgomery", [
    "https://www.loc.gov/pictures/item/2010637415/", noKnown,
  ]],
  ["AL-freedom-rides-museum-montgomery", [
    "https://www.loc.gov/pictures/item/2010637467/", noKnown,
  ]],
  ["AL-hank-williams-museum-and-grave", [
    "https://www.loc.gov/pictures/item/2010637677/", noKnown,
  ]],
  ["AL-dexter-avenue-king-memorial-baptist-church", [
    "https://www.loc.gov/pictures/item/2010637398/", noKnown,
  ]],
  ["AL-alabama-state-capitol", [
    "https://www.loc.gov/pictures/item/2025661629/", noKnown,
  ]],
  ["AL-first-white-house-of-the-confederacy", [
    "https://www.loc.gov/pictures/item/2010637667/", noKnown,
  ]],
  ["AL-civil-rights-memorial-montgomery", [
    "https://www.loc.gov/pictures/item/2010630770/", noKnown,
  ]],
  ["AL-city-of-st-jude-montgomery", [
    "https://www.loc.gov/pictures/item/2010637641/", noKnown,
  ]],
  ["AL-montgomery-union-station", [
    "https://www.loc.gov/pictures/item/2010646346/", noKnown,
  ]],
  ["AL-alabama-department-of-archives-and-history", [
    "https://www.loc.gov/pictures/item/2010637392/", noKnown,
  ]],
  ["AL-old-alabama-town", [
    "https://www.loc.gov/pictures/item/2010638470/", noKnown,
  ]],
  ["AL-fitzgerald-museum-montgomery", [
    "https://www.loc.gov/pictures/item/2010637647/", noKnown,
  ]],
  ["AL-oakwood-cemetery-montgomery", [
    "https://www.loc.gov/pictures/item/2010637675/", noKnown,
  ]],
  ["AL-bethel-baptist-church-collegeville", [
    "https://www.loc.gov/item/al1126/", federal,
  ]],
  ["AL-red-mountain-park-ore-mines", [
    "https://www.loc.gov/item/al0961/", federal,
  ]],
  ["AL-heaviest-corner-on-earth", [
    "https://www.loc.gov/item/al0996/", federal,
  ]],
  ["AL-morris-avenue-historic-district", [
    "https://www.loc.gov/item/al1076/", federal,
  ]],
  ["RI-pawtucket-modern-diner", [
    "https://www.loc.gov/item/2017702224/", noKnown,
  ]],
  ["CA-furnace-creek-inn-death-valley-dining-room", [
    "https://www.loc.gov/item/2017659872/", noKnown,
  ]],
  ["CA-riverside-mission-inn-restaurant", [
    "https://www.loc.gov/resource/det.4a24224/", noKnown,
  ]],
  ["MI-mackinac-island-grand-hotel-main-dining-room", [
    "https://www.loc.gov/resource/det.4a18485/", noKnown,
  ]],
  ["NJ-waterloo-village", [
    "https://www.loc.gov/item/2016801589/", noKnown,
  ]],
  ["CT-woodstock-roseland-cottage", [
    "https://www.loc.gov/item/2011631587/", noKnown,
  ]],
  ["MA-boston-old-state-house", [
    "https://www.loc.gov/item/2016795031/", noKnown,
  ]],
  ["MI-mackinac-island-fort-mackinac", [
    "https://www.loc.gov/item/2016810163/", noKnown,
  ]],
  ["MD-annapolis-maryland-state-house", [
    "https://www.loc.gov/item/md0068/", federal,
  ]],
  ["MD-baltimore-fort-mchenry", [
    "https://www.loc.gov/item/md0905/", federal,
  ]],
  ["MD-annapolis-chase-lloyd-house", [
    "https://www.loc.gov/item/md0022/", federal,
  ]],
  ["ME-south-portland-breakwater-lighthouse", [
    "https://www.loc.gov/item/me0035/", federal,
  ]],
  ["NH-portsmouth-wentworth-coolidge-mansion", [
    "https://www.loc.gov/item/2016808927/", noKnown,
  ]],
  ["NH-portsmouth-wheelwright-house-strawbery-banke", [
    "https://www.loc.gov/pictures/item/nh0091/", federal,
  ]],
  ["ID-soda-springs-hudspeth-cutoff", [
    "https://www.loc.gov/item/95514248/", noKnown,
  ]],
  ["PA-gettysburg-national-military-park", [
    "https://www.loc.gov/pictures/item/2018670709/",
    noKnown + '. For information, see "Civil war photographs, 1861-1865,"',
  ]],
  ["PA-johnstown-flood-national-memorial", [
    "https://www.loc.gov/pictures/item/2002707085/", noKnown,
  ]],
  ["PA-independence-hall", [
    "https://www.loc.gov/pictures/item/pa0939.photos.139488p/",
    federal + " https://www.loc.gov/rr/print/res/114_habs.html",
  ]],
  ["PA-valley-forge", [
    "https://www.loc.gov/pictures/item/pa0636.photos.136207p/",
    federal + " https://www.loc.gov/rr/print/res/114_habs.html",
  ]],
  ["PA-horseshoe-curve", [
    "https://www.loc.gov/item/2007661523/",
    noKnown + ". No renewal found in Copyright Office.",
  ]],
  ["PA-allegheny-portage-railroad", [
    "https://www.loc.gov/pictures/item/pa0207/",
    federal + " http://www.loc.gov/rr/print/res/114_habs.html",
  ]],
  ["PA-drake-well-titusville", [
    "https://www.loc.gov/item/2010649522/", noKnown + ".",
  ]],
  ["AR-little-rock-central-high-students", [
    "https://www.loc.gov/item/2011631075/", noKnown,
  ]],
  ["LA-natchitoches-texas-pacific-depot", [
    "https://www.loc.gov/item/la0418/", federal,
  ]],
  ["LA-melrose-plantation", [
    "https://www.loc.gov/resource/hhh.la0376.photos.204875p", federal,
  ]],
  ["LA-st-augustine-isle-brevelle", [
    "https://www.loc.gov/resource/hhh.la0451.photos.210393p", federal,
  ]],
  ["LA-beauregard-keyes-house", [
    "https://www.loc.gov/item/2017886941/", noKnown,
  ]],
  ["LA-french-quarter-vieux-carre", [
    "https://www.loc.gov/item/2018705840/", noKnown,
  ]],
  ["LA-gallier-house", [
    "https://www.loc.gov/item/2017887045/", noKnown,
  ]],
  ["LA-cabildo", [
    "https://www.loc.gov/item/2018705292/", noKnown,
  ]],
  ["LA-presbytere", [
    "https://www.loc.gov/pictures/resource/hhh.la0008.photos.072913p", federal,
  ]],
  ["LA-old-ursuline-convent", [
    "https://www.loc.gov/resource/hhh.la0106.photos.072778p", federal,
  ]],
  ["LA-jackson-square-st-louis-cathedral", [
    "https://www.loc.gov/item/2011635158/", noKnown,
  ]],
  ["LA-madame-johns-legacy", [
    "https://www.loc.gov/resource/hhh.la0023.photos.072756p", federal,
  ]],
  ["LA-hermann-grima-house", [
    "https://www.loc.gov/item/2018705463/", noKnown,
  ]],
  ["LA-whitney-plantation", [
    "https://www.loc.gov/item/2017887333/", noKnown,
  ]],
  ["SC-fort-sumter-fort-moultrie", [
    "https://www.loc.gov/pictures/item/2018671038/", noKnown,
  ]],
  ["TN-great-smoky-mountains-cades-cove", [
    "https://www.loc.gov/resource/hhh.tn0001.photos.153634p", federal,
  ]],
  ["FL-castillo-de-san-marcos", [
    "https://www.loc.gov/item/2015649013/", noKnown,
  ]],
  ["FL-fort-jefferson-dry-tortugas", [
    "https://www.loc.gov/resource/hhh.fl0132.photos.053126p", federal,
  ]],
  ["FL-fort-matanzas", [
    "https://www.loc.gov/resource/hhh.fl0166.photos.053863p", federal,
  ]],
  ["KY-mammoth-cave-stephen-bishop", [
    "https://www.loc.gov/item/ky0272/", federal,
  ]],
  ["KY-roebling-suspension-bridge", [
    "https://www.loc.gov/item/oh0104/", federal,
  ]],
  ["NE-homestead-claim-households", [
    "https://www.loc.gov/item/2012646764/", noKnown,
  ]],
  ["NE-niobrara-town-relocations", [
    "https://www.loc.gov/item/ne0010/", federal,
  ]],
  ["MT-rankin-suffrage", [
    "https://www.loc.gov/item/2016867570/", noKnown,
  ]],
  ["MS-st-mary-basilica-natchez", [
    "https://commons.wikimedia.org/wiki/File:St._Mary%27s_Cathedral,_Natchez,_Miss._%288080223546%29.jpg",
    "No known copyright restrictions",
  ]],
  ["AK-independence-mine", [
    "https://www.loc.gov/item/ak0011/", federal,
  ]],
  ["AK-skagway-1915", [
    "https://www.loc.gov/item/2007661322/", noKnown,
  ]],
  ["CT-farmington-first-church", [
    "https://www.loc.gov/item/ct0272/", federal,
  ]],
  ["CT-hartford-mark-twain-house", [
    "https://www.loc.gov/item/ct0332/", federal,
  ]],
  ["DE-newcastle-old-arsenal", [
    "https://www.loc.gov/item/de0078/", federal,
  ]],
  ["IN-madison-shrewsbury-house", [
    "https://www.loc.gov/item/in0131/", federal,
  ]],
  ["ME-portland-head-light", [
    "https://www.loc.gov/item/me0026/", federal,
  ]],
  ["VA-yorktown-battlefield", [
    "https://www.loc.gov/pictures/item/2002713090/", noKnown + ".",
  ]],
  ["VA-manassas-national-battlefield", [
    "https://www.loc.gov/pictures/item/2012647809/", noKnown + ".",
  ]],
  ["VA-natural-bridge", [
    "https://www.loc.gov/pictures/item/2016806805/", noKnown + ".",
  ]],
  ["VA-monticello", [
    "https://www.loc.gov/item/va0059/",
    federal + " https://www.loc.gov/rr/print/res/114_habs.html",
  ]],
  ["VA-mount-vernon", [
    "https://www.loc.gov/item/va0436/",
    federal + " https://www.loc.gov/rr/print/res/114_habs.html",
  ]],
  ["OH-serpent-mound", [
    "https://www.loc.gov/pictures/item/oh2016/",
    federal + " http://www.loc.gov/rr/print/res/114_habs.html",
  ]],
  ["OH-dayton-aviation-heritage", [
    "https://www.loc.gov/item/2001696497/", "No known restrictions.",
  ]],
  ["OH-john-rankin-house", [
    "https://www.loc.gov/item/oh0042/",
    federal + " http://www.loc.gov/rr/print/res/114_habs.html",
  ]],
  ["OH-zoar-village", [
    "https://www.loc.gov/item/oh0221/",
    federal + " https://www.loc.gov/rr/print/res/114_habs.html",
  ]],
  ["OH-edison-birthplace", [
    "https://www.loc.gov/item/oh0271/",
    federal + " https://www.loc.gov/rr/print/res/114_habs.html",
  ]],
  ["OH-oberlin-abolition-ground", [
    "https://www.loc.gov/item/oh0099/",
    federal + " https://www.loc.gov/rr/print/res/114_habs.html",
  ]],
  ["PA-eastern-state-penitentiary", [
    "https://www.loc.gov/item/pa1207/",
    federal + " https://www.loc.gov/rr/print/res/114_habs.html",
  ]],
  ["CA-alcatraz-island", [
    "https://www.loc.gov/item/ca1498/",
    federal + " http://www.loc.gov/rr/print/res/114_habs.html",
  ]],
  ["OH-ohio-state-reformatory", ["https://www.loc.gov/item/2016632461/", noKnown]],
  ["AZ-two-guns", [
    "https://www.loc.gov/item/2018702645/", noKnown,
  ]],
  ["AL-fort-gaines", [
    "https://www.loc.gov/item/al0382/", federal,
  ]],
  ["WV-west-virginia-penitentiary", ["https://www.loc.gov/item/2015632114/", noKnown]],
  ["WV-trans-allegheny-lunatic-asylum", ["https://www.loc.gov/item/2015631730/", noKnown]],
  ["WI-taliesin", [
    "https://www.loc.gov/item/2011632365/", noKnown,
  ]],
  ["WI-swiss-historical-village", [
    "https://www.loc.gov/item/2016631212/", noKnown,
  ]],
  ["GA-savannah-habersham-house-olde-pink-house", [
    "https://www.loc.gov/item/2017886332/", noKnown,
  ]],
  ["MA-boston-union-oyster-house", [
    "https://www.loc.gov/pictures/item/ma0923.photos.076194p/", federal,
  ]],
  ["NY-new-york-fraunces-tavern", [
    "https://www.loc.gov/item/2016796263/", noKnown,
  ]],
  ["VA-alexandria-gadsbys-tavern", [
    "https://www.dhr.virginia.gov/historic-registers/100-0029/", federal,
  ]],
  ["AZ-tombstone-crystal-palace-saloon", [
    "https://www.loc.gov/pictures/item/2017770579/", noKnown,
  ]],
  ["KY-bardstown-old-talbott-tavern", [
    "https://www.loc.gov/item/2017756807/", noKnown,
  ]],
  ["LA-new-orleans-cafe-du-monde-french-market", [
    "https://vcs.hnoc.org/property_info.php?cpage=5&lot=18332-03", noKnown,
  ]],
  ["MA-sudbury-wayside-inn", [
    "https://www.loc.gov/item/ma0810/", federal,
  ]],
  ["NM-cimarron-st-james-hotel-lamberts", [
    "https://www.loc.gov/item/nm0028/", federal,
  ]],
  ["OR-government-camp-timberline-lodge-cascade-dining-room", [
    "https://www.loc.gov/resource/hhh.or0356.photos/?sp=97", federal,
  ]],
  ["PA-bedford-jean-bonnet-tavern", [
    "https://www.loc.gov/resource/hhh.pa4047.photos/?sp=1", federal,
  ]],
  ["NH-bretton-woods-mount-washington-hotel-1902", [
    "https://www.loc.gov/item/2016802367/", noKnown,
  ]],
  ["WA-spokane-davenport-palm-court-grill", [
    "https://loc.gov/pictures/resource/mrg.00890/", noKnown,
  ]],
]);
const centraliaSource = "https://commons.wikimedia.org/wiki/File:A421,_Centralia,_Pennsylvania,_USA,_Route_61,_abandoned_section_above_coal_mine_fire,_2016.jpg";

export function hasApprovedPhotoLicense(slug, photo) {
  if (slug === "PA-centralia") {
    return photo.license === "Free Art License 1.3" &&
      photo.licenseUrl === "https://artlibre.org/licence/lal/en/" &&
      photo.sourceUrl === centraliaSource &&
      photo.credit === "Brian W. Schaller" &&
      photo.modificationNote === "Losslessly converted to WebP by On Old Ground; no crop or resize.";
  }
  if (/^(Public domain\b|CC0\b|CC BY(?:-SA)? [1-4]\.0\b|CC BY(?:-SA)? 2\.5\b)/i.test(photo.license)) return true;
  const reviewed = reviewedLoc.get(slug);
  return !!reviewed && photo.sourceUrl === reviewed[0] && photo.license === reviewed[1];
}
