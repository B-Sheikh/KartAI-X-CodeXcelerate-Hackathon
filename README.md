<p align="center"><img src="dist/assets/mark.svg" width="52" alt="Afterform"></p>
<h1 align="center">AFTERFORM</h1>
<p align="center">A published fashion storefront and an embeddable catalog assistant for merchants.</p>
<p align="center">Team Passive Money · KartAI × CodeXcelerate</p>

[Live clothing demo](https://afterform-style.reedyraven2.chatgpt.site/) · [Merchant workspace on Render](https://afterform-merchant.onrender.com/merchant-workspace.html) · [Merchant source and setup](https://github.com/B-Sheikh/KartAI-X-CodeXcelerate-Hackathon/tree/codex/merchant-portal) · [Woodworking storefront source](https://github.com/B-Sheikh/KartAI-X-CodeXcelerate-Hackathon/tree/codex/grain-and-gauge)

## Published clothing storefront

Build outfits by occasion or from a garment photo, swap individual pieces, and add the look to a demo bag. The published storefront has **144 styles and 2,307 colorways**.

![Published Afterform fashion storefront](docs/media/storefront.webp)

## One widget, a different catalog

A merchant imports a CSV, customizes the launcher, and pastes one script into their storefront. The same assistant works with different product catalogs. Each store has its own registered origin, branding, and inventory.

**Grain & Gauge proves the integration.** The separate woodworking demo has **140 variants**. A shopper can upload a photo, review the visible color, and get a catalog paint and brush suggestion. The demo also checks a **CH-100 rear leg at 450 mm** and adds the matched part and related hardware to the shop’s cart.

| Separate woodworking storefront | Embedded catalog assistant |
| --- | --- |
| ![Grain and Gauge storefront showing workshop product departments](docs/media/grain-gauge.webp) | <img src="docs/media/merchant-results.webp" alt="Embedded assistant showing a matched part, price, stock and related items" width="390"> |

<details>
<summary>See the merchant portal</summary>

![Afterform merchant portal showing examples and the catalog workflow](docs/media/merchant-portal.webp)

</details>

## From spreadsheet to storefront in a few minutes

With a CSV ready and access to your website editor, the Merchant Workspace guides you through account creation, store details, catalog import, and button setup. Preview your button, copy the generated script, paste it into your site’s custom HTML, then use **Check installation**. The guide shows every step, so store owners can follow along without writing code.

| Copy the button code | Paste it just above the closing body tag |
| --- | --- |
| ![Merchant Workspace with Copy install code and Check installation controls](docs/media/merchant-install.webp) | ![Illustration of the script placement in index.html](docs/media/merchant-paste.webp) |

[Open the illustrated merchant setup guide](https://github.com/B-Sheikh/KartAI-X-CodeXcelerate-Hackathon/blob/codex/merchant-portal/docs/merchant-setup-guide.md)

## How it scales

```mermaid
flowchart LR
    A["Merchant uploads CSV"] --> B["Catalog and widget settings per store"]
    B --> C["Merchant installs one script"]
    C --> D["Shopper takes a photo or enters details"]
    D --> E["Photo clues and catalog matching"]
    E --> F["Store listings and optional cart"]
```

```mermaid
flowchart LR
    W["Storefront + embedded widget"] -->|"HTTPS"| N["Afterform · Node.js"]
    M["Merchant workspace"] -->|"CSV and settings"| N
    N --> D[("SQLite / PostgreSQL")]
    N -->|"Photo analysis"| O["Ollama · Qwen3-VL"]
    W -->|"Optional cart hook"| C["Merchant cart"]
```

| Layer | Stack |
| --- | --- |
| Storefronts and widget | HTML, CSS, JavaScript, Shadow DOM |
| Merchant service | Node.js, CSV import, origin checks |
| Storage | SQLite locally or PostgreSQL in deployment |
| Photo analysis | Local Ollama and Qwen3-VL for the woodworking demo |
| Deployment | Static clothing preview, Node merchant portal on Render, standalone woodworking files for static hosting |

Photo analysis supplies clues. Exact fit, price, stock, and related items come from the merchant’s catalog. A storefront can connect its own cart through the widget’s cart hook.

**Run the complete demo locally.** On Windows, use the merchant branch’s [setup guide](https://github.com/B-Sheikh/KartAI-X-CodeXcelerate-Hackathon/blob/codex/merchant-portal/docs/merchant-portal.md) to launch both sites and Ollama. The public Render deployment can lag behind the local demo.

[Clothing backend and WhatsApp setup](docs/hosted-stylist.md) · [Original concept](docs/will-it-fit-concept.md) · [License](LICENSE)
