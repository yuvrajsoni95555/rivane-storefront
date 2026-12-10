# RIVANE admin

The live site runs on Vercel at https://rivane.vercel.app. The admin panel is at **/admin** (hidden from search engines, not linked from the site).

## How it works
- `api/handler.js` (Vercel function) serves the admin API, `data/site.js`, `robots.txt`, `sitemap.xml` and uploaded images (`/media/...`).
- Content (products, blog, SEO, settings) and uploads live in the project's private Vercel Blob store. Saves go live within about a minute; no redeploy needed.
- `lib/admin.mjs` holds validation, sessions and the routes, shared by the Vercel function and the local server.

## Admin password
Set once (at least 16 characters), then redeploy:

    vercel env add RIVANE_ADMIN_PASSWORD production --sensitive
    vercel deploy --prod

Changing the password signs out every session.

## Local preview
    $env:RIVANE_ADMIN_PASSWORD='your-local-password-16+'; node server.mjs

Opens http://127.0.0.1:8767/ and /admin, using `data/content.json` on disk. `node server.mjs --publish` regenerates the static copies (`data/site.js`, page titles, `lib/static-images.mjs`); run it after adding images to `assets/`.
