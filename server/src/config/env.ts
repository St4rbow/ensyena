import "dotenv/config";

const nodeEnv = process.env.NODE_ENV ?? "development";
const DEV_SECRET = "dev-only-secret-change-me";

export const env = {
  nodeEnv,
  port: Number(process.env.PORT ?? 5000),
  mongodbUri: process.env.MONGODB_URI ?? "mongodb://localhost:27017/ensyena",
  jwtSecret: process.env.JWT_SECRET ?? DEV_SECRET,

  /** Where the app is reachable — used to build password reset links. */
  appUrl: process.env.APP_URL ?? "http://localhost:5173",
  /** Unset means reset emails are written to the server console instead. */
  smtpUrl: process.env.SMTP_URL,
  mailFrom: process.env.MAIL_FROM ?? "Ensyena <no-reply@ensyena.local>",
};

if (Number.isNaN(env.port)) {
  throw new Error(`Invalid PORT: ${process.env.PORT}`);
}

if (nodeEnv === "production" && env.jwtSecret === DEV_SECRET) {
  throw new Error("JWT_SECRET must be set in production");
}
