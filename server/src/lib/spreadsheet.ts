import ExcelJS from "exceljs";

export const SHEET_NAME = "Transactions";
export const HEADERS = ["Date", "Type", "Category", "Note", "Amount (IDR)"] as const;

/** Enough for years of records, small enough that one upload cannot exhaust memory. */
export const MAX_ROWS = 5_000;

export interface SheetRow {
  date: Date;
  type: "income" | "expense";
  category: string;
  note: string;
  amount: number;
}

export interface RowProblem {
  /** The row number as the spreadsheet shows it, so a report can be read against the open file. */
  row: number;
  problem: string;
}

export async function buildWorkbook(rows: SheetRow[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Ensyena";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet(SHEET_NAME);
  sheet.columns = [
    { header: HEADERS[0], key: "date", width: 14 },
    { header: HEADERS[1], key: "type", width: 12 },
    { header: HEADERS[2], key: "category", width: 22 },
    { header: HEADERS[3], key: "note", width: 40 },
    { header: HEADERS[4], key: "amount", width: 18 },
  ];

  sheet.getRow(1).font = { bold: true };
  sheet.views = [{ state: "frozen", ySplit: 1 }];

  for (const row of rows) {
    sheet.addRow(row);
  }

  // Real Excel types, so the file arrives ready to sort, filter, and sum.
  sheet.getColumn("date").numFmt = "yyyy-mm-dd";
  sheet.getColumn("amount").numFmt = "#,##0";

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

function cellText(value: ExcelJS.CellValue): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "object" && "richText" in value) {
    return value.richText.map((part) => part.text).join("");
  }
  if (typeof value === "object" && "text" in value) return String(value.text);
  return String(value).trim();
}

function readDate(value: ExcelJS.CellValue): Date | null {
  if (value instanceof Date) return value;
  const text = cellText(value);
  if (!text) return null;
  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function readAmount(value: ExcelJS.CellValue): number | null {
  const raw = typeof value === "number" ? value : Number(cellText(value).replace(/[,\s]/g, ""));
  if (!Number.isFinite(raw)) return null;
  return raw;
}

export interface ReadResult {
  rows: SheetRow[];
  problems: RowProblem[];
}

/** Reads every row and reports everything wrong with the file at once, so one
 *  upload does not have to be corrected a single mistake at a time. */
export async function readWorkbook(buffer: Buffer): Promise<ReadResult> {
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(buffer as unknown as ArrayBuffer);
  } catch {
    return {
      rows: [],
      problems: [{ row: 0, problem: "This file is not a readable .xlsx workbook" }],
    };
  }

  const sheet = workbook.getWorksheet(SHEET_NAME) ?? workbook.worksheets[0];
  if (!sheet) {
    return { rows: [], problems: [{ row: 0, problem: "This workbook has no sheets" }] };
  }

  const header = HEADERS.map((_, index) => cellText(sheet.getRow(1).getCell(index + 1)).toLowerCase());
  const expected = HEADERS.map((h) => h.toLowerCase());
  if (header.join("|") !== expected.join("|")) {
    return {
      rows: [],
      problems: [
        {
          row: 1,
          problem: `The first row must read: ${HEADERS.join(", ")}`,
        },
      ],
    };
  }

  const rows: SheetRow[] = [];
  const problems: RowProblem[] = [];
  let dataRows = 0;

  sheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    if (rowNumber === 1) return;

    const cells = HEADERS.map((_, index) => row.getCell(index + 1).value);
    const isBlank = cells.every((cell) => cellText(cell) === "");
    if (isBlank) return;

    dataRows += 1;
    if (dataRows > MAX_ROWS) return;

    const fault = (problem: string) => problems.push({ row: rowNumber, problem });

    const date = readDate(cells[0]);
    const type = cellText(cells[1]).toLowerCase();
    const category = cellText(cells[2]);
    const note = cellText(cells[3]);
    const amount = readAmount(cells[4]);

    if (!date) fault("Date is missing or is not a date");
    if (type !== "income" && type !== "expense") fault(`Type must be income or expense, not "${cellText(cells[1])}"`);
    if (!category) fault("Category is missing");
    if (category.length > 40) fault("Category name is longer than 40 characters");
    if (note.length > 200) fault("Note is longer than 200 characters");

    if (amount === null) fault("Amount is missing or is not a number");
    else if (amount <= 0) fault("Amount must be greater than zero");
    else if (Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-6) {
      fault("Amount has more than two decimal places");
    }

    if (date && (type === "income" || type === "expense") && category && amount !== null && amount > 0) {
      rows.push({ date, type, category, note, amount });
    }
  });

  if (dataRows > MAX_ROWS) {
    problems.unshift({
      row: 0,
      problem: `This file has ${dataRows} rows; ${MAX_ROWS} is the most that can be imported at once`,
    });
  }

  return { rows, problems };
}
