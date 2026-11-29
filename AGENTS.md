# Repository guidance

## Stack

- Node.js with CommonJS modules.
- Express 4 and `body-parser` provide the HTTP server and JSON request parsing.
- The browser UI is plain HTML, CSS, and JavaScript under `public/`.
- Application data is stored in `data/db.json` through `lib/store.js`.
- There is no lockfile in the repository. The current `npm test` script is a placeholder that exits with an error; no test suite is configured.

## Module map

- `server.js`: creates the Express app, serves `public/`, mounts API routers, and renders invoice pages.
- `config.js`: port, shop details, tax settings, inventory defaults, and coupon definitions.
- `routes/`: Express endpoints for products/coupons, orders, customers/settlements, and reports/pricing preview/export.
- `lib/`: file storage, inventory, pricing, tax, coupons, orders, customer ledger, reports, invoice rendering, and date helpers.
- `public/`: browser interface (`index.html`), client behavior (`js/app.js`), and styles (`css/style.css`).
- `data/db.json`: checked-in JSON data for products, orders, customers, settlements, audit entries, and ID counters.

## Commands

- `npm start` — runs `node server.js` and starts the app on the configured port (default `3000`).
- `npm test` — currently prints `Error: no test specified` and exits with status 1; it does not run tests.

## Change rules

- Write characterization tests before changing behaviour.
- Change only the module the ticket is about.
- Tests must never read from or write to `data/db.json`.
- Do not add dependencies.
