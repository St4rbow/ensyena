# Excel export & import for transactions

- Date: 2026-08-11
- Status: approved in conversation
- Scope: moving transactions between Ensyena and a spreadsheet

## What this is for

Getting history out for archiving or analysis, and getting existing records in
without retyping them one at a time.

## Decisions

| Question | Decision |
|---|---|
| A row that fails validation | Nothing is written. The whole file is checked first and the problems are reported with their spreadsheet row numbers |
| A category name that does not exist yet | Created, matching the row's type, and named in the result |
| Re-importing an exported file | Import always adds new records. There is no id column and nothing is ever overwritten |
| What export covers | Whatever the Transactions page is filtered to, so the download matches the screen |
| Amount currency | Always IDR |

**On the currency.** IDR is the unit actually stored. Exporting in the displayed
currency would bake today's exchange rate into the file, and importing it next
month would silently record different figures. The column is headed
`Amount (IDR)` so the file says what it holds.

## Where the work happens

On the server. The data and the session are already there, and ExcelJS is close to
a megabyte — putting it in the browser would undo the route-level splitting that
keeps the sign-in screen at 85 kB.

## The sheet

One sheet, `Transactions`, with a frozen bold header row:

| Date | Type | Category | Note | Amount (IDR) |
|---|---|---|---|---|
| 2026-08-07 | income | Salary | August payroll | 12500000 |

Cells carry real Excel types — dates as dates, amounts as numbers — so the file
can be sorted, filtered, and summed on arrival rather than being dead text.

## Endpoints

| Method & path | Purpose |
|---|---|
| `GET /api/transactions/export` | Same filters as the list (type, category, date range); responds with the workbook |
| `POST /api/transactions/import` | One `.xlsx` upload in a `file` field |

Both require a session, like every other transaction route.

## Import, in two phases

**Phase one — read and check, touching nothing.** Every row is parsed and
validated: the date is a real date, the type is `income` or `expense`, the amount
is a positive number with at most two decimals, the note fits in 200 characters,
and the category name is present. Problems are collected with the row number as
Excel shows it, so a report can be read against the open file.

**Phase two — commit, only if phase one is clean.** Missing categories are
created, then the transactions are inserted.

MongoDB runs standalone here, so multi-document transactions are not available.
Validating first makes a mid-write failure very unlikely, and if one happens
anyway the rows this import inserted are removed again rather than left behind.

### Replies

- Clean file: `201` with how many transactions were added and which categories
  were created.
- Anything wrong: `422`, nothing written, and a list of `{ row, problem }`.

## Limits

5 MB per upload and 5 000 rows, so one oversized file cannot exhaust the server's
memory. Both are refused with a message naming the limit.

## The screen

**Export** and **Import** live in one component, `SpreadsheetActions`, used in two
places rather than written twice:

- **Transactions**, beside the filters, where Export sends whatever filters are in
  force so the download matches the ledger on screen.
- **Dashboard**, in the Recent activity header. There are no filters here, so Export
  sends the whole ledger. It sits with the data it concerns rather than above the
  balance, which would put a toolbar in front of the one figure the page exists to
  show.

Export downloads immediately. Import opens a dialog to choose a file; the result
appears in the same dialog — a count on success, a numbered list of problems on
failure.

## Testing

Server tests cover the round trip: a file exported from seeded data reads back
with the same rows; a file with a bad row leaves the database untouched and
reports that row; an unknown category name is created; oversized input is
refused. The client test covers the dialog reporting a failed import.

## Out of scope

- CSV
- Editing existing records through a spreadsheet
- Importing categories or profile data on their own
- Scheduled or automatic exports
