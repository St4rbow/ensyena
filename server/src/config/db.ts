import mongoose from "mongoose";

const RETRY_MS = 10_000;

export async function connectDb(uri: string): Promise<void> {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3_000 });
    console.log("[db] MongoDB connected");
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    console.warn(
      `[db] MongoDB unreachable (${detail}) — server keeps running, retrying in ${RETRY_MS / 1000}s`
    );
    setTimeout(() => void connectDb(uri), RETRY_MS).unref();
  }
}

export function dbState(): "connected" | "disconnected" {
  return mongoose.connection.readyState === 1 ? "connected" : "disconnected";
}
