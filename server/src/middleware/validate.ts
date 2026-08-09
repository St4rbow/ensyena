import type { RequestHandler } from "express";
import type { ZodType } from "zod";

type Part = "body" | "query";

/** Validates req[part] with zod. Parsed body replaces req.body; parsed query
 *  lands in res.locals.query (req.query is a read-only getter in Express 5). */
export function validate(part: Part, schema: ZodType): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(part === "body" ? req.body : req.query);
    if (!result.success) {
      res.status(400).json({
        error: "Validation failed",
        details: result.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      });
      return;
    }
    if (part === "body") {
      req.body = result.data;
    } else {
      res.locals.query = result.data;
    }
    next();
  };
}
