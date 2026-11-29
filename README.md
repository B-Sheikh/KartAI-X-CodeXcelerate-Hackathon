# Grain & Gauge

Standalone woodworking and repair demo storefront with 140 catalog variants, search, product details, and a browser-local cart.

Serve the branch root with a static web server. The entry page is `index.html`. The CSV uses origin-relative paths. Prefix the product and image paths with the storefront origin before importing it into the merchant workspace.

To install the catalog assistant, register the storefront with a reachable Afterform merchant backend and paste the workspace install snippet into `index.html`. The backend and vision configuration are provided on the `codex/merchant-portal` branch.
