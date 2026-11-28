import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
import {byId, byStyle, colors, products, variants, variantsByStyle} from '../dist/catalog.js';
import {buildLooks, getReplacements, readIntent} from '../dist/styling.js';
import {wardrobes} from '../dist/wardrobes.js';

assert.equal(byId.size,variants.length);
for (const style of products) {
  const colorways=variantsByStyle.get(style.styleId);
  assert.equal(colorways.length,new Set(style.colors).size);
  assert.ok(colorways.every(piece=>piece.styleId===style.styleId && colors[piece.color]));
}
for (const item of variants) await access(new URL('../dist'+item.image,import.meta.url));
for (const moods of Object.values(wardrobes)) {
  for (const recipes of Object.values(moods)) {
    for (const recipe of recipes) {
      for (const slot of recipe.slots) {
        assert.ok(slot.colors.every(color=>colors[color]));
        assert.ok(slot.styles.every(id=>byStyle.get(id)?.category===slot.category),slot.role);
      }
    }
  }
}

const briefs={
  formal:'Four looks for a professional product pitch under 6000',
  party:'An evening cocktail party',
  solemn:'A quiet funeral and memorial service',
  casual:'A relaxed Saturday coffee and a walk'
};
const base={count:4,budget:6000,size:'M',shoeSize:'UK 8',target:'all'};
for (const wardrobe of Object.keys(wardrobes)) {
  for (const [mood,prompt] of Object.entries(briefs)) {
    assert.equal(readIntent(prompt),mood);
    const context={...base,wardrobe,mood,prompt};
    const looks=buildLooks(context);
    assert.equal(looks.length,4,wardrobe+' '+mood);
    for (const look of looks) {
      assert.ok(look.total<=context.budget);
      assert.ok(wardrobes[wardrobe][mood].includes(look.recipe));
      assert.equal(new Set(look.items.map(item=>item.styleId)).size,look.items.length);
      assert.ok(look.items.every((item,index)=>look.recipe.slots[index].styles.includes(item.styleId)));
      assert.ok(look.items.every(item=>item.category==='Accessories' || item.sizes.includes(item.category==='Shoes'?'UK 8':'M')));
    }
    if (mood==='formal') {
      assert.ok(looks.every(look=>look.items.every(item=>!['Jeans','Shorts','Sneaker','Anime Tee'].includes(item.type))));
      const swaps=getReplacements(looks[0],0,context);
      assert.ok(swaps.length && swaps.every(item=>looks[0].recipe.slots[0].styles.includes(item.styleId)));
    }
    if (wardrobe==='menswear') assert.ok(looks.every(look=>look.items.every(item=>item.category!=='Dresses' && item.type!=='Skirt')));
    if (mood==='solemn') assert.ok(looks.every(look=>look.items.every(item=>['Black','Navy','Grey','Charcoal','White','Ivory'].includes(item.color))));
    console.log(wardrobe+' '+mood+' · '+looks[0].items.map(item=>item.name+' ('+item.color+')').join(' / '));
  }
}
const photo=buildLooks({...base,wardrobe:'menswear',mood:'formal',prompt:'Match a blue shirt',anchor:'Blue',own:'Tops',target:'Bottoms'});
assert.ok(photo.length && photo.every(look=>look.items.length===1 && look.items[0].category==='Bottoms'));
const dress=buildLooks({...base,wardrobe:'womenswear',mood:'party',prompt:'Style my dress',anchor:'Burgundy',own:'Dresses'});
assert.ok(dress.length && dress.every(look=>look.items.every(item=>!['Tops','Bottoms','Dresses'].includes(item.category))));
const avoid=buildLooks({...base,wardrobe:'menswear',mood:'formal',prompt:'Pitch meeting, no black'});
assert.ok(avoid.length && avoid.every(look=>look.items.every(item=>item.color!=='Black')));
console.log(products.length+' styles, '+variants.length+' colorways, and complete wardrobe checks.');
const collegeFest='Kal college fest hai. Black jeans ke saath kya pehnu? Budget ₹2,000';
const collegeLooks=buildLooks({...base,wardrobe:'mixed',mood:readIntent(collegeFest),prompt:collegeFest,size:'S',shoeSize:'UK 10',count:3,budget:2000});
assert.equal(collegeLooks.length,3);
assert.ok(collegeLooks.every(look=>look.total<=2000&&look.items.every(item=>item.category!=='Bottoms')&&look.recipe.note.includes('your black jeans')));
