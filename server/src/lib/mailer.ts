import nodemailer from "nodemailer";
import { env } from "../config/env.js";

export interface Mail {
  to: string;
  subject: string;
  text: string;
}

/** Kept only by the console driver, so development and tests can read what was
 *  "sent" without a mail server. Never populated when SMTP is configured. */
export const outbox: Mail[] = [];

const transport = env.smtpUrl ? nodemailer.createTransport(env.smtpUrl) : null;

export function mailDriver(): "smtp" | "console" {
  return transport ? "smtp" : "console";
}

/** Host and port only — never the credentials. */
export function smtpTarget(): string | null {
  if (!env.smtpUrl) return null;
  try {
    const url = new URL(env.smtpUrl);
    return `${url.hostname}:${url.port || "587"}`;
  } catch {
    return "unparseable SMTP_URL";
  }
}

export async function sendMail(mail: Mail): Promise<void> {
  if (!transport) {
    outbox.push(mail);
    if (env.nodeEnv !== "test") {
      console.log(
        `\n[mail] No SMTP_URL set, so nothing was sent. The message for ${mail.to}:\n` +
          `${mail.text}\n`
      );
    }
    return;
  }

  await transport.sendMail({ from: env.mailFrom, ...mail });
}

/** Opens a connection and authenticates without sending anything, so a bad
 *  host or password is reported as itself rather than as a failed sign-up. */
export async function verifyMailer(): Promise<{ ok: boolean; detail: string }> {
  if (!transport) {
    return {
      ok: false,
      detail: "No SMTP_URL set — reset links are printed to the server console instead.",
    };
  }
  try {
    await transport.verify();
    return { ok: true, detail: `Connected to ${smtpTarget()} as configured.` };
  } catch (err) {
    return { ok: false, detail: err instanceof Error ? err.message : String(err) };
  }
}
