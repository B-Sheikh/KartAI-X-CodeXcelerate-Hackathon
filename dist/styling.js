import {colors, colorFamilies, variantsByStyle, totalOf} from './catalog.js';
import {wardrobes} from './wardrobes.js';

const examples = {
  formal: [
    'formal business professional corporate office work meeting pitch client interview presentation conference executive',
    'graduation ceremony convocation degree commencement award school college sendoff formal photos professional polished smart',
    'pitching a product at a professional meeting with investors and a tie business launch',
    'office ke liye formal kapde meeting presentation ऑफिस मीटिंग इंटरव्यू पेशेवर'
  ],
  party: [
    'bachelorette bridal wedding reception engagement cocktail party disco dance club festive lights celebration night birthday dinner',
    'bachelorette party glamorous satin red dramatic bold after dark',
    'graduation party evening celebrate with friends glamorous colorful dress up',
    'shaadi party raat tyohar शादी पार्टी जन्मदिन उत्सव'
  ],
  casual: [
    'casual everyday weekend brunch park coffee movie airport travel picnic concert relaxed errands lunch comfortable sneakers',
    'coffee with my friends walking around town denim relaxed shopping outing road trip',
    'match a blue shirt with modern pants everyday daytime casual college',
    'roz weekend ghoomna aaram आराम कॉलेज घूमना रोज'
  ],
  solemn: [
    'funeral memorial wake remembrance condolence mourning subdued respectful black somber quiet muted grief',
    'wear quiet conservative clothing to a memorial service funeral or burial',
    'shok antim sanskar शोक अंतिम संस्कार श्रद्धांजलि'
  ]
};
const tokenize = input => input.toLowerCase().match(/[\p{L}\p{M}]+/gu) || [];
const frequency = {};
const vocabulary = new Set();
for (const [mood, phrases] of Object.entries(examples)) {
  const tokens = phrases.flatMap(tokenize);
  const words = new Map();
  for (const token of tokens) {
    words.set(token,(words.get(token) || 0) + 1);
    vocabulary.add(token);
  }
  frequency[mood] = {words, total: tokens.length};
}

export function readIntent(prompt) {
  const text = prompt.toLowerCase();
  if (/\b(funeral|memorial|burial|mourning|condolence|wake)\b/.test(text)) return 'solemn';
  if (/\b(pitch|interview|boardroom|business casual|client meeting|work presentation|office)\b/.test(text)) return 'formal';
  if (/\b(bachelorette|cocktail|wedding|birthday|party|reception)\b/.test(text)) return 'party';
  if (/\b(graduation|convocation|commencement)\b/.test(text)) return 'formal';
  if (/\b(?:college|campus|school)\s+fest\b/.test(text)) return 'casual';
  const known = tokenize(prompt).filter(word => vocabulary.has(word));
  if (!known.length) return 'casual';
  return Object.keys(examples).map(mood => {
    const {words,total} = frequency[mood];
    return [mood,known.reduce((score,word) => score + Math.log(((words.get(word) || 0) + .15) / (total + .15 * vocabulary.size)),0)];
  }).sort((a,b) => b[1] - a[1])[0][0];
}

const palettes = {
  Black:['Ivory','White','Grey','Burgundy','Red','Beige','Blue'],
  Burgundy:['Black','Ivory','Beige','Grey','White','Navy'],
  Blue:['Beige','Grey','Navy','White','Brown','Black','Ivory'],
  Grey:['Blue','Black','Ivory','White','Navy','Burgundy'],
  Ivory:['Navy','Brown','Burgundy','Green','Black','Blue'],
  Navy:['Ivory','Blue','Beige','Grey','Brown','White'],
  Beige:['Blue','White','Black','Burgundy','Green','Brown'],
  Red:['Black','Ivory','White','Grey','Navy'],
  White:['Navy','Black','Beige','Blue','Green','Red','Burgundy'],
  Green:['Ivory','Beige','Brown','White','Black'],
  Brown:['Ivory','Blue','Beige','Green','Navy','White'],
  Pink:['Burgundy','Ivory','Black','Grey','Navy'], Purple:['Ivory','Grey','Black','Navy'], Yellow:['Navy','Brown','Grey','Black'], Orange:['Navy','Ivory','Brown','Grey']
};
const neutral = new Set(['Black','Grey','Navy','White','Ivory','Beige','Brown']);
const leatherColors = new Set(['Black','Brown','Chocolate','Camel']);
const maxOptions = 12;
export const softPalette = ['White','Ivory','Beige','Taupe','Camel','Grey','Blush','Pink','Lavender','Mint','Sage','Blue'];
export const wantsSofterColors = text => /\b(?:soft(?:er)?|pastel(?:s)?|muted|light(?:er)?)\s+(?:colou?rs?|tones?|palette)\b|\bpastels\b/i.test(text);

function pairScore(first,second) {
  const a=colorFamilies[first] || first;
  const b=colorFamilies[second] || second;
  if (a === b) return neutral.has(a) ? 1.5 : .25;
  return palettes[a]?.includes(b) || palettes[b]?.includes(a) ? 2 : neutral.has(a) || neutral.has(b) ? .15 : -4;
}

function setup(input) {
  const wardrobe=input.wardrobe || 'mixed';
  const intent=wardrobes[wardrobe]?.[input.mood] || wardrobes.mixed.casual;
  const lower=input.prompt.toLowerCase();
  const words=new Set(tokenize(lower));
  const requested=new Set(Object.keys(colors).filter(color=>words.has(color.toLowerCase())));
  const forbidden=new Set(Object.keys(colors).filter(color=>new RegExp('(?:no|avoid|without|not)\\s+'+color.toLowerCase()+'\\b').test(lower)));
  for (const shade of forbidden) requested.delete(shade);
  const noSkirts=/\b(?:no|avoid|without)\s+(?:a\s+)?skirts?\b/.test(lower) || /\b(?:pants|trousers)\s+only\b/.test(lower);
  const noDresses=/\b(?:no|avoid|without)\s+(?:a\s+)?dresses?\b/.test(lower) || /\b(?:pants|trousers)\s+only\b/.test(lower);
  const wantsDress=!noDresses&&/\b(?:a|midi|mini|evening|party|cocktail)\s+dress\b/.test(lower);
  const owned=input.own ? null : ownedPiece(lower);
  if(owned?.color) requested.delete(owned.color);
  return {...input,intent,requested,forbidden,noSkirts,noDresses,wantsDress,
    own:input.own || owned?.category, anchor:input.anchor || owned?.color, ownedLabel:owned?.label};
}

export function ownedPiece(text) {
  text=text.toLowerCase();
  const garments='jeans|trousers|pants|chinos|shorts|skirt|t-shirt|shirt|tee|blouse|dress|blazer|jacket|coat|sneakers|trainers|loafers|boots|bag|scarf';
  const shades=Object.keys(colors).map(color=>color.toLowerCase()).join('|');
  const piece='(?:('+shades+')\\s+)?('+garments+')';
  const match=text.match(new RegExp('\\b(?:my|i already (?:own|have)|i own)\\s+'+piece+'\\b')) ||
    text.match(new RegExp('\\b'+piece+'\\s+(?:ke saath|ke sath|already hain?)\\b'));
  if(!match) return null;
  const [,shade,garment]=match;
  const category=/^(jeans|trousers|pants|chinos|shorts|skirt)$/.test(garment)?'Bottoms':
    /^(t-shirt|shirt|tee|blouse)$/.test(garment)?'Tops':
    garment==='dress'?'Dresses':/^(blazer|jacket|coat)$/.test(garment)?'Outerwear':
    /^(sneakers|trainers|loafers|boots)$/.test(garment)?'Shoes':'Accessories';
  return {category,color:Object.keys(colors).find(color=>color.toLowerCase()===shade),label:[shade,garment].filter(Boolean).join(' ')};
}

function rankPiece(piece,slot,context) {
  const position=slot.styles.indexOf(piece.styleId);
  const shade=slot.colors.indexOf(piece.color);
  let score=3.6-position*.24-shade*.12+(piece.color===piece.colors[0]?1.9:0);
  if (context.requested.has(piece.color)) score+=4;
  if (context.anchor) score+=pairScore(context.anchor,piece.color)*1.15;
  if (context.mood==='solemn' && ['Black','Charcoal'].includes(piece.color)) score+=slot.category==='Tops'?1:2;
  return score;
}

function optionsFor(slot,context,all=false) {
  const result=[];
  for (const id of slot.styles) {
    const options=(variantsByStyle.get(id) || []).filter(piece=>
      piece.category===slot.category && (!context.noSkirts||piece.type!=='Skirt') && (!context.noDresses||piece.category!=='Dresses') && slot.colors.includes(piece.color) && !context.forbidden.has(piece.color) &&
      (!context.palette || context.palette.includes(piece.color)) &&
      (!context.budget || piece.price<=context.budget) &&
      (!context.size || ['Accessories','Shoes'].includes(piece.category) || piece.sizes.includes(context.size)) &&
      (!context.shoeSize || piece.category!=='Shoes' || piece.sizes.includes(context.shoeSize))
    ).map(piece=>({piece,score:rankPiece(piece,slot,context)})).sort((a,b)=>b.score-a.score);
    result.push(...(all?options:options.slice(0,2)));
  }
  result.sort((a,b)=>b.score-a.score);
  return all?result:result.slice(0,maxOptions);
}

function compatibility(items,context) {
  let score=0;
  const prominent=items.filter(piece=>!['Shoes','Accessories'].includes(piece.category));
  const accents=new Set(prominent.map(piece=>colorFamilies[piece.color] || piece.color).filter(color=>!neutral.has(color)));
  if (context.anchor && !neutral.has(colorFamilies[context.anchor] || context.anchor)) accents.add(colorFamilies[context.anchor] || context.anchor);
  if (accents.size>1) score-=(accents.size-1)*5;
  const top=items.find(piece=>piece.category==='Tops');
  const bottom=items.find(piece=>piece.category==='Bottoms');
  const layer=items.find(piece=>piece.category==='Outerwear');
  const shoes=items.find(piece=>piece.category==='Shoes');
  const belt=items.find(piece=>piece.type==='Belt');
  if (bottom && top) score+=pairScore(top.color,bottom.color)*.9;
  if (layer && top) score+=pairScore(top.color,layer.color)*.6;
  if (layer && bottom) {
    if (layer.styleId===100 && bottom.styleId===108 && layer.color===bottom.color) score+=4;
    else if (layer.color===bottom.color) score+=1.3;
    else if (context.mood==='formal' && [layer.color,bottom.color].includes('Black') &&
      [layer.color,bottom.color].includes('Navy')) score-=3;
    else score+=pairScore(layer.color,bottom.color)*.8;
  }
  if (shoes && belt && leatherColors.has(shoes.color) && leatherColors.has(belt.color)) {
    score+=(shoes.color==='Black')===(belt.color==='Black')?2:-7;
  }
  return score;
}

function photoRecipes(context) {
  const recipes=context.intent.map(recipe=>({...recipe,slots:recipe.slots.filter(slot=>slot.category!==context.own && (context.own!=='Dresses' || !['Tops','Bottoms'].includes(slot.category)))}))
    .filter(recipe=>recipe.slots.length && (context.own==='Dresses'||!recipe.slots.some(slot=>slot.category==='Dresses')));
  if (context.target==='all') {
    if (!context.ownedLabel) return recipes;
    return recipes.map(recipe=>({...recipe,note:'Pair these pieces with your '+context.ownedLabel+'. The total covers the suggested pieces.'}));
  }
  const seen=new Set();
  return recipes.flatMap(recipe=>recipe.slots.filter(slot=>{
    const key=slot.role+':'+slot.styles.join(',');
    if (slot.category!==context.target || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map(slot=>({name:slot.role,note:'This '+slot.role.toLowerCase()+' option coordinates with your '+context.anchor.toLowerCase()+' piece.',slots:[slot]})));
}

function rankedLooks(recipe,context,order) {
  let partials=[{items:[],value:0,total:0}];
  const width=60;
  for (const slot of recipe.slots) {
    const next=[];
    const options=optionsFor(slot,context);
    for (const partial of partials) {
      for (const {piece,score} of options) {
        const total=partial.total+piece.price;
        if ((context.budget && total>context.budget) || partial.items.some(other=>other.styleId===piece.styleId)) continue;
        const items=[...partial.items,piece];
        const value=partial.value+score;
        next.push({items,total,value,score:value/items.length+compatibility(items,context)});
      }
    }
    partials=next.sort((a,b)=>b.score-a.score || a.total-b.total).slice(0,width);
    if (!partials.length) break;
  }
  return partials.slice(0,20).map(option=>({...option,recipe,score:option.score+recipe.slots.length*.85-order*.72+(context.wantsDress && recipe.slots.some(slot=>slot.category==='Dresses')?6:0)}));
}

export function buildLooks(input) {
  const context=setup(input);
  const recipes=context.own?photoRecipes(context):context.intent;
  const ranked=recipes.flatMap((recipe,index)=>rankedLooks(recipe,context,index));
  const usedStyles=new Map();
  const usedRec=new Map();
  const combinations=new Set();
  const selected=[];
  while (ranked.length && selected.length<context.count) {
    const score=look=>look.score-(usedRec.get(look.recipe.name) || 0)*3-
      look.items.reduce((sum,item)=>sum+(usedStyles.get(item.styleId) || 0),0)*1.2;
    ranked.sort((a,b)=>score(b)-score(a));
    const candidate=ranked.shift();
    const key=candidate.items.map(piece=>piece.styleId).sort((a,b)=>a-b).join(',');
    if (combinations.has(key)) continue;
    combinations.add(key);
    usedRec.set(candidate.recipe.name,(usedRec.get(candidate.recipe.name) || 0)+1);
    for (const item of candidate.items) usedStyles.set(item.styleId,(usedStyles.get(item.styleId) || 0)+1);
    selected.push(candidate);
  }
  return selected;
}

export function getReplacements(look, index, input, seen=[], manual=false) {
  const context=setup(input);
  const item=look.items[index];
  const slot=look.recipe.slots.find(choice=>choice.category===item.category);
  const rest=look.items.filter((_,position)=>position!==index);
  const total=totalOf(rest);
  if (!slot) return [];
  return optionsFor(slot,context,true).filter(({piece})=>
    piece.id!==item.id && (manual || piece.styleId!==item.styleId) &&
    (!context.budget || total+piece.price<=context.budget)
  ).map(({piece,score})=>({
    piece,score:score+compatibility([...rest,piece],context)-(seen.includes(piece.styleId)?20:0)
  })).sort((a,b)=>b.score-a.score).map(({piece})=>piece);
}

const prototypes = {
  Black:[[32,31,35]], Burgundy:[[126,43,62]], Blue:[[105,146,189],[187,207,234],[153,180,217]], Grey:[[119,118,123],[177,177,185]],
  Ivory:[[224,212,181],[235,224,203]], Navy:[[44,57,83]], Beige:[[192,160,125]], Red:[[191,57,69]],
  White:[[239,240,239]], Green:[[86,103,68]], Brown:[[121,82,56]], Pink:[[211,132,157]],
  Purple:[[119,86,153]], Yellow:[[220,184,69]], Orange:[[213,114,51]]
};

export function sampleGarment(image) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d',{willReadFrequently:true});
  const {width,height} = image;
  const side = Math.min(width,height);
  ctx.drawImage(image,(width-side)/2,(height-side)/2,side,side,0,0,64,64);
  const pixels = ctx.getImageData(0,0,64,64).data;
  const sums = new Map();
  for (let y = 10; y < 54; y++) {
    for (let x = 10; x < 54; x++) {
      const at = (y * 64 + x) * 4;
      const rgb = [pixels[at], pixels[at+1], pixels[at+2]];
      if (pixels[at+3] < 100) continue;
      const weight = 1 - Math.hypot(x-32,y-32)/36;
      let result = 'Grey'; let nearest = Infinity;
      for (const [name,sample] of Object.entries(prototypes)) {
        const distance = Math.min(...sample.map(reference => rgb.reduce((sum,value,index) => sum + (value-reference[index]) ** 2 * [1,1.3,1][index],0)));
        if (distance < nearest) { nearest = distance; result = name; }
      }
      sums.set(result,(sums.get(result) || 0) + weight);
    }
  }
  return [...sums].sort((a,b) => b[1]-a[1])[0]?.[0] ?? 'Grey';
}
