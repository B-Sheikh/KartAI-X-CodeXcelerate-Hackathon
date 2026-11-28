// Each recipe defines compatible silhouettes and palettes for an entire outfit.
const slot=(role,category,styles,colors)=>({role,category,styles,colors:colors.split(' ')});
const formula=(name,note,...slots)=>({name,note,slots});

const light='White Ivory Blue';
const dark='Black Charcoal Grey Navy';
const trousers='Navy Charcoal Black Grey Camel Beige';
const warm='Black Chocolate Brown Camel Taupe Beige Ivory';

const mShirt=slot('Dress shirt','Tops',[97,3,17,66,34],light);
const mDarkShirt=slot('Dress shirt','Tops',[97,3,17,66],'White Black Grey Charcoal');
const mTrouser=slot('Tailored trousers','Bottoms',[108,4,89,98,57],trousers);
const mDarkTrouser=slot('Tailored trousers','Bottoms',[108,4,89],dark);
const mBlazer=slot('Tailored jacket','Outerwear',[100,12,54,1],dark);
const mDressShoe=slot('Dress shoes','Shoes',[99,80,8,117,118,137,140],warm);
const mBlackShoe=slot('Dress shoes','Shoes',[80,8,99,117,140],'Black');
const mBelt=slot('Leather belt','Accessories',[101,31],'Black Brown Chocolate');
const tie=slot('Tie','Accessories',[19,125,126,127,128],'Black Navy Burgundy');
const mWeekendTop=slot('Casual top','Tops',[107,109,5,84,36,69,68,33,37,50,67,82],'Black White Ivory Blue Navy Grey Burgundy Emerald');
const mWeekendBottom=slot('Casual bottoms','Bottoms',[6,76,41,60,24,58,98,75],'Navy Blue Black Charcoal Grey Camel Beige Olive');
const sneaker=slot('Sneakers','Shoes',[15,48],'White Black Ivory');
const mWeekendLayer=slot('Casual jacket','Outerwear',[18,47,53,72,71,87],'Olive Burgundy Black Navy Charcoal Blue Green');
const partyShirt=slot('Evening shirt','Tops',[17,97,3,65,81,39],'Black Burgundy White Ivory Navy Lavender');
const partyTrousers=slot('Evening trousers','Bottoms',[108,89,4,76,58],'Black Charcoal Navy Grey');
const mChino=slot('Chinos','Bottoms',[98,57,4],'Camel Beige Navy Charcoal Grey');

const wTop=slot('Blouse','Tops',[103,51,22,34],'Ivory White Blue Beige Blush');
const wDarkTop=slot('Blouse','Tops',[103,51,22],'White Ivory Black Grey');
const wBlazer=slot('Tailored jacket','Outerwear',[105,1,54],'Navy Black Grey Charcoal');
const wTrouser=slot('Tailored trousers','Bottoms',[104,10,89,92],'Black Navy Grey Charcoal Beige Ivory');
const wDarkTrouser=slot('Tailored trousers','Bottoms',[104,10,89],dark);
const wSkirt=slot('Midi skirt','Bottoms',[13,29,111],'Black Navy Grey Charcoal Beige Chocolate');
const wShoe=slot('Pumps or flats','Shoes',[102,112,30,119,138,139],'Black Chocolate Brown Beige');
const wBlackShoe=slot('Pumps or flats','Shoes',[102,112,30,119,138,139],'Black');
const wBag=slot('Shoulder bag','Accessories',[2,14,27,94,121,122,123,124,141,142,144],'Black Burgundy Brown Chocolate Ivory Beige');
const wEvening=slot('Evening dress','Dresses',[11,62,45,61,77,21,113,115,133,134,136],'Red Black Burgundy Cobalt Purple Pink Lavender');
const wQuietDress=slot('Covered dress','Dresses',[106,62,21,136],'Black');
const wWeekTop=slot('Casual top','Tops',[5,109,22,52,38,25,70,84,33,50,82],'Ivory White Pink Burgundy Black Blue Navy Sage');
const wWeekBottom=slot('Casual bottoms','Bottoms',[42,6,29,74,23,57,111],'Blue Black Navy Beige Ivory Chocolate');
const wWeekLayer=slot('Casual layer','Outerwear',[110,56,53,86,88],'Camel Beige Ivory Burgundy Olive Chocolate Navy');

const sharedTop=slot('Clean top','Tops',[3,17,34,22,109,5],'White Ivory Blue Black Grey Navy');
const sharedShirt=slot('Button-up','Tops',[3,17,34,66],'White Ivory Blue Navy');
const sharedBottom=slot('Straight trousers','Bottoms',[4,57,89,6,41],'Grey Charcoal Black Navy Beige Blue');
const sharedFormalBottom=slot('Straight tailored trousers','Bottoms',[4,57,89,92],'Grey Charcoal Black Navy Beige');
const sharedLayer=slot('Relaxed jacket','Outerwear',[1,12,18,53,72],'Black Grey Navy Charcoal Olive');
const sharedCasual=slot('Casual top','Tops',[109,5,33,36,37,50,67,84],'White Ivory Black Grey Blue Navy');
const sharedDressShoe=slot('Loafers','Shoes',[8],'Black');
const sharedBag=slot('Bag','Accessories',[27,64],'Black Navy Brown Beige');

export const wardrobes={
  menswear:{
    formal:[
      formula('Navy office tailoring','A light dress shirt lifts dark tailoring. Leather shoes keep the outfit meeting-ready.',mShirt,mDarkTrouser,mBlazer,mDressShoe),
      formula('Quiet business formal','A dark tailored base with a crisp collar and understated tie.',mShirt,mDarkTrouser,mBlazer,tie),
      formula('Smart separates','A pressed shirt and chinos are a practical combination for a pitch or client meeting.',mShirt,mChino,mDressShoe),
      formula('Open-collar tailoring','A clean shirt, pressed trousers and a belt work in an office with a relaxed dress code.',mShirt,mTrouser,mBelt),
      formula('Shirt and tailored trousers','A crisp collar and structured trousers give you a polished base.',mShirt,mTrouser)
    ],
    party:[
      formula('Evening tailoring','A rich shirt color adds interest to otherwise restrained evening tailoring.',partyShirt,partyTrousers,mBlazer,mDressShoe),
      formula('Dinner separates','Dark trousers ground an open-collar shirt for an evening out.',partyShirt,partyTrousers,mDressShoe),
      formula('A relaxed night out','A graphic tee, dark denim or cargos, and clean sneakers.',mWeekendTop,mWeekendBottom,sneaker),
      formula('Evening base','A statement shirt and dark trousers keep the palette focused.',partyShirt,partyTrousers)
    ],
    casual:[
      formula('Weekend uniform','A clean knit or tee, straight bottoms, and low-profile sneakers.',mWeekendTop,mWeekendBottom,sneaker),
      formula('Layered off duty','Easy separates and a jacket that move together.',mWeekendTop,mWeekendBottom,mWeekendLayer),
      formula('Polo and chinos','A textured top gives straight chinos a smarter feel.',mWeekendTop,mChino,mBelt),
      formula('Everyday base','A relaxed top and straight bottoms are easy to wear together.',mWeekendTop,mWeekendBottom)
    ],
    solemn:[
      formula('Dark formal tailoring','Muted tailoring and plain black leather keep the look appropriate for a memorial.',mDarkShirt,mDarkTrouser,mBlazer,mBlackShoe),
      formula('Understated formal separates','A quiet shirt and dark tailored trousers with a black tie.',mDarkShirt,mDarkTrouser,tie),
      formula('Simple dark separates','A clean collar and dark trousers are a respectful base.',mDarkShirt,mDarkTrouser)
    ]
  },
  womenswear:{
    formal:[
      formula('Modern office tailoring','A soft blouse balances structured shoulders and tailored trousers.',wTop,wTrouser,wBlazer,wShoe),
      formula('Blazer and trousers','A structured blazer and wide-leg trousers frame a soft blouse.',wTop,wTrouser,wBlazer),
      formula('Polished separates','A fluid blouse and structured trousers read smart with a low heel or flat.',wTop,wTrouser,wShoe),
      formula('Midi and blazer','A tailored jacket and neat midi create a clean office silhouette.',wTop,wSkirt,wBlazer),
      formula('Two-piece work look','A blouse and tailored trousers form a polished base for work.',wTop,wTrouser)
    ],
    party:[
      formula('Evening dress and accessories','A single dress sets the palette, with simpler shoes and a small bag.',wEvening,wShoe,wBag),
      formula('Satin evening separates','A draped blouse with a longer skirt creates an evening silhouette.',wTop,wSkirt,wShoe),
      formula('Party separates','A soft top and skirt give the look a clear silhouette.',wWeekTop,wSkirt),
      formula('Dress and shoes','A single dress and simple footwear work as a full evening base.',wEvening,wShoe)
    ],
    casual:[
      formula('Relaxed weekend denim','A soft top and easy bottoms pair with a low flat or sneaker.',wWeekTop,wWeekBottom,wShoe),
      formula('Soft layers','Relaxed separates support a light outer layer.',wWeekTop,wWeekBottom,wWeekLayer),
      formula('Easy weekend separates','A casual top and soft bottoms with an understated bag.',wWeekTop,wWeekBottom,wBag),
      formula('Everyday base','Easy top and bottom proportions with a low-key palette.',wWeekTop,wWeekBottom)
    ],
    solemn:[
      formula('Quiet crepe and black shoes','A covered silhouette and plain dark footwear suit a memorial.',wQuietDress,wBlackShoe),
      formula('Muted tailored separates','Dark trousers and a restrained blouse with a tailored layer.',wDarkTop,wDarkTrouser,wBlazer),
      formula('Understated trousers and blouse','A modest blouse and dark trousers form a simple base.',wDarkTop,wDarkTrouser)
    ]
  },
  mixed:{
    formal:[
      formula('Relaxed tailoring','Flexible-cut separates with a clean collar and structured outer layer.',sharedShirt,sharedFormalBottom,sharedLayer,sharedDressShoe),
      formula('Smart shared separates','A button-up and straight trousers keep the outfit polished.',sharedShirt,sharedFormalBottom,sharedDressShoe),
      formula('Minimal tailoring','A shirt and straight trousers form a flexible tailored base.',sharedShirt,sharedFormalBottom)
    ],
    party:[
      formula('Minimal evening layers','A simple top and dark separates leave room for a structured jacket.',sharedTop,sharedBottom,sharedLayer,sharedDressShoe),
      formula('Gallery-night separates','A clean top and straight trousers with a practical bag.',sharedTop,sharedBottom,sharedBag),
      formula('Evening base','A clean top and straight trousers in a restrained palette.',sharedTop,sharedBottom)
    ],
    casual:[
      formula('Everyday denim and sneakers','Loose proportions, straight bottoms and clean sneakers.',sharedCasual,sharedBottom,sneaker),
      formula('Relaxed layers','A simple top, straight bottoms and a layer that sits comfortably over both.',sharedCasual,sharedBottom,sharedLayer),
      formula('Easy separates','A relaxed top and straight trousers make a flexible base.',sharedCasual,sharedBottom)
    ],
    solemn:[
      formula('Quiet dark separates','Plain dark layers and understated loafers are suitable for a memorial.',slot('Plain shirt','Tops',[3,17,34],'White Black Grey'),slot('Dark trousers','Bottoms',[4,57,89],dark),sharedDressShoe),
      formula('Understated base','A plain collar and dark trousers form a respectful starting point.',slot('Plain shirt','Tops',[3,17,34],'White Black Grey'),slot('Dark trousers','Bottoms',[4,57,89],dark))
    ]
  }
};
