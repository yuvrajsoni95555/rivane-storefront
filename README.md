# RIVANE demonstration storefront

An interactive, responsive first implementation for RIVANE's affordable-premium fashion experience. It is intentionally a client-side demonstration, not a commerce production release.

## Run locally

Open `index.html` directly in a modern browser, or serve the folder locally:

```powershell
cd outputs/RIVANE
npx serve .
```

No build step or dependency installation is required. The supplied official RIVANE WebP logo is included under `assets/`.

## Included now

- Responsive editorial homepage and catalogue
- Separate shop, product, bag and brand-story pages, sharing browser-local bag data
- Five explicitly labelled demonstration product records
- Product quick-view with configurable size selection
- Client-side search, filtering and price sorting
- Persistent cart and wishlist using browser local storage
- Quantity adjustment, subtotal calculation, basic checkout handoff state
- Mobile navigation, dialog/drawer keyboard primitives, reduced-motion styling
- Clear separation of unconfigured checkout and non-verified product details
- Initial database architecture and environment template
- One shared catalogue (`catalog.js`) for every page, with corrupt-storage protection, a 10-per-size bag limit and cross-tab bag/wishlist sync
- Shop search, colour filters and sort, kept in the URL (`shop.html?q=black&color=green`)
- Product page quantity selector, wishlist heart, share link, keyboard gallery and "You may also like"
- Recently viewed pieces on the empty bag page
- Checkout with an Indian state list that places a **demo order** (stored only in the browser, no payment) and a confirmation page with the order summary
- Motion layer (`motion.js`, `motion.css`): page and card-to-product morphs (View Transitions), split-word headings, scroll reveals, parallax, scroll progress, magnetic buttons and an add-to-bag flight. Fully off for visitors who prefer reduced motion
- `404.html` for GitHub Pages

## Tests

```powershell
node --test test/
```


## Production configuration still required

The following were deliberately not invented:

- Verified product photos, descriptions, composition, GSM, fit measurements, SKUs and inventory
- Legal pages, contact details, GST settings, tax rules and shipping/return terms
- Authentication, database, secure admin, payment, shipping, email and storage credentials
- Razorpay server order creation/signature verification and provider webhooks
- Real availability, discounts, reviews, delivery promises and fulfilment tracking

## Recommended next build phase

Adopt Next.js + TypeScript + PostgreSQL, implement the models in `database/schema.sql`, and move `app.js` product operations to authenticated server APIs. Attach original product media before replacing the clearly marked demo imagery.
