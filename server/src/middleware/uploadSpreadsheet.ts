import type { ErrorRequestHandler, RequestHandler } from "express";
import multer from "multer";

/** Large enough for years of records, small enough that one upload cannot
 *  exhaust the server's memory. */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const NOT_A_SPREADSHEET = "Only .xlsx files can be imported";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (_req, file, done) => {
    const looksRight =
      file.mimetype === XLSX_MIME || file.originalname.toLowerCase().endsWith(".xlsx");
    if (!looksRight) {
      done(new Error(NOT_A_SPREADSHEET));
      return;
    }
    done(null, true);
  },
});

export const receiveSpreadsheet: RequestHandler = upload.single("file");

/** Turns multer's own failures into the same shaped reply as the rest of the API. */
export const uploadErrorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (err instanceof multer.MulterError) {
    const tooBig = err.code === "LIMIT_FILE_SIZE";
    res.status(tooBig ? 413 : 400).json({
      error: tooBig
        ? `That file is larger than ${MAX_UPLOAD_BYTES / 1024 / 1024} MB`
        : "That upload could not be read",
    });
    return;
  }
  if (err instanceof Error && err.message === NOT_A_SPREADSHEET) {
    res.status(415).json({ error: err.message });
    return;
  }
  next(err);
};
