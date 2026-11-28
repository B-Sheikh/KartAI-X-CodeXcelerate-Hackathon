<p align="center"><img src="dist/assets/mark.svg" width="58" alt="Afterform mark"></p>

<h1 align="center">AFTERFORM</h1>

<p align="center">A fashion storefront and an embeddable catalog assistant for online stores.</p>

<p align="center"><a href="https://afterform-style.reedyraven2.chatgpt.site/">Storefront preview</a> · <a href="#run-locally">Run locally</a> · <a href="docs/hosted-stylist.md">Hosting and integrations</a></p>

![Afterform’s burgundy campaign homepage with the storefront navigation and Styling Room entry point](docs/media/storefront.webp)

Afterform is Team Passive Money’s prototype for the **KartAI × CodeXcelerate** hackathon. It brings outfit discovery and shopping into the same flow. Shoppers can build a look from **144 styles and 2,307 colorways**, swap a single piece, choose sizes, and add the outfit to a demo bag.

## Two parts of Afterform

| Part | What it does | Try it |
| --- | --- | --- |
| Clothing storefront | Builds outfits around an occasion or a piece a shopper already owns. | [Hosted preview](https://afterform-style.reedyraven2.chatgpt.site/) |
| Merchant portal | Lets stores upload a catalog and add a branded assistant for product discovery, compatibility, and replacements. | [Merchant overview](http://localhost:4176/merchant.html) · [Use Cases](http://localhost:4176/merchant-use-cases.html) · [Merchant write-up](docs/merchant-portal.md) |

## Try the clothing storefront

1. **Build an outfit.** Open the Styling Room, choose a wardrobe, and enter “Four looks for a product pitch under ₹6,000.” Select size M and compare the looks.
2. **Revise one piece.** Regenerate or replace the shirt manually. With hosted AI configured, sign in and open **Don’t like your look?** to request a change in chat.
3. **Style something you own.** Choose **Style a piece** and try the sample blue shirt, upload a photo, or use the laptop’s **Use my phone** QR flow. Confirm the detected color and choose what you want to match.
4. **Shop the result.** Select sizes, add the look to your bag, and complete the simulated checkout.

![The Styling Room displaying four pitch-meeting looks, a coordinated navy outfit, and the in-panel revision form](docs/media/styling-room.webp)

## How it works

The browser ranks curated outfit formulas using the occasion, wardrobe, color palette, sizes, and budget. Garment photos are sampled for color in the browser, and shoppers can correct the result. Manual swaps and AI-requested single-piece swaps use the same catalog constraints.

The optional hosted stylist supports account-based conversations and revisions inside the outfit panel. It interprets the shopping brief, while Afterform uses its own catalog to resolve recommendations. A configured WhatsApp integration can carry the conversation into WhatsApp and return a link for reviewing an outfit on the storefront.

```mermaid
flowchart LR
    Browser["Browser storefront and Styling Room"]
    Catalog["Catalog and outfit rules"]
    Bag["Browser-local demo bag"]
    Node["Node.js server"]
    Data[("SQLite or PostgreSQL")]
    Model["Hugging Face Inference"]
    Phone["Standalone phone upload"]
    WhatsApp["WhatsApp Business Cloud API"]

    Browser --> Catalog
    Catalog --> Bag
    Browser -->|"Accounts, chat, revisions, QR"| Node
    Node -->|"Profiles, sessions, recent chat"| Data
    Node -->|"Optional language model"| Model
    Node -->|"Uses catalog for hosted recommendations"| Catalog
    Phone -->|"One-time photo upload"| Node
    WhatsApp <-->|"Signed webhooks and replies"| Node
```

### Phone-to-laptop photo transfer

On a laptop, Afterform creates a one-time QR link. The phone opens a standalone camera or file picker and sends a resized, re-encoded photo. The server keeps the photo in memory until the laptop retrieves it or the five-minute session expires.

<p><img src="docs/media/phone-transfer.webp" width="280" alt="Mobile Afterform upload page with a blue shirt preview and a Send to my laptop button"></p>

```mermaid
sequenceDiagram
    participant Laptop
    participant Server as Afterform server
    participant Phone
    Laptop->>Server: Create a transfer
    Server-->>Laptop: QR link and private retrieval key
    Note over Laptop,Phone: Shopper scans the QR link
    Phone->>Server: Upload the re-encoded photo
    Laptop->>Server: Retrieve the photo
    Server-->>Laptop: Return photo and end the transfer
    Note over Laptop: Estimate garment color in the browser
```

## Run locally

Requires **Node.js 24+**.

```sh
npm ci
npm start
```

Open [http://localhost:4176](http://localhost:4176). Run `npm test` to check catalog imagery, wardrobe and occasion rules, outfit constraints, and swaps.

| Feature | Requirements |
| --- | --- |
| Store, manual look builder, local photo matching, demo checkout | Runs locally with no provider credentials |
| Accounts and saved preferences | Node server with SQLite by default or PostgreSQL via `DATABASE_URL` |
| QR photo transfer across devices | An origin both devices can reach |
| Personal chat and in-panel look revisions | A signed-in account and a configured `HF_TOKEN` |
| WhatsApp stylist | Hosted AI, WhatsApp Business credentials, and a public HTTPS webhook |

The storefront preview linked above is the static demo. Run the Node app for server features. See the [hosting guide](docs/hosted-stylist.md) and the [.env example](.env.example) for configuration. Inventory and pricing are illustrative. Checkout is simulated.

## Merchant portal

Run the Node server, then open [the merchant portal](http://localhost:4176/merchant.html). Sign in, create a store, import the sample CSV or your own catalog, and preview the widget before copying the install script. For a public storefront, run the Node server at a public HTTPS origin and use the snippet from that deployment. See the [replacement widget setup and API](docs/replacement-widget-api.md).

## Project links

- [Original Will It Fit? concept](docs/will-it-fit-concept.md)
- [Hosted stylist and WhatsApp setup](docs/hosted-stylist.md)
- [Design notes](DESIGN.md)
- [GPL-3.0 license](LICENSE)
