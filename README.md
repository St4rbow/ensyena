<p align="center">
  <img src="docs/brand/ensyena-logo.png" alt="Ensyena" width="96">
</p>

<h1 align="center">Ensyena</h1>

<p align="center">
  An expense tracker and finance dashboard on the MERN stack — MongoDB, Express,
  React, Node — written end to end in TypeScript.
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-light.png" alt="The Ensyena dashboard" width="900">
</p>

Ensyena records what you earn and what you spend, then shows you what it means: a month
measured against the one before it, cash flow over the last thirty days, and where the
money actually went, by category. Every account is separate, signed in with a JWT held in
an httpOnly cookie.

Amounts are stored once, in a single base currency (IDR). The IDR/USD switch converts
what is on screen at a live rate; the records themselves never move.

| Layer | Built with |
|---|---|
| Client | React 19, Vite, TypeScript, Tailwind CSS, React Router, TanStack Query, Recharts |
| Server | Express 5, Mongoose 9, TypeScript, Zod, Helmet, JWT, bcrypt, ExcelJS, Nodemailer |
| Database | MongoDB 8, run locally with Docker |
| Tests | Vitest, Supertest, Testing Library |

## Getting started

### Prerequisites

- Node.js 24 or newer
- Docker, for the local MongoDB

### Run it

```bash
docker compose up -d          # MongoDB on localhost:27017
cp server/.env.example server/.env
npm install                   # once, at the root — npm workspaces
npm run dev                   # server :5000 + client :5173
```

Open http://localhost:5173, create an account, and start recording transactions.

### Configuration

`server/.env` holds the settings. It is gitignored, so credentials stay on your machine.

| Variable | What it is |
|---|---|
| `MONGODB_URI` | Connection string. Defaults to `mongodb://localhost:27017/ensyena` |
| `PORT` | API port. Defaults to `5000` |
| `JWT_SECRET` | Signs the auth cookie. Set a long random value in production |
| `APP_URL` | Where the app is reachable; used in password reset links |
| `SMTP_URL` | Mail transport. Leave empty and reset emails print to the server console |
| `MAIL_FROM` | The From address on outgoing mail |

**Without `SMTP_URL`, no mail leaves the machine.** The message is printed to the console
running `npm run dev`, reset link and all.

### Email in testing, with Mailtrap

Mailtrap captures every message in a sandbox inbox, so you can exercise the real email
path without a message reaching a real person.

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
5. Restart `npm run dev`. The server prints
   `[mail] Sending through sandbox.smtp.mailtrap.io:2525` on boot; reset links now go to
   the inbox instead of the console.

For real delivery later, swap `SMTP_URL` for your provider's and point `APP_URL` at
wherever the app is reachable. No code changes.

## Usage and features

### The dashboard

Income, expense, and savings rate for the current month, each stated against last month.
Below them, cash flow over the last thirty days — income, expense, and net balance — and
a donut of spending by category, where every category keeps its own colour.

<p align="center">
  <img src="docs/screenshots/dashboard-dark.png" alt="The dashboard in dark mode" width="900">
</p>

Light and dark are both first-class. The interface spends colour only where it carries
meaning: green is money in, red is reserved for mistakes and irreversible actions, and
the category hues are checked for colour-vision safety rather than picked by eye.

### Transactions

Add, edit, and delete income and expenses, each with a date, a category, an optional
note, and an amount. Categories belong to your account and are created as you need them.
Filters narrow the ledger, and the toolbar acts on exactly what the filters are showing.

<p align="center">
  <img src="docs/screenshots/transactions-toolbar.png" alt="The transactions page" width="900">
</p>

### Reports

Daily, weekly, and monthly views of the same records, for reading a period rather than a
moment.

### Currency

Every amount is stored once, in the base currency (IDR). The IDR/USD switch in the top
bar converts what you see — dashboard, reports, charts, and ledger all follow it — and
the stored figures never change. New amounts are typed in whichever currency is on screen
and converted on save.

The rate is live. The server fetches USD→IDR from
[open.er-api.com](https://open.er-api.com), caches it for an hour, and serves it at
`GET /api/rate`. If the provider is slow or unreachable, the app falls back to a stored
rate and keeps working. Whenever USD is selected, the screen states the rate and how
fresh it is — a converted figure is never presented as if it were the recorded one.

### Spreadsheets

**Export** on the Transactions page downloads an `.xlsx` of whatever the filters are
showing, so the file matches the ledger. Dates are dates and amounts are numbers, ready
to sort and sum.

**Import** reads a file with the same five columns — Date, Type, Category, Note, Amount
(IDR). The whole file is checked before anything is written: if a row is wrong, nothing
is saved and every problem is listed with its spreadsheet row number. Category names that
do not exist yet are created. Import always adds new records; it never overwrites
existing ones.

Amounts are always in IDR, the currency the records are stored in, whichever currency the
screen happens to be showing.

### Profile and account

The Profile page holds your name, email, phone, date of birth, occupation, location, and
a short bio. Saving with a field left empty removes it. "Clear details" wipes every
optional field at once — your name, email, and all transactions stay.

"Delete account" is the irreversible one. It asks for your password, states how many
transactions and categories are about to go, and then removes the account together with
every category and transaction on it. Nothing is kept.

### Passwords

Change your password from the Profile page: it asks for the current one, keeps you signed
in here, and signs out every other device.

Forgot it? "Forgot password?" on the sign-in screen mails a link that works once, for 30
minutes. Only a hash of the token is stored, so the link in your inbox is the only copy.

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Server (tsx watch, :5000) + client (Vite, :5173) together |
| `npm run build` | Compile the server (tsc) + production client build (vite) |
| `npm test` | Vitest in both workspaces, including Supertest API tests |
| `npm run lint -w client` | oxlint over the client |
| `npm run preview -w client` | Serve the built client on :4173, proxied to the API on :5000 |
| `npm run mail:check -w server [address]` | Test the SMTP settings, optionally sending a message |
| `npm run migrate:currency -w server` | One-off: folds pre-existing USD rows into the base currency |

### API

Everything is served under `/api`, and the Vite dev server proxies to it.

| Route | Purpose |
|---|---|
| `/api/health` | `{ "status": "ok", "db": "connected" \| "disconnected" }` |
| `/api/rate` | Live USD→IDR rate, cached for an hour |
| `/api/auth` | Register, sign in, sign out, password reset |
| `/api/profile` | Identity details |
| `/api/account` | Password change and account deletion |
| `/api/categories` | Per-user categories |
| `/api/transactions` | The ledger, plus Excel export and import |
| `/api/stats` | Dashboard and report figures |

The server boots even when MongoDB is down; the health endpoint reports the connection
state rather than the process dying.

## Contributing

Issues and pull requests are welcome.

### Layout

```
client/   React + Vite + TS + Tailwind — UI (proxy /api → :5000)
server/   Express + Mongoose + TS — REST API, JWT auth
docs/     Design specs, screenshots, and the brand artwork
scripts/  Repository tooling, including the screenshot capture
```

### Conventions

- **Everything in the repository is written in English** — code, comments, commits, and
  documentation.
- Commit subjects are lowercase and prefixed: `feat:`, `fix:`, `docs:`, `style:`,
  `revert:`. Say what changed for the reader, not for the compiler.
- Non-trivial work starts with a design note in `docs/superpowers/specs/`, named
  `YYYY-MM-DD-<topic>-design.md`.
- Never commit `server/.env`, or anything else holding credentials.

### Before you open a pull request

```bash
npm test          # both workspaces
npm run build     # TypeScript must compile clean
npm run lint -w client
```

Then check the change in the running app, not only in the tests. Several real defects in
this project — an invisible category name, a splash screen that played twice, an amount
field that rejected ordinary numbers — were caught only by using the thing.

### Screenshots

The images in `docs/screenshots/` are captured from a running dev server. Playwright is
deliberately not a dependency; point the script at an installed copy.

```bash
npm run dev       # both servers up, signed in once
PLAYWRIGHT=<path to playwright> node scripts/screenshots.mjs [name-regex]
```

`STATE` is a Playwright storageState holding a signed-in session cookie. Export one from
a logged-in browser and keep it out of git. A name or regex as the first argument
refreshes just that shot.

The logo assets in `client/src/assets/` are generated from `docs/brand/ensyena-logo.png`;
regenerate them from that source if the artwork changes.

## License

Released under the [MIT License](LICENSE). Copyright © 2026 Irham Damar.
