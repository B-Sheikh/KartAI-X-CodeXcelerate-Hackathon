const rows = [
  ['The Frame Blazer','Outerwear','Black',2490,3490,'formal party solemn','A softly structured, single-breasted blazer.'],
  ['Nightshift Shoulder Bag','Accessories','Burgundy',1290,0,'party casual formal','A compact shoulder bag with a slim strap.','Bag'],
  ['The Oxford Shirt','Tops','Blue',1190,1490,'formal casual solemn','A relaxed button-up in breathable cotton.'],
  ['The Column Trouser','Bottoms','Grey',1490,0,'formal solemn','Straight tailored trousers with a clean crease.'],
  ['Everyday Cotton Tee','Tops','Ivory',690,0,'casual','An easy crew neck in heavyweight cotton.'],
  ['Rinse Straight Jean','Bottoms','Navy',1590,1990,'casual party','Straight-leg denim with a clean silhouette.'],
  ['The Oxblood Trench','Outerwear','Burgundy',3290,0,'party casual','A long, glossy trench with an oversized cut.'],
  ['The Patent Loafer','Shoes','Black',1590,2190,'formal party solemn casual','Glossy black loafers with a low stacked heel.'],
  ['Midnight Oval Sunglasses','Accessories','Black',790,990,'casual party','Narrow oval frames with dark lenses.','Eyewear'],
  ['The Dune Trouser','Bottoms','Beige',1390,0,'formal casual party','Fluid trousers with a wide leg.'],
  ['The Redline Dress','Dresses','Red',2290,0,'party formal','A satin midi with a fluid drape.'],
  ['The Pinstripe Blazer','Outerwear','Navy',2390,0,'formal party solemn','Fine pinstripes and a relaxed tailored shoulder.'],
  ['The Longline Skirt','Bottoms','Black',1290,0,'formal party solemn','An understated midi skirt.'],
  ['The Ivory Shoulder Bag','Accessories','Ivory',1390,1690,'formal casual party','A small shoulder bag with a sculpted profile.','Bag'],
  ['The Court Sneaker','Shoes','White',1490,0,'casual','Minimal low-top sneakers with a clean white sole.'],
  ['The Signal Scarf','Accessories','Red',590,0,'party casual formal','A red and ivory printed scarf.','Scarf'],
  ['The White Poplin Shirt','Tops','White',1090,1390,'formal casual solemn','Crisp poplin with a structured collar.'],
  ['The Transit Bomber','Outerwear','Green',1990,0,'casual','A bomber with ribbed cuffs.'],
  ['The Studio Tie','Accessories','Black',590,0,'formal solemn','A narrow black tie with a matte finish.','Tie'],
  ['The Silverline Glasses','Accessories','Grey',890,0,'formal casual','Slim silver optical frames.','Eyewear'],
  ['The Nightfall Jumpsuit','Dresses','Black',2390,2990,'party formal solemn','A tailored black jumpsuit with a wide-leg cut.'],
  ['The Cloud Knit','Tops','Ivory',1290,0,'casual formal','A soft cream sweater with a relaxed cut.'],
  ['The Coast Denim Short','Bottoms','Blue',990,1290,'casual','A washed denim short with a straight fit.'],
  ['The Off-Duty Jogger','Bottoms','Green',1090,0,'casual','Easy joggers with an elastic waist.'],
  ['The Merlot Crop Top','Tops','Burgundy',790,0,'party casual','A fitted crop top.'],
  ['The Atlas Suit','Dresses','Navy',3790,0,'formal solemn','A coordinating navy jacket and trouser set.','Co-ord'],
  ['The Daybook Tote','Accessories','Brown',1290,0,'casual formal','A roomy tote with clean lines.','Bag'],
  ['Rose Hour Lip Color','Accessories','Pink',490,0,'party casual','A muted rose color with a satin finish.','Beauty'],
  ['The Fold Pleated Skirt','Bottoms','Navy',1490,0,'formal casual party','A pleated midi with a natural swing.'],
  ['The Arc Ankle Boot','Shoes','Black',2190,2590,'party casual formal solemn','A black ankle boot with a modest block heel.'],
  ['The Loop Suede Belt','Accessories','Brown',690,0,'formal casual','A softly textured brown belt.','Belt'],
  ['The Blue Hour Scarf','Accessories','Blue',590,0,'casual formal','A light sky blue scarf with a soft drape.','Scarf'],
  ["Slipstream Graphic Tee","Tops","White",1190,1490,"casual party","Oversized motorsport artwork on cotton jersey.","Graphic Tee","Pitlane"],
  ["Sunday Stripe Shirt","Tops","Blue",1590,0,"casual formal","A relaxed striped button-up shirt.","Shirt","Common Thread"],
  ["Boxline Crop Hoodie","Tops","Burgundy",1790,0,"casual","Cropped heavyweight hoodie with ribbed trim.","Hoodie","Trackline"],
  ["Rib Club Polo","Tops","Ivory",1490,1790,"casual formal","Textured knit polo with an open collar.","Polo","Court Standard"],
  ["Neon Rider Anime Tee","Tops","Black",1390,0,"casual party","Oversized tee with an original cyberpunk rider graphic.","Anime Tee","Panel Press"],
  ["West Denim Shirt","Tops","Blue",1890,0,"casual","Denim shirt with western panel stitching.","Shirt","Trackline"],
  ["Breeze Camp Shirt","Tops","Sage",1390,0,"casual formal","Linen-blend summer shirt with a loose camp collar.","Shirt","Common Thread"],
  ["Studio Waistcoat","Outerwear","Charcoal",1890,2390,"formal party","A sleeveless tailored waistcoat with a defined waist.","Waistcoat","Linework"],
  ["Switchback Cargo","Bottoms","Grey",1790,0,"casual","Relaxed utility cargos with roomy pockets.","Cargo","Trackline"],
  ["Kickturn Flare Jean","Bottoms","Blue",1990,2490,"casual party","Flared jeans with a worn-in light wash.","Jeans","Trackline"],
  ["Sprint Pleat Mini","Bottoms","Olive",1290,0,"casual party","A pleated mini skirt with a sturdy waistband.","Skirt","Court Standard"],
  ["Relay Track Pant","Bottoms","Black",1590,0,"casual","Track pants with contrast piping and a roomy leg.","Track Pants","Court Standard"],
  ["Flash Party Mini","Dresses","Pink",2290,0,"party","A fitted short dress with clean seams.","Mini Dress","Soft Exit"],
  ["Daylight Tiered Dress","Dresses","Ivory",2490,0,"casual party","A long dress with an airy tiered skirt.","Maxi Dress","Soft Exit"],
  ["Split Time Track Jacket","Outerwear","Red",2090,2690,"casual party","A retro track top with contrast details.","Track Jacket","Court Standard"],
  ["Block 04 Sneaker","Shoes","Black",2490,0,"casual party","Chunky lace-up sneakers with a low profile.","Sneaker","Pitlane"],
  ["Away Game Jersey","Tops","Cobalt",1490,1790,"casual party","A retro football jersey with stripe detailing.","Jersey","Court Standard"],
  ["Daybreak Anime Tee","Tops","White",1390,0,"casual party","Heavy cotton tee with original manga-inspired artwork.","Anime Tee","Panel Press"],
  ["Archive Stripe Blouse","Tops","White",1490,0,"formal casual","Short sleeve pinstripe blouse with a clean collar.","Blouse","Linework"],
  ["Sprint Rib Tank","Tops","Red",790,990,"casual party","A fitted athletic rib tank.","Tank","Court Standard"],
  ["Ridge Denim Jacket","Outerwear","Olive",2290,0,"casual","An oversized denim jacket in a utility wash.","Denim Jacket","Trackline"],
  ["Double Take Blazer","Outerwear","Camel",2790,0,"formal","A double-breasted blazer with wide lapels.","Blazer","Linework"],
  ["Drift Puffer Vest","Outerwear","Black",1990,2490,"casual","A quilted puffer vest with a zip front.","Vest","Trackline"],
  ["Fireline Cardigan","Outerwear","Red",1790,0,"casual party","A soft knit cardigan with a shawl collar.","Cardigan","Common Thread"],
  ["Easy Linen Trouser","Bottoms","Beige",1690,0,"formal casual","Linen-blend trousers with a relaxed straight leg.","Trousers","Common Thread"],
  ["Undercut Utility Jean","Bottoms","Black",1990,2490,"casual","Wide-leg jeans with utility pockets.","Jeans","Trackline"],
  ["High Tide Shorts","Bottoms","Orange",990,0,"casual","Quick-dry drawstring shorts.","Shorts","Court Standard"],
  ["City Bermuda","Bottoms","Taupe",1490,0,"formal casual","A sharply creased longer short.","Shorts","Linework"],
  ["Petal Sleeve Frock","Dresses","Lavender",2490,0,"party casual","A soft frock with petal sleeves.","Frock","Soft Exit"],
  ["Last Dance Dress","Dresses","Black",2890,3290,"party solemn formal","A pleated black evening dress with a clean neckline.","Midi Dress","Soft Exit"],
  ["Heatwave Cat Eye","Accessories","Red",890,0,"casual party","Angular sunglasses with a glossy cat-eye frame.","Eyewear","Pitlane"],
  ["Carry Light Mini Bag","Accessories","Blue",1190,1490,"casual party","Small lightweight nylon shoulder bag.","Bag","Trackline"],
  ["Mirage Print Shirt","Tops","Orange",1590,1890,"party casual","An oversized vacation shirt with original abstract print.","Printed Shirt","Soft Exit"],
  ["Contrast Collar Oxford","Tops","White",1490,0,"casual formal","A structured cotton Oxford shirt with contrast detailing.","Shirt","Common Thread"],
  ["Red Signal Mecha Tee","Tops","Black",1390,0,"casual party","A heavy graphic tee with original red mecha illustration.","Anime Tee","Panel Press"],
  ["Rush Zip Tee","Tops","Emerald",1290,1590,"casual","A fitted performance tee with quarter zip.","Athletic Tee","Court Standard"],
  ["Stone Henley","Tops","Grey",1090,0,"casual","A long-sleeve slate Henley with button placket.","Henley","Common Thread"],
  ["Loop Crochet Crop","Tops","Blush",1190,0,"casual party","An open-knit crochet top with a cropped fit.","Crop Top","Soft Exit"],
  ["Division Varsity","Outerwear","Black",2790,3190,"casual party","A paneled varsity jacket in black and white.","Varsity Jacket","Court Standard"],
  ["The Away Coach Jacket","Outerwear","Blue",2290,0,"casual","A relaxed coach jacket with a snap-button front.","Coach Jacket","Trackline"],
  ["Slow Fall Corduroy","Bottoms","Brown",1890,0,"casual formal","Straight trousers cut in fine corduroy.","Trousers","Common Thread"],
  ["Fieldwork Cargo Maxi","Bottoms","Charcoal",2090,0,"casual party","Full-length skirt with practical cargo pockets.","Skirt","Trackline"],
  ["Lido Linen Short","Bottoms","Ivory",1190,0,"casual","Drawstring shorts in a light linen blend.","Shorts","Common Thread"],
  ["Channel Taper Jean","Bottoms","Navy",1890,2290,"casual","Dark indigo tapered jeans with a clean wash.","Jeans","Trackline"],
  ["Blue Hour Halter","Dresses","Cobalt",2690,0,"party","A halter dress with an open back and flowing skirt.","Halter Dress","Soft Exit"],
  ["Checked Pinafore","Dresses","Ivory",2490,0,"casual party","An easy square-neck plaid midi pinafore.","Midi Dress","Linework"],
  ["The Field Jumpsuit","Dresses","Olive",2590,0,"casual","A utility jumpsuit with a relaxed leg.","Jumpsuit","Trackline"],
  ["Double Monk Leather Shoe","Shoes","Black",2890,3290,"formal party solemn","A leather dress shoe with two buckles.","Dress Shoe","Linework"],
  ["Lavender Camp Shirt","Tops","Lavender",1390,0,"casual party","An airy button-down with a soft camp collar.","Shirt","Common Thread"],
  ["Fast Friends Graphic Tee","Tops","Fuchsia",1190,1590,"casual party","A bright graphic tee with original cartoon artwork.","Graphic Tee","Panel Press"],
  ["Mesh Layer Tank","Tops","Black",1090,0,"casual party","A lightweight sheer mesh layer with a lined body.","Tank","Soft Exit"],
  ["Longline Cotton Tee","Tops","White",890,0,"casual","A plain heavyweight crew-neck tee with extra length.","Tee","Common Thread"],
  ["Long Form Wool Coat","Outerwear","Black",3990,4690,"formal solemn","A single-breasted long wool-blend coat.","Coat","Linework"],
  ["Utility Field Jacket","Outerwear","Ivory",2790,0,"casual","A light field jacket with large flap pockets.","Field Jacket","Trackline"],
  ["Quilted Evening Bomber","Outerwear","Burgundy",2490,0,"party casual","A quilted bomber with a compact silhouette.","Bomber","Trackline"],
  ["Bias Satin Shrug","Outerwear","Sage",1590,0,"party formal","A light satin shrug with an open front.","Shrug","Soft Exit"],
  ["First Shift Pleat Trouser","Bottoms","Charcoal",1690,1990,"formal solemn","Pleated trousers in soft suiting fabric.","Trousers","Linework"],
  ["Tempo Running Short","Bottoms","Red",990,0,"casual","A lightweight running short with a curved hem.","Shorts","Court Standard"],
  ["Twirl Tulle Skirt","Bottoms","Blush",1590,0,"party","A soft layered tulle skirt with light volume.","Skirt","Soft Exit"],
  ["Straight Cut Ivory Trouser","Bottoms","Ivory",1790,0,"formal casual","A straight-cut trouser in a light ivory weave.","Trousers","Linework"],
  ["Dune Square Sunglasses","Accessories","Beige",990,0,"casual party","Square sunglasses in a light sand finish.","Eyewear","Pitlane"],
  ["Sidecar Crossbody","Accessories","Purple",1490,1890,"casual party","A sculpted crossbody bag with adjustable strap.","Bag","Soft Exit"],
  ["Low Tide Strap Sandal","Shoes","Camel",1590,0,"casual party","Tan flats with simple crossing straps.","Sandal","Common Thread"],
  ["Signal Frame Glasses","Accessories","Blue",1490,0,"casual formal","Chunky rectangular optical frames with a tech-inspired silhouette.","Eyewear","Pitlane"],
  ["The Boardroom Shirt","Tops","White",1090,1590,"formal solemn","A crisp spread-collar dress shirt in woven cotton.","Shirt","Linework"],
  ["The Weekday Chino","Bottoms","Camel",1490,0,"formal casual","Straight-cut chinos with a clean waistband.","Chinos","Common Thread"],
  ["The Derby","Shoes","Brown",2290,0,"formal solemn","A leather derby with understated lacing.","Dress Shoe","Linework"],
  ["The Mercer Suit Jacket","Outerwear","Navy",2690,3190,"formal solemn party","A single-breasted suit jacket with a clean shoulder.","Blazer","Linework"],
  ["The Meridian Leather Belt","Accessories","Black",690,0,"formal casual solemn","A narrow leather belt with a brushed metal buckle.","Belt","Linework"],
  ["The Avenue Pump","Shoes","Black",1790,2190,"formal party solemn","A structured low pump with a stable heel.","Pump","Soft Exit"],
  ["The Cowl Satin Blouse","Tops","Ivory",1590,0,"formal party","A softly draped long-sleeve blouse.","Blouse","Soft Exit"],
  ["The Wide Leg Tailored Pant","Bottoms","Black",1590,1990,"formal party solemn","High-rise tailored trousers with a fluid wide leg.","Trousers","Linework"],
  ["The Collarless Blazer","Outerwear","Navy",2490,0,"formal party solemn","A collarless single-button blazer.","Blazer","Linework"],
  ["The Quiet Crepe Dress","Dresses","Black",2390,0,"formal solemn","A sleeved calf-length dress in matte crepe.","Midi Dress","Linework"],
  ["The Piqué Polo","Tops","Blue",1190,1490,"casual formal","A textured short-sleeve polo in cotton piqué.","Polo","Court Standard"],
  ["The Mercer Trouser","Bottoms","Navy",1590,0,"formal solemn party","Straight dress trousers with a defined crease.","Trousers","Linework"],
  ["The Studio Crew","Tops","Black",790,0,"casual","A plain heavyweight tee with a clean neckline.","Tee","Common Thread"],
  ["The Longline Trench","Outerwear","Camel",2890,3490,"casual formal","A softly fitted trench with an easy long hem.","Coat","Linework"],
  ["The Satin Column Skirt","Bottoms","Beige",1790,0,"party formal","A full-length bias-cut satin skirt.","Skirt","Soft Exit"],
  ["The Softstep Flat","Shoes","Chocolate",1490,0,"formal casual party","A simple leather ballet flat with a low profile.","Flat","Soft Exit"],
  ["Verde Wrap Midi","Dresses","Emerald",2490,0,"party casual","A wrap-front midi with a defined waist and a softly draped skirt.","Wrap Dress","Soft Exit"],
  ["Squareline A-Line","Dresses","Navy",2790,0,"formal party","A square neckline and a structured A-line silhouette.","Midi Dress","Soft Exit"],
  ["Velvet Nocturne","Dresses","Burgundy",3290,0,"party","A long velvet dress with a softly reflective finish.","Maxi Dress","Soft Exit"],
  ["Ivory Garden Dress","Dresses","Ivory",2890,0,"party casual","An embroidered tea dress with a relaxed skirt.","Midi Dress","Soft Exit"],
  ["Cap Toe Oxford","Shoes","Black",2490,0,"formal solemn","A closed-lace formal shoe with a stitched cap toe.","Dress Shoe","Linework"],
  ["Cognac Brogue","Shoes","Camel",2590,0,"formal party","A leather dress shoe with perforated brogue detailing.","Dress Shoe","Linework"],
  ["Aster Slingback","Shoes","Black",1990,0,"formal party","A pointed slingback with a low, stable heel.","Pump","Linework"],
  ["Ruby Mary Jane","Shoes","Red",1890,0,"party casual","A polished flat with a low heel and a single strap.","Flat","Linework"],
  ["The Ledger Work Tote","Accessories","Taupe",1890,0,"formal casual","A structured tote with tall handles and room for daily essentials.","Bag","Common Thread"],
  ["Crescent Shoulder Bag","Accessories","Black",1590,0,"party formal","A compact crescent-shaped bag with a short shoulder strap.","Bag","Common Thread"],
  ["Chamber Quilted Clutch","Accessories","Ivory",1450,0,"party","A quilted occasion clutch with a clean fold-over flap.","Bag","Common Thread"],
  ["Fern Zip Crossbody","Accessories","Green",1490,0,"casual","A compact zip-top bag with a crossbody strap.","Bag","Common Thread"],
  ["Regent Stripe Tie","Accessories","Blue",790,0,"formal","A fine stripe tie for a crisp shirt and tailored jacket.","Tie","Common Thread"],
  ["Dotline Silk Tie","Accessories","Burgundy",790,0,"formal party","A dotted tie in deep wine.","Tie","Common Thread"],
  ["Black Evening Bowtie","Accessories","Black",590,0,"formal party","A pre-shaped bowtie for evening tailoring.","Tie","Common Thread"],
  ["Olive Woven Tie","Accessories","Olive",690,0,"formal","An understated woven tie with a matte finish.","Tie","Common Thread"],
  ["Roundhouse Optical","Accessories","Brown",1090,0,"formal casual","Round tortoiseshell frames with a soft profile.","Eyewear","Common Thread"],
  ["Archive Browline","Accessories","Black",1190,0,"formal casual","Optical frames with a defined upper rim.","Eyewear","Common Thread"],
  ["Silver Aviator","Accessories","Silver",1290,0,"casual party","Metal aviator frames with a slim double bridge.","Eyewear","Common Thread"],
  ["Redshift Sunglasses","Accessories","Red",990,0,"casual party","Narrow rectangular frames in a glossy finish.","Eyewear","Common Thread"],
  ["Tide Pleat Maxi","Dresses","Blue",2890,0,"party","A softly pleated maxi with a fluid skirt.","Maxi Dress","Soft Exit"],
  ["Blush Day Wrap","Dresses","Pink",2390,0,"casual party","An easy wrap dress with sleeves and a defined waist.","Wrap Dress","Soft Exit"],
  ["Olive Belted Midi","Dresses","Olive",2590,0,"casual formal","A belted midi with clean lines and a relaxed fit.","Midi Dress","Soft Exit"],
  ["The High Column Dress","Dresses","Black",2790,0,"formal party solemn","A high-neck column dress with a straight skirt.","Midi Dress","Soft Exit"],
  ["Chocolate Monk Shoe","Shoes","Chocolate",2690,0,"formal party","A closed leather dress shoe with buckle fastening.","Dress Shoe","Linework"],
  ["Forma Ballet Flat","Shoes","Black",1690,0,"formal casual","A low-profile ballet flat with a rounded toe.","Flat","Linework"],
  ["Suede Court Pump","Shoes","Chocolate",2190,0,"formal party","A soft suede pump with a structured heel.","Pump","Linework"],
  ["Patent Derby","Shoes","Black",2790,0,"formal party solemn","Glossy open-lace dress shoes with a simple profile.","Dress Shoe","Linework"],
  ["Caramel Bucket Bag","Accessories","Camel",1690,0,"casual party","A compact bucket bag with a drawstring top.","Bag","Common Thread"],
  ["Silver Night Clutch","Accessories","Silver",1590,0,"party","A small metallic clutch for evening outfits.","Bag","Common Thread"],
  ["The Document Case","Accessories","Black",2490,0,"formal","A structured briefcase with a clean top handle.","Bag","Common Thread"],
  ["Woven Atelier Bag","Accessories","Chocolate",1790,0,"casual party","A shoulder bag with a woven finish and soft shape.","Bag","Common Thread"]
];

export const colors = {
  Black:'#202023', Charcoal:'#3b3a40', Grey:'#777780', Silver:'#a8abb5',
  Ivory:'#e6ddc4', White:'#f2f1ed', Beige:'#c3a789', Taupe:'#a39183',
  Camel:'#b38b55', Brown:'#795543', Chocolate:'#4e362f', Burgundy:'#762b3d',
  Red:'#ad3542', Coral:'#e56759', Orange:'#d76333', Yellow:'#e5bc42',
  Mustard:'#ad871e', Lime:'#b6cb46', Sage:'#9bab8b', Olive:'#6f7452',
  Green:'#476b4a', Emerald:'#167956', Teal:'#238781', Mint:'#a6d5bc',
  Blue:'#739ac3', Cobalt:'#304db2', Navy:'#253047', Lavender:'#afa0ca',
  Purple:'#714c94', Pink:'#c46d83', Blush:'#e9b3b7', Fuchsia:'#ba3d82'
};
export const colorFamilies = {
  Black:'Black', Charcoal:'Grey', Grey:'Grey', Silver:'Grey', Ivory:'Ivory', White:'White',
  Beige:'Beige', Taupe:'Beige', Camel:'Brown', Brown:'Brown', Chocolate:'Brown', Burgundy:'Burgundy',
  Red:'Red', Coral:'Red', Orange:'Orange', Yellow:'Yellow', Mustard:'Yellow', Lime:'Green',
  Sage:'Green', Olive:'Green', Green:'Green', Emerald:'Green', Teal:'Green', Mint:'Green',
  Blue:'Blue', Cobalt:'Blue', Navy:'Navy', Lavender:'Purple', Purple:'Purple', Pink:'Pink',
  Blush:'Pink', Fuchsia:'Pink'
};

const varied = {
  basic:Object.keys(colors),
  tailoring:['Black','Charcoal','Grey','Ivory','White','Beige','Taupe','Camel','Brown','Burgundy','Sage','Olive','Navy','Blue','Cobalt','Lavender','Pink'],
  denim:['Black','Charcoal','Grey','Ivory','White','Beige','Brown','Burgundy','Olive','Blue','Cobalt','Navy','Lavender','Pink'],
  party:['Black','Charcoal','Silver','Ivory','White','Burgundy','Red','Coral','Orange','Yellow','Emerald','Teal','Cobalt','Navy','Lavender','Purple','Pink','Blush','Fuchsia'],
  accents:['Black','Grey','Ivory','White','Beige','Camel','Brown','Burgundy','Red','Orange','Olive','Green','Blue','Navy','Pink']
};
const fullPalette = new Set([3,5,17,22,25,34,35,36,38,39,49,51,52,66,68,81,84,97,103,107,109]);
const brands = ['Linework','Common Thread','Trackline','Court Standard','Soft Exit','Pitlane'];
const types = {1:'Blazer',3:'Shirt',4:'Trousers',5:'Tee',6:'Jeans',7:'Coat',8:'Loafer',10:'Trousers',11:'Midi Dress',12:'Blazer',13:'Skirt',15:'Sneaker',17:'Shirt',18:'Bomber',21:'Jumpsuit',22:'Knitwear',23:'Shorts',24:'Joggers',25:'Crop Top',29:'Skirt',30:'Boot'};
const clothes = ['XS','S','M','L','XL','XXL'];
const footwear = ['UK 5','UK 6','UK 7','UK 8','UK 9','UK 10'];
const limitedVariants = new Set([8,9,15,16,20,26,28,30,31,32,37,48,50,63,65,67,71,78,80,82,93,95,96,101,106,127,129,130,131,132]);
const topCodes = [32,36,51,37,44,48,55,0,1,2,6,10,14,19,22,26,29];
const originalId = index => index + 1;
const imageStem = style => 'p' + String(style).padStart(2,'0');
const imageFor = (style,base,color) => '/assets/' + imageStem(style) + (base === color ? '' : '-' + color.toLowerCase()) + '.webp';

export const products = rows.map(([name, category, color, price, regular, edits, description, type, label], index) => {
  const id = originalId(index);
  const style = type ?? types[id] ?? category;
  const range = limitedVariants.has(id) ? [] :
    fullPalette.has(id) ? varied.basic :
    category === 'Dresses' ? varied.party :
    category === 'Accessories' || category === 'Shoes' ? varied.accents :
    ['Jeans','Denim Jacket','Shorts'].includes(style) ? varied.denim :
    category === 'Tops' ? varied.basic : varied.tailoring;
  return {
    id:id<=96?id:1000000+id, styleId:id, name, category, color, price, regular, edits:edits.split(' '), description,
    type:style, brand:label ?? brands[index % brands.length], trend:topCodes.includes(index)?50-topCodes.indexOf(index):index%10,
    sizes:category==='Accessories'?['One size']:category==='Shoes'?footwear:
      clothes.filter(size=>!(size==='XS'&&index%5===4)&&!(size==='XXL'&&index%3===1)),
    image:imageFor(id,color,color), colors:[color,...range.filter(value=>value!==color)]
  };
});
export const variantsByStyle = new Map(products.map(product => [product.styleId,product.colors.map((color,index)=>index === 0 ? product : {
  ...product, id:product.styleId * 100 + Object.keys(colors).indexOf(color) + 1, color, image:imageFor(product.styleId,product.color,color)
})]));
export const variants = [...variantsByStyle.values()].flat();
export const byStyle = new Map(products.map(product => [product.styleId,product]));
export const byId = new Map(variants.map(product => [product.id,product]));
export const rupees = price => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(price);
export const totalOf = items => items.reduce((total,item)=>total+item.price,0);
