# RIVANE storefront preview status

Changes in this working tree are local only; they have not been pushed or deployed.

## Confirmed by owner

- Existing product photographs are correct and were not changed.
- Product sizes are L, XL and XXL.
- The owner states the product is ready for sale; size-level stock quantities remain pending.

## Implemented

- Product gallery with buttons, touch-swipe support and enlarged image dialog; size selection and guide with pending measurements.
- Browser-local bag with size-specific lines, image, quantity, removal and a clear empty state.
- Checkout form preview with native validation. It neither submits nor intentionally persists personal data; order placement remains disabled.
- Draft shipping, return/refund, contact and privacy information plus an explicitly marked order-confirmation preview.
- Colour filtering and price sorting. Existing prices remain unchanged and labelled unconfirmed; additional listings remain marked as demonstrations.
- Newsletter is visibly unavailable until a real subscription service is configured.

## Executed checks

- Browser: missing-size warning, size guide, selecting L and XXL as distinct bag lines, increase quantity, persistence after reload, removal and empty state.
- Browser: checkout empty-form required validation, invalid mobile number rejection, valid sample data shows the preview-only message; order action is disabled.
- Browser: product-view switch, image enlargement, black colour filter and descending-price sorting.
- Browser: 375 px mobile checkout and product, 768 px tablet and 1440 px desktop shop; checked document width in these views.
- Local HTTP: homepage, shop, product, bag, checkout, information pages, preview and associated scripts/styles returned 200.
- JavaScript syntax checks and existing local-admin test passed. Product asset files were not modified.

Touch swipe, all individual devices, full keyboard accessibility and production security have not been comprehensively tested.

## Owner / integration requirements

- Confirm prices, actual sale products, per-size inventory, SKU and product details; provide a size chart, materials and care guidance if desired.
- Provide business name/address, support email or phone, social accounts, privacy contact, data providers, retention periods and handling of customer rights.
- Confirm shipping serviceability, charges and delivery terms; provide approved return/exchange/refund policy and applicable tax configuration.
- Implement and test a secure order backend, inventory transactions, actual checkout, approved payment gateway, shipping and transactional notifications; review policies and security before taking real orders.
