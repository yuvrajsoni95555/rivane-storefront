# Known limitations and configuration gates

| Area | Current state | Required before production |
|---|---|---|
| Product assets | Styled demo garment visuals | Approved original RIVANE photography/video/GLB assets and verified alt text |
| Product data | Five client-side demo records | Admin-managed catalogue, variants, SKUs, stock, prices and specifications |
| Cart and wishlist | Browser-local persistence | Database persistence, guest-to-account merge and server price/inventory validation |
| Checkout | Intentional test-mode handoff message | Secure address flow, tax/shipping calculation, Razorpay orders/signatures/webhooks |
| Authentication/admin | Not implemented in static demo | Trusted auth, RBAC, audit log, protected admin routes |
| Shipping | No provider connection | Business-approved provider adapter and serviceability rules |
| Policy/support | Draft-link placeholders only | Lawyer/business-owner approved legal and support content |
| 3D | Lightweight CSS garment study | Optional lazy-loaded GLB viewer, mobile fallback, actual asset verification |
