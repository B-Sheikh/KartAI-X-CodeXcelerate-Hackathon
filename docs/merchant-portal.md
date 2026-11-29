# Afterform for merchants

See the [illustrated merchant setup guide](merchant-setup-guide.md) for account creation, CSV import, and snippet placement.

Afterform for merchants lets a store add a shopper assistant to its existing website. The merchant uploads a product catalog, chooses how the button looks, and copies a small script into the site. The assistant links shoppers back to products from that store.

## What shoppers can do

| Shopper question | Example | What the store supplies |
| --- | --- | --- |
| What goes together? | Find a shirt for a work event, supplies for a project, or décor in a similar style | Product names, categories, tags, and relevant options |
| Will this fit? | Check a refill, device accessory, or equipment attachment | Compatible models, standards, sizes, or measurements |
| What can replace it? | Find a replacement strap, filter, or hardware spare | Product types and compatibility details |

These examples share one setup. A merchant can offer product discovery, compatibility checks, or both, depending on the information in their catalog. For compatibility searches, the optional photo feature can help identify details when a vision provider is configured. Shoppers can also enter details by hand.

```mermaid
flowchart LR
    A["Merchant uploads a catalog"] --> C["Afterform checks the store catalog"]
    B["Shopper describes what they need"] --> C
    C --> D["Matching listings link back to the store"]
```

## Try the merchant portal

1. Run `npm ci` and `npm start` with Node.js 24 or newer.
2. Open the [merchant overview](http://localhost:4176/merchant.html) and visit [Use Cases](http://localhost:4176/merchant-use-cases.html).
3. Sign in to the [workspace](http://localhost:4176/merchant-workspace.html), enter a store name and website address, and import the included sample CSV.
4. Preview a search, customize the launcher, then copy the install script and check the installation. For a public store, use a publicly reachable HTTPS deployment of the Node server.

See the [setup and API guide](replacement-widget-api.md) for the CSV columns, installation details, and deployment configuration. The [clothing storefront](http://localhost:4176/#studio) is the separate shopper-facing demo.

## Grain & Gauge local demo

On Windows, run `Start Afterform Demo.bat`. It starts the merchant workspace on port 4176, Grain & Gauge on port 4180, and local Ollama. The first run downloads the vision model if needed.

1. Create a store in the local workspace and enter http://localhost:4180 as the website address.
2. Use **Download Grain & Gauge CSV**, then import the 140-row catalog.
3. Paste **Copy install code** above the closing body tag in `dist/grain-gauge.html`. Refresh the storefront and check installation.
4. Open the widget and take or upload a photo. If a visible wood shade matches a catalog paint, the widget shows the paint and its associated brush. To demonstrate a verified replacement, search for rear leg, model CH-100, length 450 mm.
