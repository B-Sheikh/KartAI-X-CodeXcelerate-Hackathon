# Afterform

[Live demo](https://afterform-style.reedyraven2.chatgpt.site/) · [Original Will It Fit? concept](docs/will-it-fit-concept.md)

Afterform is a mobile-friendly fashion storefront and outfit stylist. The 112-style, 1,858-colorway demo collection includes clothing, shoes, bags, eyewear, scarves, and accessories.

## Run locally

Use Node.js 24 or newer. From this directory, run `npm ci`, copy `.env.example` to `.env`, and run `npm start`. Open `http://localhost:4176`. Store browsing and the original look builder work without credentials. See [hosted stylist setup](docs/hosted-stylist.md) for public hosting, phone photo transfer, personal chat, accounts, and WhatsApp.

## Demo

1. Open **AI Stylist** and enter “Four looks for a product pitch under ₹6,000.”
2. Select Male (Menswear) and clothing size M, build the looks, and use the swap button beside the shirt. Try manual replacement, removal, undo, and add-to-bag.
3. In **Style a piece**, choose **Try with a blue shirt**, or upload a centered garment photo. Choose the garment type and matching category, and confirm the estimated color.
4. Scroll through the campaign reveal. In the store, filter for Shirts or Anime Tee, select a color, and add that exact variant to your bag.

## How it works

A local intent classifier recognizes common style briefs. The recommendation engine ranks curated menswear, womenswear, or unisex outfit formulas against the occasion, palette, clothing and shoe sizes, and budget. Replacements stay inside the slot’s approved garment choices. Each result explains the outfit formula and uses purchasable demo catalog items. Image color is estimated on-device by sampling foreground pixels near the center of the photo and comparing them to color prototypes. The shopper can correct the color and garment type. The system selects catalog products and can suggest fewer looks when filters limit the available combinations.

Inventory, product photography, prices, and checkout are illustrative. The cart is stored in the current browser. Color estimation runs in the browser. When a shopper chooses QR transfer, the server temporarily holds a resized photo in memory until the laptop retrieves it or the transfer expires.

Campaign and product imagery was generated with built-in ImageGen using fashion campaign, editorial triptych, and studio contact-sheet prompts. Colorway previews preserve the studio photo composition and are digitally recolored. The storefront uses fictional labels and original graphic artwork. Optimized WebP assets are in `dist/assets`. Fonts are distributed under their accompanying OFL files.
