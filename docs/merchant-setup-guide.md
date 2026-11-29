# Merchant setup guide

Use the [in-app setup guide](http://localhost:4176/merchant-guide.html) for the same steps with examples. Have a product spreadsheet and access to the storefront’s custom HTML or footer code settings.

## 1. Create your account

Open the Merchant Workspace and choose Create account. Enter a username and password, then sign in if prompted.

![Create your account](../dist/merchant/guide/account.webp)

## 2. Add your store

Enter your store name and storefront URL, then select Create store. Choose the button text, color, icon and corner. Keep Enable widget checked and save your settings.

![Add your store](../dist/merchant/guide/store.webp)

## 3. Import your products

Download a sample CSV or start with your own spreadsheet. Include a product code (SKU), name, type, and product page link. Save it as CSV, choose the file, and select Import catalog. Use the preview to try a search.

![Import your products](../dist/merchant/guide/catalog.webp)

## 4. Copy and paste the button code

Select Copy install code. In your website editor, paste it into a site-wide custom HTML or footer code area. If you edit HTML directly, paste it just above `</body>` in the page or shared layout. Publish your changes.

![Copy and paste the button code](../dist/merchant/guide/paste.webp)

## 5. Check that it works

Open your storefront and click the new button. Try a search and open a result. Back in the workspace, select Check installation to confirm the button loaded on your site.

![Check that it works](../dist/merchant/guide/install.webp)

### Example placement

```html
<script defer
  src="https://your-afterform-host.example/merchant/widget.js"
  data-afterform-store="YOUR_STORE_ID"></script>
</body>
```

Copy the exact snippet from your workspace. The host and store ID above are examples.

For a public store, use a reachable HTTPS Afterform backend and public product links. Photo search needs a configured vision provider. For the two-site local demo, see [Grain & Gauge setup](merchant-portal.md#grain--gauge-local-demo).
