# Ensyena — Application Design (features + visual identity)

- Date: 2026-08-09
- Status: built and verified (supersedes the scope limits of the setup spec)
- Scope: full application on top of the verified skeleton

## Product

Ensyena is a multi-user expense tracker & finance dashboard. Users record income and
expense transactions in IDR or USD, organize them by category, and read their finances
through an interactive dashboard and daily/weekly/monthly reports.

## Decisions

| Topic | Decision |
|---|---|
| Language | Everything in this repository is written in English; chat with the owner stays Indonesian |
| Auth | Multi-user. bcryptjs password hashing, JWT in an httpOnly SameSite=Lax cookie (7 days) |
| Currency | One base currency (IDR) is stored. The IDR/USD switch converts the figures on screen; the records are untouched. The rate is live, served by the API |
| Styling | Tailwind CSS v4, class-based dark mode (`.dark` on `<html>`), persisted in localStorage with `prefers-color-scheme` fallback |
| Charts | Recharts |
| Client data | TanStack Query for server state; React Router for pages |
| Security | helmet, express-rate-limit, zod input validation, scoped-per-user data access, generic error responses |

## Data model (Mongoose)

- **User**: email (unique), name, passwordHash, passwordChangedAt, resetTokenHash +
  resetTokenExpiresAt, optional identity details (phone, occupation, location,
  birthDate, bio), timestamps
- **Category**: userId, name, type (`income` | `expense`); unique per (userId, name, type); a default set is seeded at registration
- **Transaction**: userId, type (`income` | `expense`), amount (positive, base currency), categoryId, note (optional), date, timestamps

## API surface (all under /api, JSON)

| Method & path | Purpose | Auth |
|---|---|---|
| GET /health | Liveness + DB state | – |
| GET /rate | Live USD→IDR rate, cached an hour, with a fallback | – |
| POST /auth/register | Create account, seed default categories, set cookie | – |
| POST /auth/login | Verify credentials, set cookie | – |
| POST /auth/logout | Clear cookie | ✓ |
| GET /auth/me | Current user | ✓ |
| POST /auth/change-password | Verify the current password, set a new one, reissue this session | ✓ |
| POST /auth/forgot-password | Mail a one-use reset link; the reply never says whether the email exists | – |
| POST /auth/reset-password | Spend the token and set the new password | – |
| GET/PUT /profile | Read and write identity details; an empty field clears it | ✓ |
| DELETE /profile/details | Clear every optional detail, keeping the account | ✓ |
| GET /account/summary | How much the account holds, for the delete confirmation | ✓ |
| DELETE /account | Delete the account and all its data; requires the password | ✓ |
| GET/POST /categories, PUT/DELETE /categories/:id | Category CRUD | ✓ |
| GET/POST /transactions, PUT/DELETE /transactions/:id | Transaction CRUD; list filters: type, category, date range, pagination | ✓ |
| GET /stats/summary | Net balance, income & expense totals for a period | ✓ |
| GET /stats/series?granularity=daily\|weekly\|monthly | Time series for charts/reports | ✓ |
| GET /stats/by-category?type= | Totals per category | ✓ |

Aggregations run in MongoDB pipelines, always matched on `userId`. The API is
currency-agnostic: it stores and returns base-currency numbers and never converts.

## Visual identity — "financial blueprint"

> **Superseded 2026-08-11.** The palette in this section was replaced by the
> scheme in `2026-08-11-palette-design.md`.
> The typography, layout, and signature element below still stand.

The four brand colors read as architect's blueprint blues; the app is a precise
technical drawing of the user's money.

### Anchors

| Token | Hex | Role (light) |
|---|---|---|
| paper | #F9F7F7 | page ground |
| mist | #DBE2EF | tints, grid lines, dark-mode text accents |
| azure | #3F72AF | primary actions, income |
| navy | #112D4E | text, sidebar, expense |

Dark mode uses shades/tints of the same anchors (ground #0A1C33, surface #112D4E,
primary lightened to #7DA7D9). No colors outside the derived family. Income/expense
are never distinguished by color alone — always paired with +/− signs and labels.

### Type

- Display: Helvetica (Arial where it is absent), uppercase — page titles, section
  labels. It replaced Archivo Variable on 2026-08-12 at the owner's request; Helvetica
  has no width axis, so the expanded setting went with it and the display type now
  rests on tracking and caps alone
- Body: Hanken Grotesk Variable
- Numerals: Spline Sans Mono Variable, tabular — every amount, everywhere

### Passwords and sessions

A JWT cannot be recalled, so the user carries `passwordChangedAt` and `requireAuth`
refuses any token whose `iat` predates it (with a one-second grace, since `iat` is whole
seconds). Changing or resetting a password therefore ends every other session; the
change endpoint reissues the current session's cookie so the person doing it stays put.

Recovery uses a 32-byte random token. The raw token exists only in the emailed link —
the database keeps its SHA-256 hash, an expiry 30 minutes out, and clears both on use,
so a link works exactly once. `POST /auth/forgot-password` returns the same body whether
or not the email is registered, which keeps it from being used to enumerate accounts.
All three endpoints sit behind the sign-in rate limiter.

Delivery goes through `server/src/lib/mailer.ts`, which picks its driver from the
environment: with `SMTP_URL` set it sends via nodemailer, and without it writes the
message to the server console and to an in-memory `outbox` the tests read. Turning on
real email is configuration, not code — Mailtrap's sandbox is the documented default
for testing, and any other provider is the same one-line change.

A send that fails is logged loudly but does **not** change the HTTP reply: returning an
error only for addresses that exist would turn a broken mail server into an account
enumeration oracle. `npm run mail:check -w server` exists so a misconfigured SMTP is
diagnosed directly, by connecting and authenticating, rather than through a silent
reset that never arrives.

### Destructive actions

Deleting an account cannot be undone, so it is guarded rather than merely confirmed:
the endpoint re-checks the password with bcrypt, sits behind the sign-in rate limiter,
and removes the user's transactions and categories along with the account. The dialog
states the exact counts before asking, and the two buttons name their outcomes
("Keep my account" / "Delete account permanently") instead of Cancel/OK.

This is also the one place a colour outside the brand blues is allowed. `--danger`
(#B3261E light, #F2B8B5 dark — 6.5:1 and 8.2:1 against their surfaces) marks mistakes
and irreversible actions only. Expense figures keep their blue: red here means *stop*,
never *money out*.

### Logo

The source artwork is `docs/brand/ensyena-logo.png`. Two derived assets ship in the app,
both WebP, both a fraction of the original's 564 kB:

| Asset | Where | Why this crop |
|---|---|---|
| `ensyena-logo.webp` (18 kB, 900 px) | auth pages | the full lockup, corners masked so it sits on either theme's ground; sized for display up to 1008 px |
| `ensyena-mark.webp` (3.2 kB) | sidebar and mobile header | mark only — the wordmark beside it already says the name |

Favicons follow the same rule: the browser tab and `favicon.ico` carry the mark alone,
because at 32 px the lockup's "Ensyena / FINANCE TRACKER" collapses into an unreadable
smudge, while `apple-touch-icon.png` keeps the full lockup where 180 px makes it legible.
Every version keeps its light plate: the navy letterform disappears against a dark
browser tab or sidebar without it.

### Boot splash

`BootSplash` covers the session check on first load and is purely typographic: the name
sets in wide-tracked caps, the description follows a beat later, then a hairline rule
draws itself beneath — the same gesture as a measurement on a technical drawing. A
`text-indent` equal to the tracking cancels the trailing letter-space, so the glyphs
rather than the text box sit on the centre line.

It holds for a minimum of 1.6 s (`MIN_SPLASH_MS`), because the auth check resolves in
milliseconds and would otherwise make the whole thing a flicker. The blueprint grid is
deliberately **not** used here; it stays exclusive to the dashboard hero.

### Auth layout

`AuthShell` is two columns from `lg` up: the lockup on the left, the form card on the
right, stacking to one column below that. The logo is sized
`min(25vw, 42.5vh, 31.5rem)` — capped at 504 px, and constrained by viewport height as
well as width because a square image in a short window would otherwise push the form
off-screen. On a 1920×1025 display it lands at 436 px, close enough to the 384 px form
that the two read as a pair rather than a banner with a footnote. Since the lockup
states the name and what the app is, neither the typographic wordmark nor a tagline
appears on these pages.

### Signature element

The dashboard hero is the **balance blueprint**: the net balance set large in tabular
mono on a faint millimeter-grid texture (mist-colored lines), with income ↑ and
expense ↓ annotated beneath like measurements on a technical drawing. The grid
texture appears nowhere else.

### Layout

Navy sidebar on desktop (Dashboard / Transactions / Reports / Profile), bottom nav on
mobile. The sidebar is its own full-height column (`sticky top-0 h-dvh self-start`), so
scrolling moves the content beside it and never the navigation.
Top bar: page title (wide-tracked caps), global currency switch (IDR | USD),
theme toggle, "Add transaction" button. Auth pages are a single centered card on the
plain ground.

Currency formatting: IDR → `Rp1.250.000` (id-ID, no decimals); USD → `$1,250.00`
(en-US, two decimals). Signed figures use the typographic minus (−) everywhere,
including negative net totals, so the ledger columns align on one glyph.

### Currency conversion

The rate is live. `server/src/lib/exchangeRate.ts` fetches USD→IDR from
open.er-api.com with a 4-second timeout, caches it for an hour, and collapses
concurrent misses into one provider call; on failure it serves the last good rate or a
stored constant and marks the response `fallback`. `GET /api/rate` is public — an
exchange rate is not user data, and the sign-in screen renders before a session exists.

On the client, `useMoney()` binds the reader's currency and the current rate into one
set of formatters, so components pass base-currency numbers and nothing else.
`toDisplay()` converts a stored figure for the reader and `toBase()` converts what they
typed. The switch touches no query key, so flipping IDR/USD re-renders without
refetching. While USD is selected the screen names the rate and its age — and says so
plainly when the provider could not be reached.

A one-off migration (`server/scripts/migrate-to-base-currency.ts`, run via
`npm run migrate:currency -w server`) folded the earlier per-transaction USD rows into
the base currency and dropped the field. It is idempotent.

### Chart colors

Series colors live in `client/src/lib/chartColors.ts`, separate from the UI tokens,
because a chart needs contrast against the plot surface that UI colors do not
guarantee. Both pairs pass the six-check validator (lightness band, chroma floor,
CVD separation, normal-vision floor, contrast) for their mode:

| Mode | Income | Expense |
|---|---|---|
| Light | `#5B8FCC` | `#2B5C9E` |
| Dark | `#5E95E6` | `#3565B8` |

Because the whole palette is one hue family, the expense line is also **dashed** —
identity never rests on hue alone. Line animation is off, so a chart is readable the
moment it paints.

### Performance

The client is split three ways.

**By dependency.** `vendor` holds React, the router, and TanStack Query;
`vendor-charts` holds Recharts and d3. Both change far less often than our code, so a
deploy that touches a page does not invalidate them in anyone's cache.

**By screen.** Every page and the app shell are `React.lazy` imports, so a signed-out
visitor never downloads the dashboard and a signed-in one never downloads the password
screens. Measured against the production build: the sign-in screen costs 85 kB of
JavaScript over the wire, and visiting Transactions or Profile fetches only that page's
chunk. A `Suspense` boundary sits inside `AppLayout` around the `Outlet`, so navigation
swaps the page without the sidebar and top bar blinking.

**By interaction.** The two modals load when first opened. `TransactionModal` is warmed
on an effect once the ledger has painted — off the critical path, but ready before the
button is clicked.

The boot splash is otherwise dead time on the wire, so it prefetches whichever screen
comes next: the shell and dashboard for a signed-in visitor, the sign-in page for
everyone else.

## Verified 2026-08-09

Through the running app, not only unit tests: registration seeds 12 default
categories; a transaction created in the modal moved the expense total by exactly the
amount entered; the edit modal reopened pre-filled; the two-step delete returned both
the row count and the totals to their previous values. The currency switch showed the
same 19 records as `Rp50.645.000` and `$2,835.67` at a live rate of 17,859.98, with one
`/stats/summary` response behind both. Saving the Profile form persisted every field
server-side, and an empty field cleared it. Scrolled to the bottom of the ledger, the
sidebar wordmark stayed at y=29 while the first row moved from 222 to −189.
Dashboard, Reports (daily/weekly/monthly), Transactions, and Profile render in light
and dark mode and down to a 390 px viewport.

Account deletion was exercised on a throwaway account: a wrong password was refused
("That password is incorrect") and the session survived; the right one deleted the
account, dropped the session, and made the old credentials unusable. A direct database
check afterwards found the user gone, zero orphaned transactions or categories, and the
other account untouched with all 19 of its transactions.

Password recovery was walked end to end in the browser: the request returned the same
neutral reply, the link appeared in the server console, a mismatched confirmation was
caught before anything was sent, the reset succeeded, replaying the same token returned
"This reset link has expired or was already used", and the new password signed in.
Changing the password from Profile refused a wrong current password, refused a
mismatched confirmation, then succeeded while leaving the current session valid.

The SMTP path was proven against a throwaway SMTP server speaking the real protocol:
nodemailer connected, completed an `AUTH LOGIN` handshake, and delivered both a test
message and a live reset email whose body carried the full link. During that run the app
reported `driver: smtp` with an empty console outbox, confirming mail took the SMTP
route rather than the console fallback.

37 server API tests and 1 client routing test pass; both workspaces build clean.
Screenshots: `docs/screenshots/`, refreshed by `scripts/screenshots.mjs` against a
running dev server.

## Out of scope

- FX conversion between IDR and USD
- Budgets, recurring transactions, attachments, exports
- Email verification at sign-up
- Two-factor authentication
- Exporting your data before deleting the account
- Deployment & CI/CD
