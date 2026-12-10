# Local administration: development foundation

This server is a local-only development foundation, not a production commerce backend. It supports password-protected catalogue records with price in paise, stock, publish state and a basic audit record. Admin catalogue records are not yet connected to the demonstration storefront. Orders, checkout, customer accounts, images, payment, shipping, refunds, roles, database backups and production security are not implemented.

Use Node.js with `node:sqlite` support. Set a unique admin password in your terminal session (at least 16 characters) and an absolute path for a local SQLite database outside the public site folder, then run `node server.mjs`. Do not share or commit the password. The server listens only on `127.0.0.1:8767` by default. Open `/admin.html` on that server. Sessions last one hour or until the server restarts. The static demo server does not serve these APIs.

Run the automated local test with `node --test test/server.test.mjs`. The test creates a temporary database and does not access business data.

Before commercial use: connect and validate catalogue and inventory end to end; implement secure established authentication and authorization, checkout, server-side pricing, transactions and order records; configure payments, taxes and shipping; complete privacy, legal, accessibility and security review; and perform real browser tests. Do not expose the local server publicly.
