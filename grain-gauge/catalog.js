export const departments = [
  ['timber','Timber & boards','Solid wood, sheet goods and dowels'],
  ['parts','Furniture parts','Legs, brackets, hinges and glides'],
  ['finish','Paint & finishes','Paint, stains, oils and waxes'],
  ['brushes','Brushes & prep','Applicators, abrasives and cloths'],
  ['fasteners','Fasteners','Screws, bolts, nuts and washers'],
  ['tools','Hand & power tools','Drivers, drill bits, clamps and more']
];

// Each row describes a product family. Options are separate, purchasable SKUs.
const families = {
  timber: [
    ['White oak board',420,['600 × 95 × 19 mm','900 × 140 × 19 mm','1200 × 190 × 25 mm']],
    ['American walnut board',690,['600 × 95 × 19 mm','900 × 140 × 19 mm','1200 × 190 × 25 mm']],
    ['European ash board',370,['600 × 95 × 19 mm','900 × 140 × 19 mm','1200 × 190 × 25 mm']],
    ['Kiln-dried pine plank',220,['600 × 95 × 18 mm','900 × 145 × 18 mm','1200 × 195 × 22 mm']],
    ['Teak board',790,['600 × 90 × 18 mm','900 × 140 × 22 mm','1200 × 185 × 25 mm']],
    ['Birch plywood panel',480,['600 × 300 × 6 mm','600 × 300 × 12 mm','600 × 300 × 18 mm']],
    ['Round beech dowel',120,['8 × 600 mm','12 × 600 mm','20 × 600 mm']]
  ],
  parts: [
    ['Tapered oak rear leg',350,['450 mm · CH-100','400 mm · CH-100']],
    ['Turned walnut rear leg',420,['420 mm · CH-200','450 mm · CH-200']],
    ['Square ash furniture leg',285,['150 mm','250 mm','400 mm']],
    ['Angled leg mounting plate',115,['M6','M8','M10']],
    ['Brass butt hinge',135,['38 mm · Pair','50 mm · Pair','75 mm · Pair']],
    ['Steel corner brace',95,['25 mm · 4 pack','40 mm · 4 pack','60 mm · 4 pack']],
    ['Felt furniture glides',115,['20 mm · 8 pack','30 mm · 8 pack','40 mm · 8 pack']],
    ['Wood drawer pull',180,['96 mm · Oak','128 mm · Walnut','160 mm · Ash']]
  ],
  finish: [
    ['Satin furniture paint',390,['Forest · 250 mL','Chalk · 250 mL','Charcoal · 250 mL','Clay · 250 mL','Sage · 250 mL','Ochre · 250 mL','Dark walnut (#4A3028) · 250 mL','Chestnut brown (#744B37) · 250 mL','Light oak brown (#B58B62) · 250 mL','Espresso brown (#382822) · 500 mL','Warm gray (#847F75) · 250 mL','Honey brown (#A56B3F) · 250 mL']],
    ['Water-based wood stain',310,['Natural oak · 250 mL','Dark walnut · 250 mL','Smoked ash · 250 mL','Golden teak · 250 mL']],
    ['Hardwax oil',530,['Clear matte · 250 mL','Clear satin · 250 mL','Natural · 500 mL']],
    ['Wood primer',270,['White · 250 mL','White · 500 mL','Gray · 500 mL']],
    ['Paste finishing wax',290,['Clear · 100 g','Amber · 100 g']]
  ],
  brushes: [
    ['Angled sash brush',160,['25 mm','38 mm','50 mm','12 mm','19 mm','63 mm']],
    ['Flat finishing brush',145,['25 mm','50 mm','75 mm','12 mm','38 mm','100 mm']],
    ['Fine detail paint brush',115,['3 mm','6 mm','9 mm','12 mm']],
    ['Foam applicator set',115,['25 mm · 3 pack','50 mm · 3 pack','Mixed · 5 pack']],
    ['Sanding sheets',95,['80 grit · 5 pack','120 grit · 5 pack','180 grit · 5 pack','240 grit · 5 pack']],
    ['Lint-free finishing cloth',110,['2 pack','4 pack']],
    ['Microfiber roller',155,['100 mm sleeve','100 mm kit']]
  ],
  fasteners: [
    ['Countersunk wood screw',95,['3.5 × 25 mm · 20 pack','4 × 30 mm · 20 pack','4 × 40 mm · 20 pack','5 × 60 mm · 20 pack']],
    ['Brass slotted wood screw',140,['3 × 16 mm · 15 pack','4 × 25 mm · 15 pack','5 × 35 mm · 15 pack']],
    ['Socket head bolt',130,['M6 × 25 mm · 10 pack','M8 × 35 mm · 10 pack','M10 × 50 mm · 10 pack']],
    ['Flat steel washer',65,['M6 · 20 pack','M8 · 20 pack','M10 · 20 pack']],
    ['Hex lock nut',80,['M6 · 12 pack','M8 · 12 pack','M10 · 12 pack']],
    ['Threaded insert for wood',120,['M6 · 8 pack','M8 · 8 pack','M10 · 8 pack']],
    ['Hanger bolt',100,['M6 × 50 mm · 6 pack','M8 × 60 mm · 6 pack','M10 × 75 mm · 6 pack']]
  ],
  tools: [
    ['Phillips screwdriver',175,['PH1 × 80 mm','PH2 × 100 mm','PH3 × 150 mm']],
    ['Torx screwdriver',195,['T15 × 80 mm','T20 × 100 mm','T25 × 100 mm']],
    ['Brad-point drill bit',110,['3 mm','4 mm','6 mm','8 mm','10 mm']],
    ['Quick grip clamp',450,['150 mm','300 mm','450 mm']],
    ['Bench hand plane',890,['No. 4 smoothing','Low-angle block']],
    ['Cordless drill driver',3590,['12 V kit','18 V kit']],
    ['Combination square',390,['150 mm','300 mm']],
    ['Wood chisel',240,['6 mm','12 mm','18 mm','25 mm']]
  ]
};

const photos = {
  'TAPERED-OAK-REAR-LEG':'./merchant/oak-leg.webp',
  'TURNED-WALNUT-REAR-LEG':'./merchant/walnut-leg.webp',
  'PHILLIPS-SCREWDRIVER':'./merchant/phillips-driver.webp',
  'TORX-SCREWDRIVER':'./merchant/torx-driver.webp'
};
const slug = name => name.toUpperCase().replace(/[^A-Z0-9]+/g,'-').replace(/-$/,'');
const workshopMatch = {
  'TAPERED-OAK-REAR-LEG-01':{model:'CH-100',length:450,type:'rear leg',related:['COUNTERSUNK-WOOD-SCREW-02','PHILLIPS-SCREWDRIVER-02']},
  'TAPERED-OAK-REAR-LEG-02':{model:'CH-100',length:400,type:'rear leg'},
  'TURNED-WALNUT-REAR-LEG-01':{model:'CH-200',length:420,type:'rear leg'},
  'TURNED-WALNUT-REAR-LEG-02':{model:'CH-200',length:450,type:'rear leg'}
};

const byDepartment = departments.map(([department,label,description]) => families[department].flatMap(([name,base,options],family) => options.map((variant,index) => {
  const familySku = slug(name);
  const sku = familySku+'-'+String(index+1).padStart(2,'0');
  return {sku,name,variant,department,label,description,
    price:base+Math.round(base*.18*index/5)*5,
    inStock:(family+2*index)%13!==10,
    photo:photos[familySku]||'./grain-gauge/'+department+'.webp',match:workshopMatch[sku]};
})));

export const inventory = [];
for(let index=0;index<Math.max(...byDepartment.map(rows=>rows.length));index++) {
  for(const rows of byDepartment) if(rows[index]) inventory.push(rows[index]);
}
export const bySku = new Map(inventory.map(item=>[item.sku,item]));
