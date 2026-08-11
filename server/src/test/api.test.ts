import { describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../app.js";
import { outbox } from "../lib/mailer.js";
import { hashResetToken } from "../lib/auth.js";
import { User } from "../models/user.model.js";
import ExcelJS from "exceljs";
import { HEADERS, SHEET_NAME } from "../lib/spreadsheet.js";

const alice = request.agent(app);
const bob = request.agent(app);

interface CategoryItem {
  _id: string;
  name: string;
  type: "income" | "expense";
}

async function categoriesOf(agent: ReturnType<typeof request.agent>) {
  const res = await agent.get("/api/categories");
  expect(res.status).toBe(200);
  return res.body.items as CategoryItem[];
}

describe("GET /api/health", () => {
  it("returns 200 with ok status and db state", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(["connected", "disconnected"]).toContain(res.body.db);
  });
});

describe("auth", () => {
  it("registers an account, seeds default categories, sets a cookie", async () => {
    const res = await alice
      .post("/api/auth/register")
      .send({ email: "alice@example.com", name: "Alice", password: "password123" });

    expect(res.status).toBe(201);
    expect(res.body.email).toBe("alice@example.com");
    expect(res.headers["set-cookie"]?.[0]).toContain("ensyena_token=");
    expect(res.headers["set-cookie"]?.[0]).toContain("HttpOnly");

    const categories = await categoriesOf(alice);
    expect(categories.length).toBeGreaterThanOrEqual(10);
    expect(categories.some((c) => c.name === "Salary" && c.type === "income")).toBe(true);
  });

  it("rejects a duplicate email", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: "alice@example.com", name: "Alice 2", password: "password123" });
    expect(res.status).toBe(409);
  });

  it("rejects a weak payload", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: "not-an-email", name: "", password: "short" });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation failed");
  });

  it("logs in with valid credentials and rejects wrong password", async () => {
    const ok = await request(app)
      .post("/api/auth/login")
      .send({ email: "alice@example.com", password: "password123" });
    expect(ok.status).toBe(200);

    const bad = await request(app)
      .post("/api/auth/login")
      .send({ email: "alice@example.com", password: "wrong-password" });
    expect(bad.status).toBe(401);
    expect(bad.body.error).toBe("Invalid email or password");
  });

  it("serves /me with a cookie and blocks without one", async () => {
    const me = await alice.get("/api/auth/me");
    expect(me.status).toBe(200);
    expect(me.body.name).toBe("Alice");

    const anonymous = await request(app).get("/api/auth/me");
    expect(anonymous.status).toBe(401);
  });
});

describe("changing and recovering a password", () => {
  const owner = request.agent(app);
  const otherDevice = request.agent(app);
  const email = "keys@example.com";

  it("signs in on two devices", async () => {
    await owner
      .post("/api/auth/register")
      .send({ email, name: "Keys", password: "first-password" });
    const second = await otherDevice
      .post("/api/auth/login")
      .send({ email, password: "first-password" });

    expect(second.status).toBe(200);
    expect((await otherDevice.get("/api/auth/me")).status).toBe(200);
  });

  it("refuses a change when the current password is wrong", async () => {
    const res = await owner
      .post("/api/auth/change-password")
      .send({ currentPassword: "not-it", newPassword: "second-password" });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe("That password is incorrect");
  });

  it("refuses a new password that is too short, or unchanged", async () => {
    const short = await owner
      .post("/api/auth/change-password")
      .send({ currentPassword: "first-password", newPassword: "short" });
    expect(short.status).toBe(400);

    const same = await owner
      .post("/api/auth/change-password")
      .send({ currentPassword: "first-password", newPassword: "first-password" });
    expect(same.status).toBe(400);
    expect(same.body.error).toBe("Choose a password you are not already using");
  });

  it("changes the password, keeps this session, and signs the other device out", async () => {
    // A whole second, so the new token's `iat` lands after the change.
    await new Promise((resolve) => setTimeout(resolve, 1_100));

    const res = await owner
      .post("/api/auth/change-password")
      .send({ currentPassword: "first-password", newPassword: "second-password" });
    expect(res.status).toBe(204);

    expect((await owner.get("/api/auth/me")).status).toBe(200);
    expect((await otherDevice.get("/api/auth/me")).status).toBe(401);

    const oldPassword = await request(app)
      .post("/api/auth/login")
      .send({ email, password: "first-password" });
    expect(oldPassword.status).toBe(401);

    const newPassword = await request(app)
      .post("/api/auth/login")
      .send({ email, password: "second-password" });
    expect(newPassword.status).toBe(200);
  });

  it("answers the same way whether or not the email is registered", async () => {
    outbox.length = 0;

    const unknown = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: "nobody@example.com" });
    const known = await request(app).post("/api/auth/forgot-password").send({ email });

    expect(unknown.status).toBe(200);
    expect(known.status).toBe(200);
    expect(unknown.body).toEqual(known.body);
    // Only the real account gets mail.
    expect(outbox).toHaveLength(1);
    expect(outbox[0].to).toBe(email);
  });

  it("rejects a malformed or unknown reset token", async () => {
    const malformed = await request(app)
      .post("/api/auth/reset-password")
      .send({ token: "not-a-token", password: "third-password" });
    expect(malformed.status).toBe(400);

    const unknown = await request(app)
      .post("/api/auth/reset-password")
      .send({ token: "a".repeat(64), password: "third-password" });
    expect(unknown.status).toBe(400);
    expect(unknown.body.error).toBe("This reset link has expired or was already used");
  });

  it("stores only a hash of the token, never the token itself", async () => {
    const token = outbox[0].text.match(/token=([a-f0-9]{64})/)![1];
    const stored = await User.findOne({ email }).select("resetTokenHash").lean();

    expect(stored?.resetTokenHash).toBeTruthy();
    expect(stored?.resetTokenHash).not.toBe(token);
    expect(stored?.resetTokenHash).toBe(hashResetToken(token));
  });

  it("resets the password with the emailed token, once", async () => {
    const token = outbox[0].text.match(/token=([a-f0-9]{64})/)![1];

    // `iat` is whole seconds, so session invalidation allows a one-second grace.
    // Clear it, or a session minted moments ago would legitimately survive and
    // the assertion below would flake.
    await new Promise((resolve) => setTimeout(resolve, 1_100));

    const res = await request(app)
      .post("/api/auth/reset-password")
      .send({ token, password: "third-password" });
    expect(res.status).toBe(204);

    const signIn = await request(app)
      .post("/api/auth/login")
      .send({ email, password: "third-password" });
    expect(signIn.status).toBe(200);

    // The session that changed the password earlier is gone too.
    expect((await owner.get("/api/auth/me")).status).toBe(401);

    const replay = await request(app)
      .post("/api/auth/reset-password")
      .send({ token, password: "fourth-password" });
    expect(replay.status).toBe(400);
  });

  it("refuses an expired token", async () => {
    outbox.length = 0;
    await request(app).post("/api/auth/forgot-password").send({ email });
    const token = outbox[0].text.match(/token=([a-f0-9]{64})/)![1];

    await User.updateOne({ email }, { resetTokenExpiresAt: new Date(Date.now() - 1_000) });

    const res = await request(app)
      .post("/api/auth/reset-password")
      .send({ token, password: "fifth-password" });
    expect(res.status).toBe(400);
  });
});

describe("GET /api/rate", () => {
  it("returns a usable USD→IDR rate, live or fallback", async () => {
    const res = await request(app).get("/api/rate");

    expect(res.status).toBe(200);
    expect(res.body.idrPerUsd).toBeGreaterThan(0);
    expect(["live", "fallback"]).toContain(res.body.source);
    expect(Date.parse(res.body.fetchedAt)).not.toBeNaN();
  });
});

describe("profile", () => {
  it("starts with only the account basics", async () => {
    const res = await alice.get("/api/profile");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: "Alice", email: "alice@example.com" });
    expect(res.body.phone).toBeUndefined();
    expect(res.body.passwordHash).toBeUndefined();
  });

  it("saves identity details", async () => {
    const res = await alice.put("/api/profile").send({
      name: "Alice Rahmawati",
      email: "alice@example.com",
      phone: "+62 812 3456 7890",
      occupation: "Product designer",
      location: "Bandung",
      birthDate: "1996-04-18",
      bio: "Tracking every rupiah since 2026.",
    });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      name: "Alice Rahmawati",
      occupation: "Product designer",
      location: "Bandung",
    });
    expect(res.body.birthDate).toContain("1996-04-18");
  });

  it("clears a single field sent empty", async () => {
    const res = await alice.put("/api/profile").send({
      name: "Alice Rahmawati",
      email: "alice@example.com",
      phone: "",
      occupation: "Product designer",
      location: "Bandung",
      birthDate: "1996-04-18",
      bio: "",
    });

    expect(res.status).toBe(200);
    expect(res.body.phone).toBeUndefined();
    expect(res.body.bio).toBeUndefined();
    expect(res.body.occupation).toBe("Product designer");
  });

  it("rejects an email another account already uses", async () => {
    await bob
      .post("/api/auth/register")
      .send({ email: "taken@example.com", name: "Taken", password: "password123" });

    const res = await alice
      .put("/api/profile")
      .send({ name: "Alice Rahmawati", email: "taken@example.com" });
    expect(res.status).toBe(409);
  });

  it("rejects an invalid payload", async () => {
    const res = await alice.put("/api/profile").send({ name: "", email: "nope" });
    expect(res.status).toBe(400);
  });

  it("clears every detail but keeps the account", async () => {
    const cleared = await alice.delete("/api/profile/details");
    expect(cleared.status).toBe(200);
    expect(cleared.body.occupation).toBeUndefined();
    expect(cleared.body.location).toBeUndefined();
    expect(cleared.body.birthDate).toBeUndefined();
    expect(cleared.body.name).toBe("Alice Rahmawati");

    const stillSignedIn = await alice.get("/api/auth/me");
    expect(stillSignedIn.status).toBe(200);
  });

  it("blocks profile access without a session", async () => {
    expect((await request(app).get("/api/profile")).status).toBe(401);
    expect((await request(app).delete("/api/profile/details")).status).toBe(401);
  });
});

describe("transactions & stats", () => {
  it("creates transactions in base-currency amounts", async () => {
    const categories = await categoriesOf(alice);
    const salary = categories.find((c) => c.name === "Salary")!;
    const food = categories.find((c) => c.name === "Food & drink")!;

    const income = await alice.post("/api/transactions").send({
      type: "income",
      amount: 5_000_000,
      categoryId: salary._id,
      note: "August salary",
      date: "2026-08-01",
    });
    expect(income.status).toBe(201);
    expect(income.body.currency).toBeUndefined();

    const expense = await alice.post("/api/transactions").send({
      type: "expense",
      amount: 250_000,
      categoryId: food._id,
      date: "2026-08-05",
    });
    expect(expense.status).toBe(201);
  });

  it("ignores a currency sent by an outdated client", async () => {
    const categories = await categoriesOf(alice);
    const salary = categories.find((c) => c.name === "Salary")!;

    const res = await alice.post("/api/transactions").send({
      type: "income",
      amount: 1_000_000,
      currency: "USD",
      categoryId: salary._id,
      date: "2026-08-03",
    });
    expect(res.status).toBe(201);
    expect(res.body.currency).toBeUndefined();
    expect(res.body.amount).toBe(1_000_000);

    await alice.delete(`/api/transactions/${res.body._id}`);
  });

  it("rejects a category/type mismatch", async () => {
    const categories = await categoriesOf(alice);
    const food = categories.find((c) => c.name === "Food & drink")!;
    const res = await alice.post("/api/transactions").send({
      type: "income",
      amount: 100,
      categoryId: food._id,
      date: "2026-08-05",
    });
    expect(res.status).toBe(400);
  });

  it("filters the list by type", async () => {
    const all = await alice.get("/api/transactions");
    expect(all.status).toBe(200);
    expect(all.body.total).toBe(2);

    const income = await alice.get("/api/transactions?type=income");
    expect(income.body.total).toBe(1);
  });

  it("totals every transaction in the summary", async () => {
    const res = await alice.get("/api/stats/summary");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      income: 5_000_000,
      expense: 250_000,
      net: 4_750_000,
      transactions: 2,
    });
  });

  it("builds a daily series and a category breakdown", async () => {
    const series = await alice.get(
      "/api/stats/series?granularity=daily&from=2026-08-01&to=2026-08-31"
    );
    expect(series.status).toBe(200);
    expect(series.body.points).toEqual([
      { period: "2026-08-01", income: 5_000_000, expense: 0, net: 5_000_000 },
      { period: "2026-08-05", income: 0, expense: 250_000, net: -250_000 },
    ]);

    const byCat = await alice.get("/api/stats/by-category?type=expense");
    expect(byCat.status).toBe(200);
    expect(byCat.body.items).toHaveLength(1);
    expect(byCat.body.items[0]).toMatchObject({ name: "Food & drink", total: 250_000 });
  });

  it("updates and deletes a transaction", async () => {
    const list = await alice.get("/api/transactions?type=expense");
    const target = list.body.items[0];

    const updated = await alice
      .put(`/api/transactions/${target._id}`)
      .send({ amount: 300_000, note: "Team lunch" });
    expect(updated.status).toBe(200);
    expect(updated.body.amount).toBe(300_000);

    const removed = await alice.delete(`/api/transactions/${target._id}`);
    expect(removed.status).toBe(204);

    const summary = await alice.get("/api/stats/summary");
    expect(summary.body.expense).toBe(0);
  });

  it("isolates data between users", async () => {
    await bob
      .post("/api/auth/register")
      .send({ email: "bob@example.com", name: "Bob", password: "password123" });

    const bobList = await bob.get("/api/transactions");
    expect(bobList.body.total).toBe(0);

    const aliceList = await alice.get("/api/transactions");
    const aliceTx = aliceList.body.items[0];

    const stolenUpdate = await bob
      .put(`/api/transactions/${aliceTx._id}`)
      .send({ amount: 1 });
    expect(stolenUpdate.status).toBe(404);

    const stolenDelete = await bob.delete(`/api/transactions/${aliceTx._id}`);
    expect(stolenDelete.status).toBe(404);
  });

  it("blocks deleting a category that is in use", async () => {
    const categories = await categoriesOf(alice);
    const salary = categories.find((c) => c.name === "Salary")!;
    const res = await alice.delete(`/api/categories/${salary._id}`);
    expect(res.status).toBe(409);
  });
});

describe("moving transactions through a spreadsheet", () => {
  const trader = request.agent(app);
  const email = "sheets@example.com";

  const sheetFrom = async (rows: (string | number | Date)[][]) => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet(SHEET_NAME);
    sheet.addRow([...HEADERS]);
    for (const row of rows) sheet.addRow(row);
    return Buffer.from(await workbook.xlsx.writeBuffer());
  };

  const readSheet = async (body: Buffer) => {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(body as unknown as ArrayBuffer);
    const sheet = workbook.getWorksheet(SHEET_NAME)!;
    const rows: unknown[][] = [];
    sheet.eachRow((row, n) => {
      if (n === 1) return;
      rows.push(HEADERS.map((_, i) => row.getCell(i + 1).value));
    });
    return { header: HEADERS.map((_, i) => sheet.getRow(1).getCell(i + 1).value), rows };
  };

  it("sets up an account with two transactions", async () => {
    await trader
      .post("/api/auth/register")
      .send({ email, name: "Sheets", password: "password123" });

    const categories = await categoriesOf(trader);
    const salary = categories.find((c) => c.name === "Salary")!;
    const food = categories.find((c) => c.name === "Food & drink")!;

    await trader.post("/api/transactions").send({
      type: "income",
      amount: 9_000_000,
      categoryId: salary._id,
      note: "July payroll",
      date: "2026-07-25",
    });
    await trader.post("/api/transactions").send({
      type: "expense",
      amount: 250_000,
      categoryId: food._id,
      date: "2026-08-02",
    });
  });

  it("exports a workbook holding those rows, oldest first", async () => {
    const res = await trader.get("/api/transactions/export").buffer().parse((r, cb) => {
      const chunks: Buffer[] = [];
      r.on("data", (c: Buffer) => chunks.push(c));
      r.on("end", () => cb(null, Buffer.concat(chunks)));
    });

    expect(res.status).toBe(200);
    expect(res.headers["content-disposition"]).toContain("ensyena-transactions-");

    const { header, rows } = await readSheet(res.body as Buffer);
    expect(header).toEqual([...HEADERS]);
    expect(rows).toHaveLength(2);
    expect(rows[0][1]).toBe("income");
    expect(rows[0][2]).toBe("Salary");
    expect(rows[0][4]).toBe(9_000_000);
    // A number, not text, so the file can be summed on arrival.
    expect(typeof rows[1][4]).toBe("number");
  });

  it("honours the same filters as the list", async () => {
    const res = await trader
      .get("/api/transactions/export?type=expense")
      .buffer()
      .parse((r, cb) => {
        const chunks: Buffer[] = [];
        r.on("data", (c: Buffer) => chunks.push(c));
        r.on("end", () => cb(null, Buffer.concat(chunks)));
      });

    const { rows } = await readSheet(res.body as Buffer);
    expect(rows).toHaveLength(1);
    expect(rows[0][2]).toBe("Food & drink");
  });

  it("writes nothing when a row is wrong, and says which row", async () => {
    const before = await trader.get("/api/stats/summary");

    const file = await sheetFrom([
      [new Date("2026-08-03"), "expense", "Transport", "Taxi", 120_000],
      [new Date("2026-08-04"), "spending", "Transport", "Bus", 15_000],
      [new Date("2026-08-05"), "expense", "Transport", "Fuel", -50],
    ]);

    const res = await trader
      .post("/api/transactions/import")
      .attach("file", file, "transactions.xlsx");

    expect(res.status).toBe(422);
    expect(res.body.problems.map((p: { row: number }) => p.row)).toEqual([3, 4]);
    expect(res.body.problems[0].problem).toContain("income or expense");
    expect(res.body.problems[1].problem).toContain("greater than zero");

    // Not even the sound first row was written.
    const after = await trader.get("/api/stats/summary");
    expect(after.body.transactions).toBe(before.body.transactions);
  });

  it("refuses a file whose header does not match", async () => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet(SHEET_NAME);
    sheet.addRow(["When", "Kind", "Bucket", "Memo", "Total"]);
    sheet.addRow([new Date("2026-08-03"), "expense", "Transport", "Taxi", 120_000]);
    const file = Buffer.from(await workbook.xlsx.writeBuffer());

    const res = await trader
      .post("/api/transactions/import")
      .attach("file", file, "wrong.xlsx");

    expect(res.status).toBe(422);
    expect(res.body.problems[0].problem).toContain("Date, Type, Category, Note, Amount (IDR)");
  });

  it("imports a sound file and creates the categories it mentions", async () => {
    const file = await sheetFrom([
      [new Date("2026-08-03"), "expense", "Transport", "Taxi", 120_000],
      [new Date("2026-08-06"), "income", "Freelance", "Logo work", 2_500_000],
    ]);

    const res = await trader
      .post("/api/transactions/import")
      .attach("file", file, "transactions.xlsx");

    expect(res.status).toBe(201);
    expect(res.body.imported).toBe(2);
    expect(res.body.categoriesCreated).toEqual(["Freelance"]);

    const summary = await trader.get("/api/stats/summary");
    expect(summary.body.transactions).toBe(4);
    expect(summary.body.income).toBe(11_500_000);

    const categories = await categoriesOf(trader);
    const freelance = categories.find((c) => c.name === "Freelance");
    expect(freelance?.type).toBe("income");
  });

  it("survives the round trip: export, re-import, same figures twice over", async () => {
    const exported = await trader.get("/api/transactions/export").buffer().parse((r, cb) => {
      const chunks: Buffer[] = [];
      r.on("data", (c: Buffer) => chunks.push(c));
      r.on("end", () => cb(null, Buffer.concat(chunks)));
    });

    const before = await trader.get("/api/stats/summary");
    const res = await trader
      .post("/api/transactions/import")
      .attach("file", exported.body as Buffer, "round-trip.xlsx");

    expect(res.status).toBe(201);
    const after = await trader.get("/api/stats/summary");
    expect(after.body.transactions).toBe(before.body.transactions * 2);
    expect(after.body.income).toBe(before.body.income * 2);
    expect(res.body.categoriesCreated).toEqual([]);
  });

  it("turns away anything that is not a spreadsheet", async () => {
    const res = await trader
      .post("/api/transactions/import")
      .attach("file", Buffer.from("date,type,amount"), "transactions.csv");
    expect(res.status).toBe(415);

    const nothing = await trader.post("/api/transactions/import");
    expect(nothing.status).toBe(400);
  });

  it("keeps one account's spreadsheet out of another's", async () => {
    const stranger = request.agent(app);
    await stranger
      .post("/api/auth/register")
      .send({ email: "stranger@example.com", name: "Stranger", password: "password123" });

    const res = await stranger.get("/api/transactions/export").buffer().parse((r, cb) => {
      const chunks: Buffer[] = [];
      r.on("data", (c: Buffer) => chunks.push(c));
      r.on("end", () => cb(null, Buffer.concat(chunks)));
    });

    const { rows } = await readSheet(res.body as Buffer);
    expect(rows).toHaveLength(0);

    expect((await request(app).get("/api/transactions/export")).status).toBe(401);
  });
});

describe("deleting an account", () => {
  const doomed = request.agent(app);

  it("reports what the account holds", async () => {
    await doomed
      .post("/api/auth/register")
      .send({ email: "doomed@example.com", name: "Doomed", password: "password123" });

    const categories = await categoriesOf(doomed);
    await doomed.post("/api/transactions").send({
      type: "expense",
      amount: 42_000,
      categoryId: categories.find((c) => c.type === "expense")!._id,
      date: "2026-08-04",
    });

    const res = await doomed.get("/api/account/summary");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ transactions: 1 });
    expect(res.body.categories).toBeGreaterThanOrEqual(10);
  });

  it("refuses a wrong password and leaves the account intact", async () => {
    const res = await doomed.delete("/api/account").send({ password: "not-my-password" });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe("That password is incorrect");

    const stillThere = await doomed.get("/api/auth/me");
    expect(stillThere.status).toBe(200);
  });

  it("requires a password at all", async () => {
    const res = await doomed.delete("/api/account").send({});
    expect(res.status).toBe(400);
  });

  it("deletes the account, its categories, and its transactions", async () => {
    const res = await doomed.delete("/api/account").send({ password: "password123" });
    expect(res.status).toBe(204);

    const signedOut = await doomed.get("/api/auth/me");
    expect(signedOut.status).toBe(401);

    const cannotSignIn = await request(app)
      .post("/api/auth/login")
      .send({ email: "doomed@example.com", password: "password123" });
    expect(cannotSignIn.status).toBe(401);

    // The email is free again, and the fresh account starts empty.
    const reused = request.agent(app);
    const reborn = await reused
      .post("/api/auth/register")
      .send({ email: "doomed@example.com", name: "New owner", password: "password123" });
    expect(reborn.status).toBe(201);

    const summary = await reused.get("/api/account/summary");
    expect(summary.body.transactions).toBe(0);
  });

  it("blocks account deletion without a session", async () => {
    const res = await request(app).delete("/api/account").send({ password: "password123" });
    expect(res.status).toBe(401);
  });
});
