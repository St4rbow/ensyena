# Ensyena

Expense tracker & finance dashboard — MERN stack (MongoDB, Express, React, Node) with TypeScript.

## Features

- Add, edit & delete income and expense transactions
- Category-based tracking with per-user categories
- Interactive finance dashboard: monthly income, expense and savings rate against last
  month, a cash-flow chart, and a spending-by-category donut
- Daily, weekly & monthly reports
- Currency switch that converts the figures on screen (IDR ⇄ USD) at a live rate, without touching the records
- Profile page for your identity details — fill in, edit, or clear them
- Change your password, or recover the account by email if you forget it
- Export transactions to Excel, and import them back from a spreadsheet
- Multi-user accounts with JWT authentication (httpOnly cookie)
- Light & dark mode, in a neutral palette that spends colour only where it means something
- Responsive UI with Tailwind CSS

## Prerequisites

- Node.js 24+
- Docker (for local MongoDB)

## Getting started

```bash
docker compose up -d          # MongoDB on localhost:27017
cp server/.env.example server/.env
npm install                   # once, at the root (npm workspaces)
npm run dev                   # server :5000 + client :5173
```

Open http://localhost:5173, create an account, and start recording transactions.

## Currency

Every amount is stored once, in the base currency (IDR). The IDR/USD switch in the top
bar converts what you see — the dashboard, reports, charts, and ledger all follow it,
and the stored figures never change. New amounts are typed in whichever currency is on
screen and converted on save.

The rate is live. The server fetches USD→IDR from [open.er-api.com](https://open.er-api.com),
caches it for an hour, and serves it at `GET /api/rate`. If the provider is slow or
unreachable, the app falls back to a stored rate and keeps working. Whenever USD is
selected, the screen states the rate and how fresh it is — a converted figure is never
presented as if it were the recorded one.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Server (tsx watch, :5000) + client (Vite, :5173) together |
| `npm run build` | Compile the server (tsc) + production client build (vite) |
| `npm run preview -w client` | Serve the built client on :4173, proxied to the API on :5000 |
| `npm test` | vitest in both workspaces (supertest API tests on the server) |
| `npm run mail:check -w server [address]` | Test the SMTP settings, optionally sending a message |
| `npm run migrate:currency -w server` | One-off: folds pre-existing USD rows into the base currency |

## Structure

```
client/   React + Vite + TS + Tailwind — UI (proxy /api → :5000)
server/   Express + Mongoose + TS — REST API, JWT auth
docs/     Design specs, screenshots, and the brand artwork
```

The app's logo assets in `client/src/assets/` are generated from
`docs/brand/ensyena-logo.png`; regenerate them from that source if the artwork changes.

Health check: `GET /api/health` → `{ "status": "ok", "db": "connected" | "disconnected" }`.
The server boots even when MongoDB is down; state is visible on the health endpoint.

## Profile

The Profile page holds your name, email, phone, date of birth, occupation, location,
and a short bio. Saving with a field left empty removes it. "Clear details" wipes every
optional field at once — your name, email, and all transactions stay.

"Delete account" is the irreversible one. It asks for your password, states how many
transactions and categories are about to go, and then removes the account together with
every category and transaction on it. Nothing is kept.

## Spreadsheets

**Export** on the Transactions page downloads an `.xlsx` of whatever the filters are
showing, so the file matches the ledger. Dates are dates and amounts are numbers, so the
file is ready to sort and sum.

**Import** reads a file with the same five columns — Date, Type, Category, Note,
Amount (IDR). The whole file is checked before anything is written: if a row is wrong,
nothing is saved and every problem is listed with its spreadsheet row number. Category
names that do not exist yet are created. Import always adds new records; it never
overwrites existing ones.

Amounts are always in IDR, the currency the records are stored in, whichever currency
the screen happens to be showing.

## Passwords

Change your password from the Profile page: it asks for the current one, keeps you
signed in here, and signs out every other device.

Forgot it? "Forgot password?" on the sign-in screen mails a link that works once, for 30
minutes. Only a hash of the token is stored, so the link in your inbox is the only copy.

**Without `SMTP_URL`, no mail leaves the machine** — the message is printed to the
server console instead, link and all. Copy the link from the terminal running
`npm run dev`.

### Mailtrap (recommended for testing)

Mailtrap captures every message in a sandbox inbox, so you can exercise the real email
path without a message ever reaching a real person.

1. Create a free inbox at [mailtrap.io](https://mailtrap.io).
2. Open the inbox, go to **Integrations → SMTP**, and copy the username and password.
3. Put them in `server/.env`:

   ```
   SMTP_URL=smtp://USERNAME:PASSWORD@sandbox.smtp.mailtrap.io:2525
   ```

4. Confirm the connection before trusting it:

   ```bash
   npm run mail:check -w server                  # connect and authenticate only
   npm run mail:check -w server you@example.com  # also send a test message
   ```

   A test message appears in your Mailtrap inbox within seconds.
5. Restart `npm run dev`. The server prints `[mail] Sending through
   sandbox.smtp.mailtrap.io:2525` on boot; reset links now go to the inbox instead of
   the console.

For real delivery later, swap `SMTP_URL` for your provider's and point `APP_URL` at
wherever the app is reachable — no code changes.

`server/.env` is gitignored, so credentials stay on your machine.
