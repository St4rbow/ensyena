import { env } from "./config/env.js";
import { connectDb } from "./config/db.js";
import { mailDriver, smtpTarget } from "./lib/mailer.js";
import { app } from "./app.js";

await connectDb(env.mongodbUri);

console.log(
  mailDriver() === "smtp"
    ? `[mail] Sending through ${smtpTarget()}`
    : "[mail] No SMTP_URL set — password reset links will be printed here"
);

app.listen(env.port, () => {
  console.log(`[server] http://localhost:${env.port}`);
});
