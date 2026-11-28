# Hosted Afterform stylist

## Model credentials and fallback order

Create a [Hugging Face fine-grained access token](https://huggingface.co/settings/tokens) with **Make calls to Inference Providers** enabled. Put the `hf_...` value in the host's secret settings as `HF_TOKEN`. The default model is `Qwen/Qwen3-235B-A22B-Instruct-2507`. Set `HF_MODEL` to change the inference model. Your Hugging Face account needs available inference credits or billing.

The server tries **Hugging Face → Google Cloud Gemini → OpenRouter**. Each provider is optional. It skips providers without a key and advances after a timeout, a provider error, or an unusable reply. Website chat, outfit revisions, and WhatsApp all use this order. Render logs provider failures and successful fallbacks without logging keys or prompt contents.

An eligible Google Cloud administrator can configure a [Google Cloud Gemini express-mode API key](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/start/express-mode/overview) under `VERTEX_GEMINI_API_KEY` in Render. Google Cloud Starter Tier requires the account operator to be at least 18. The default backup model is `gemini-2.5-flash-lite`. Set `VERTEX_GEMINI_MODEL` only to override it with a model supported by the Google Cloud express-mode endpoint.

OpenRouter requires an eligible adult account operator. The operator can create an [OpenRouter inference key](https://openrouter.ai/settings/keys) with an app-specific credit limit and save it as `OPENROUTER_API_KEY` in Render. The default model is `qwen/qwen3-235b-a22b-2507`, which uses paid inference credits. Set `OPENROUTER_MODEL` only to override it with another supported chat model. [OpenRouter terms](https://openrouter.ai/terms) · [Default model pricing](https://openrouter.ai/qwen/qwen3-235b-a22b-2507)

In Render, open **afterform → Environment → Edit → Add variable**. Add the key and value for each provider you want enabled, then choose **Save, rebuild, and deploy** once the commit with support for that provider is on GitHub. Leave the database and WhatsApp settings in place. After the deploy is live, try an outfit revision while watching **Logs**. A successful retry shows `Stylist fallback succeeded: OpenRouter` or `Stylist fallback succeeded: Google Cloud Gemini`.

## Public hosting

Deploy the entire project to a service that runs a Node.js 24 web process and supports a persistent disk. Install dependencies with `npm ci` and start with `npm start`. Set `HOST=0.0.0.0`, `NODE_ENV=production`, and `PUBLIC_URL` to the exact public HTTPS origin. Use your host's assigned `PORT` and set `DATABASE_PATH` to a file on its persistent disk. Run one application instance with this SQLite database. Back up the disk. The server serves the storefront and API on the same origin.

### Free public demo on Render and Neon

Push the project to a Git repository your Render account can access. Create a free Neon database and copy its pooled PostgreSQL connection string. In Render, create a Blueprint from that repository. The included `render.yaml` creates a free Node service. Set `DATABASE_URL` to the Neon connection string in the Render dashboard. Render supplies its public HTTPS URL automatically. Add `HF_TOKEN` and the WhatsApp settings if you want those features available.

Render idles after 15 minutes. The first page load or WhatsApp event after idle can be delayed, and a restart clears any in-progress QR transfers. Shoppers' accounts and conversations stay in Neon. This setup is suitable for a public demo. Hosted inference and WhatsApp have their own usage limits and pricing.

## Garment photos from phones

Open **Style a piece**. On a phone, use **Take a photo** to open the device's camera picker. On a laptop, choose **Use my phone**, scan the QR code, and take or select a photo on the standalone phone page. Tap **Send to my laptop** to load it directly in the laptop's Styling Room. A code can transfer one photo and expires in five minutes. The phone strips metadata by re-encoding the image, and the server removes its in-memory copy after retrieval, cancellation, or expiration. Both devices need access to `PUBLIC_URL`. A QR code generated from the default localhost configuration cannot be opened on a separate phone.

## WhatsApp demo with Twilio Sandbox

An eligible adult project administrator can activate the [Twilio Sandbox for WhatsApp](https://www.twilio.com/docs/whatsapp/sandbox) in the legacy Twilio Console. It uses a shared sender and is available to participants who join the sandbox. Each demo phone scans the sandbox QR and sends Twilio's prefilled join message before linking to Afterform.

- In **Render → afterform → Environment**, set `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN` from the same Twilio account, and set `TWILIO_WHATSAPP_NUMBER` to the sandbox sender's actual phone number in international digits without the plus sign. Keep the existing AI provider and database settings. Save and deploy the commit containing the Twilio integration.
- In **Twilio Sandbox settings → When a Message Comes in**, enter `https://afterform.onrender.com/webhooks/twilio/whatsapp`, select **POST**, and save. If using a different host, use the exact public HTTPS origin configured for Afterform. The server checks Twilio's webhook signature against this URL.
- Sign in to the site, select **Link WhatsApp**, and send the fresh prefilled link message to the sandbox from your joined phone. Then ask for an outfit in the same WhatsApp conversation. Render logs `WhatsApp link confirmed.` after saving the connection and `Twilio accepted a WhatsApp reply.` when Twilio accepts an outgoing reply.
- Open the site just before the demo to wake a sleeping Render Free instance. Afterform acknowledges requests before generating replies, so replies may arrive after a short delay. A server restart can interrupt an in-flight reply. In that case, resend your message. Twilio sandbox participants need to rejoin after three days.
