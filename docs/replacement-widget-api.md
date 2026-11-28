# Replacement-part widget API

This API runs in the existing Afterform Node server. It manages merchant settings, imports parts, matches a confirmed model and part, and optionally analyzes a photo for clues. The merchant portal and embeddable widget use the same endpoints.

## Run and test

```sh
npm ci
npm start
npm test
```

The server defaults to `http://localhost:4176` with SQLite. It can use PostgreSQL through the existing `DATABASE_URL` setting. The public storefront preview uses static hosting. Run the Node application to use these endpoints.

## Merchant portal

Open `/merchant-workspace.html` on the Node server. Sign in, create a store, download the sample template or upload your own CSV, and customize the name, color, icon, and corner. Save the changes, open the preview, and copy the install code. Paste it into your storefront’s custom-code area. After opening the target site, use **Check installation** to see its last widget load.

The snippet points to the server you copied it from. For public use, deploy the Node server over HTTPS. Storefronts with a custom Content Security Policy must allow that server in their script, stylesheet, and connection policies.

The [overview](http://localhost:4176/merchant.html), [guide](http://localhost:4176/merchant-guide.html), and [workspace](http://localhost:4176/merchant-workspace.html) use HTML previews and native transitions.

## Set up a store

1. Create an account via `POST /api/register` or sign in via `POST /api/login`. Both return the existing session cookie.
2. Send `POST /api/merchants` with JSON such as `{"name":"Example Furniture","websiteOrigin":"https://furniture.example"}`. Save the returned merchant ID and endpoint URLs.
3. Upload [the sample furniture CSV](fixtures/furniture-parts.csv) to `PUT /api/merchants/{id}/catalog` as `text/csv`. A successful import replaces that store's previous catalog. Validation failures preserve the previous catalog and can include record-level errors.
4. Call the public match URL from the registered origin or the service preview origin. A store can update its origin, launcher label, color, placement, or enabled state without changing the merchant ID.

Merchant mutations require an authenticated session and the Node service's exact origin. Widget requests allow the registered storefront origin and the service preview origin. The widget ID is public. The load endpoint records a storefront signal for the future dashboard.

| Method and path | Purpose |
| --- | --- |
| `GET /api/merchants` | List your stores |
| `POST /api/merchants` | Create a store |
| `GET /api/merchants/{id}` | Read settings, catalog count, and last widget load |
| `PATCH /api/merchants/{id}` | Update settings |
| `GET /api/merchants/{id}/catalog` | Inspect your catalog |
| `PUT /api/merchants/{id}/catalog` | Validate and replace your catalog |
| `GET /api/widget/{id}/config` | Fetch public widget settings and photo capability |
| `POST /api/widget/{id}/match` | Analyze a photo or match confirmed details |
| `POST /api/widget/{id}/loaded` | Record a widget load on the registered storefront |

## Catalog format

Required columns are `sku`, `product_name`, `part_type` (product category or part type), and `product_url`. A row can have `match_mode=compatibility` (the default), which requires `compatible_models`, or `match_mode=recommendation`, which can use `sizes`, `audience`, `color`, and `tags`. Optional fields include `aliases`, `image_url`, `length_mm`, `width_mm`, and `height_mm`. Separate multi-value fields with `|`. Separate aliases and model codes with `|`. Imports accept up to 1,000 parts and 512 KiB. Use HTTPS product links in hosted deployments. Fixture links use a placeholder domain.

## Match flow

For recommendations, send `{"intent":"recommendation","query":"navy blazer","size":"M","audience":"Menswear"}`. The API ranks catalog text and applies exact selected filters. It returns product suggestions without compatibility claims. The mixed sample at `/merchant/catalog-template.csv` includes working local listings and thumbnails.

- Send `{"partType":"back leg","model":"CH-100"}`. The fixture has two lengths for that model, so the response asks for `length_mm`.
- Send `{"partType":"back leg","model":"CH-100","length_mm":450}`. The response returns SKU `L45` with the merchant URL and the catalog model used as evidence.
- A conflict returns `no_match`. When a catalog has multiple indistinguishable variants, the API returns `ambiguous`. An empty catalog returns `catalog_unavailable`.

For photo analysis, set `HF_TOKEN` and `HF_PART_VISION_MODEL` to a supported vision model on Hugging Face Inference Providers. Send `{"photo":"data:image/jpeg;base64,..."}` with a JPEG, PNG, or WebP of up to 2 MiB. The server forwards that photo to the configured provider and does not store it. The response contains inspection hints and requests confirmed details. A subsequent request with confirmed part and model uses the merchant catalog to determine compatibility. When photo analysis is unavailable, the same endpoint accepts manual details.

The integration test runs in SQLite. The vision response test uses a mocked provider response. End-to-end vision needs provider credentials and a supported model.
