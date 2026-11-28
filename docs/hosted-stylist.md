# Hosted Afterform stylist

## Model credential

Create a [Hugging Face fine-grained access token](https://huggingface.co/settings/tokens) with **Make calls to Inference Providers** enabled. Put the `hf_...` value in the host's secret settings as `HF_TOKEN`. The default model is `Qwen/Qwen3-235B-A22B-Instruct-2507`. Set `HF_MODEL` to change the inference model. Your Hugging Face account needs available inference credits or billing.

## Public hosting

For automatic failover, an eligible Google Cloud project administrator can configure a [Google Cloud Gemini express-mode API key](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/start/express-mode/overview) under `VERTEX_GEMINI_API_KEY` in Render. Google Cloud Starter Tier requires the account operator to be at least 18. The default backup model is `gemini-2.5-flash-lite`; optionally set `VERTEX_GEMINI_MODEL` to another model supported by that endpoint. Use a Google Cloud key authorized for the express-mode endpoint. The server tries Hugging Face first, then Google Cloud Gemini if the first request times out, fails at the provider, or returns an unusable response. The existing chat endpoints are shared by website chat, outfit revisions, and WhatsApp. Provider errors are logged without keys or prompt contents.

Deploy the entire project to a service that runs a Node.js 24 web process and supports a persistent disk. Install dependencies with `npm ci` and start with `npm start`. Set `HOST=0.0.0.0`, `NODE_ENV=production`, and `PUBLIC_URL` to the exact public HTTPS origin. Use your host's assigned `PORT` and set `DATABASE_PATH` to a file on its persistent disk. Run one application instance with this SQLite database. Back up the disk. The server serves the storefront and API on the same origin.

### Free public demo on Render and Neon

Push the project to a Git repository your Render account can access. Create a free Neon database and copy its pooled PostgreSQL connection string. In Render, create a Blueprint from that repository. The included `render.yaml` creates a free Node service. Set `DATABASE_URL` to the Neon connection string in the Render dashboard. Render supplies its public HTTPS URL automatically. Add `HF_TOKEN` and the WhatsApp settings if you want those features available.

Render idles after 15 minutes. The first page load or WhatsApp event after idle can be delayed, and a restart clears any in-progress QR transfers. Shoppers' accounts and conversations stay in Neon. This setup is suitable for a public demo. Hosted inference and WhatsApp have their own usage limits and pricing.

## Garment photos from phones

Open **Style a piece**. On a phone, use **Take a photo** to open the device's camera picker. On a laptop, choose **Use my phone**, scan the QR code, and take or select a photo on the standalone phone page. Tap **Send to my laptop** to load it directly in the laptop's Styling Room. A code can transfer one photo and expires in five minutes. The phone strips metadata by re-encoding the image, and the server removes its in-memory copy after retrieval, cancellation, or expiration. Both devices need access to `PUBLIC_URL`. A QR code generated from the default localhost configuration cannot be opened on a separate phone.

## WhatsApp Business Cloud API

Have an eligible business administrator configure the Meta app. Start in [Meta for Developers → My Apps](https://developers.facebook.com/apps/). Use **Create App → Connect with customers through WhatsApp** and select the business portfolio. For an app that already has the WhatsApp use case, open **Use cases → Connect with customers through WhatsApp → Customize**. Then open **Quickstart → Start using the API**. This opens **API Setup**, where you connect a Messaging account if prompted. [Meta Cloud API quickstart](https://developers.facebook.com/documentation/business-messaging/whatsapp/get-started)

In **API Setup**, choose the test number under **From**, add and verify your test recipient under **To**, then click **Generate access token** and **Send message**. Once the sample message arrives, enter these settings in the Render service's **Environment** tab and redeploy.

- `WHATSAPP_TOKEN` is the Meta system-user access token with `whatsapp_business_messaging` and access to the sending phone number. Use the dashboard test token for a sandbox smoke test.
- `WHATSAPP_PHONE_ID` is the API Phone Number ID. `WHATSAPP_NUMBER` is the same business number in international digits without the plus sign.
- `WHATSAPP_APP_SECRET` is the Meta app secret used to verify webhook signatures.
- `WHATSAPP_VERIFY_TOKEN` is a random secret you choose and enter in both the app and the Meta webhook settings. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
- `WHATSAPP_GRAPH_VERSION` is the Graph API version shown in your Meta app setup, in the form `vNN.0`.

In **Use cases → Customize → Configuration**, enter your public HTTPS site URL followed by `/webhooks/whatsapp` as the callback, and enter the same `WHATSAPP_VERIFY_TOKEN` as in Render. Verify and save, subscribe to the `messages` field, and confirm the Meta app is subscribed to the WhatsApp Business Account that owns the test number. On older Meta apps, Meta documents the alternate path **WhatsApp → Configuration**. [Meta webhook field setup](https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/overview)

Create an Afterform account, save your style preferences, and select **Link WhatsApp**. Open the supplied WhatsApp chat and send the prefilled message within ten minutes. The stylist responds to inbound text and shares an order review link when asked to buy. The exact variants appear on the storefront for size selection and demo checkout. Send `STOP` or disconnect from your profile at any time. The app stores the latest twelve turns for continuity and offers **Clear chat**.

The current setup is a single-server prototype. User accounts are username-and-password based and have no email recovery. A successful live test needs working inference credentials, a public HTTPS endpoint, and an eligible and configured WhatsApp Business account. Confirm current provider terms for your use case before enabling public access.
