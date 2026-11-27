# Afterform

[Live demo](https://afterform-style.reedyraven2.chatgpt.site/) · [Original Will It Fit? concept](docs/will-it-fit-concept.md)

Afterform is a mobile-friendly fashion storefront and outfit stylist. The 112-style, 1,858-colorway demo collection includes clothing, shoes, bags, eyewear, scarves, and accessories.

## Run locally

From this directory, run `python -m http.server 4176 --directory dist`, then open `http://127.0.0.1:4176`. No build, API key, or external service is required. Publish the contents of `dist` to a static web host.

## Demo

1. Open **AI Stylist** and enter “Four looks for a product pitch under ₹6,000.”
2. Select Male (Menswear) and clothing size M, build the looks, and use the swap button beside the shirt. Try manual replacement, removal, undo, and add-to-bag.
3. In **Style a piece**, choose **Try with a blue shirt**, or upload a centered garment photo. Choose the garment type and matching category, and confirm the estimated color.
4. Scroll through the campaign reveal. In the store, filter for Shirts or Anime Tee, select a color, and add that exact variant to your bag.

## How it works

A local intent classifier recognizes common style briefs. The recommendation engine ranks curated menswear, womenswear, or unisex outfit formulas against the occasion, palette, clothing and shoe sizes, and budget. Replacements stay inside the slot’s approved garment choices. Each result explains the outfit formula and uses purchasable demo catalog items. Image color is estimated on-device by sampling foreground pixels near the center of the photo and comparing them to color prototypes. The shopper can correct the color and garment type. The system selects catalog products and can suggest fewer looks when filters limit the available combinations.

Inventory, product photography, prices, and checkout are illustrative. The cart is stored in the current browser. Uploaded garment photos are processed in the browser and are not sent to a server.

Campaign and product imagery was generated with built-in ImageGen using fashion campaign, editorial triptych, and studio contact-sheet prompts. Colorway previews preserve the studio photo composition and are digitally recolored. The storefront uses fictional labels and original graphic artwork. Optimized WebP assets are in `dist/assets`. Fonts are distributed under their accompanying OFL files.
