/**
 * Checks the mail settings in server/.env without touching the app.
 *
 *   npm run mail:check -w server                  # connect and authenticate only
 *   npm run mail:check -w server you@example.com  # also send a test message
 *
 * With Mailtrap the test message lands in your sandbox inbox, not in a real one.
 */
import { mailDriver, sendMail, smtpTarget, verifyMailer } from "../src/lib/mailer.js";
import { env } from "../src/config/env.js";

async function main() {
  console.log(`Mail driver: ${mailDriver()}`);
  if (mailDriver() === "smtp") console.log(`SMTP target: ${smtpTarget()}`);
  console.log(`From address: ${env.mailFrom}`);
  console.log(`Reset links point at: ${env.appUrl}\n`);

  const result = await verifyMailer();
  console.log(result.ok ? `✓ ${result.detail}` : `✗ ${result.detail}`);

  if (!result.ok) {
    if (mailDriver() === "smtp") {
      console.log(
        "\nCheck SMTP_URL in server/.env. For a Mailtrap sandbox inbox it looks like:\n" +
          "  SMTP_URL=smtp://USERNAME:PASSWORD@sandbox.smtp.mailtrap.io:2525\n" +
          "Copy USERNAME and PASSWORD from the inbox's SMTP Settings tab."
      );
      process.exitCode = 1;
    }
    return;
  }

  const recipient = process.argv[2];
  if (!recipient) {
    console.log("\nPass an address to send a test message, e.g. you@example.com");
    return;
  }

  await sendMail({
    to: recipient,
    subject: "Ensyena test message",
    text:
      "This is a test from Ensyena.\n\n" +
      "If you can read it, password reset emails will reach their destination too.\n",
  });
  console.log(`\n✓ Test message sent to ${recipient}.`);
}

main().catch((err) => {
  console.error("\n✗ Sending failed:", err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
