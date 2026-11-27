# Will It Fit?

Will It Fit? helps you complete outfits with clothes you already own. Upload a few wardrobe photos, describe a piece you're missing, and get outfit ideas alongside a shortlist of matching products from online stores, including independent sellers. You can then send the shortlist to yourself on WhatsApp.

**Status:** Hackathon concept. The scope and integrations below describe the planned prototype.

## Problem

Shopping for a single piece often starts with a specific question: “What would go with the clothes I already have?” Answering it means switching between outfit inspiration, product searches, and store pages to check prices and sizes. Independent boutiques and small clothing brands can be easy to miss during that search, even when they stock a good match.

Will It Fit? starts with the outfit you want to wear and helps you find the piece that completes it.

## How it works

1. **Add what you own.** Upload photos of a few garments. The styling agent suggests tags such as item type, color, and pattern. You can correct them before searching.
2. **Describe the missing piece.** Enter a specific item, such as “a cream linen overshirt under ₹2,000,” or ask the styling agent what would complete your outfit. Add your size, occasion, and budget.
3. **Compare store listings.** Will It Fit? searches its supported catalog and shows product links, seller names, listed prices, and size availability when provided. It separates listings that match the request from alternatives and explains the differences.
4. **See how to style it.** The agent builds outfits around the uploaded clothes and explains how each shortlisted piece fits the occasion. If your existing clothes already work for the occasion, it can suggest a complete outfit using those pieces.
5. **Save it to WhatsApp.** Preview a summary with the product links, listed prices, and styling notes, then open WhatsApp to send it.

## How small sellers participate

- **Simple onboarding.** For the prototype, a seller can supply a CSV or product links with the product name, price, available sizes, and order URL.
- **Visibility for relevant matches.** Independent sellers appear in the main results when their items fit the search and can also be found with an independent-seller filter. Matching uses the shopper's item, size, budget, and style preferences.
- **Direct traffic to the seller.** Each product card names the shop and links to its own product page. The seller handles checkout and fulfilment.

## Hackathon build plan

| Step | Deliverable |
| --- | --- |
| 1. Build the shopper flow | Mobile-friendly photo upload, editable garment tags, and a short form for the missing piece. |
| 2. Connect the styling agent | Use a vision-capable model to tag garments, suggest outfit combinations, and turn the shopper's description into search filters. |
| 3. Add product discovery | Import a curated catalog with independent and larger stores. Filter by requested item, budget, and known sizes, then rank by outfit fit. Use the catalog for product details and label any missing availability information. |
| 4. Add WhatsApp sharing | Generate a preview and open WhatsApp with a prefilled message. The shopper confirms the send. Explore automated, opt-in delivery after the prototype. |
| 5. Validate the demo | Test a full upload-to-share flow, an independent seller appearing in the results, an unavailable size, and a search with no close match. |

The MVP uses a curated catalog with direct store links. Broader product discovery can follow through retailer APIs and seller feeds.

## Demo scenario

A shopper uploads black jeans, a white T-shirt, and white sneakers. They want an overshirt for a casual college event, in size M, under ₹2,000. Will It Fit? suggests a light neutral overshirt, looks for listings that meet the constraints, and shows how to layer it with the uploaded clothes. The shopper can open an independent seller's product page or share the shortlist and outfit notes to WhatsApp.
