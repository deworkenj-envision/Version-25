import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export type UserRole = "customer" | "admin";
export type UserRecord = { id: string; name: string; email: string; passwordHash: string; role: UserRole; createdAt: string };
export type DesignVersion = { id: string; createdAt: string; label: string; svg: string; previewDataUrl?: string };
export type AssetRecord = { id: string; name: string; dataUrl: string; kind: "logo" | "image"; createdAt: string; userId: string };
export type DesignRecord = { id: string; userId: string; name: string; product: string; prompt: string; svg: string; previewDataUrl?: string; palette: string[]; assetId?: string; createdAt: string; updatedAt: string; versions: DesignVersion[] };
export type QuoteRecord = { id: string; userId: string; product: string; quantity: number; total: number; turnaround: string; createdAt: string };
export type OrderStatus = "Awaiting Artwork" | "Pending Payment" | "Paid" | "In Production" | "Quality Check" | "Shipped" | "Canceled";
export type OrderRecord = {
  id: string;
  userId: string;
  product: string;
  total: number;
  status: OrderStatus;
  eta: string;
  designId?: string;
  customer?: string;
  shippingMethod?: string;
  paymentMethod?: string;
  address?: string;
  createdAt: string;
  stripeCheckoutSessionId?: string;
  stripePaymentIntentId?: string;
};
export type SessionRecord = { token: string; userId: string; createdAt: string };
type Database = { users: UserRecord[]; sessions: SessionRecord[]; quotes: QuoteRecord[]; orders: OrderRecord[]; assets: AssetRecord[]; designs: DesignRecord[] };

type TableName = keyof Database;

type PublicUser = { id: string; name: string; email: string; role: UserRole; createdAt: string };

const mem = globalThis as unknown as { __plxDb?: Database; __plxSeeded?: boolean };
const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const canUseRemote = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

function scryptHash(password: string, salt = crypto.randomBytes(16).toString("hex")) {
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

function verifyScrypt(password: string, passwordHash: string) {
  const [kind, salt, digest] = passwordHash.split(":");
  if (kind !== "scrypt" || !salt || !digest) return false;
  const candidate = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(candidate, "hex"), Buffer.from(digest, "hex"));
}

function legacyHash(password: string) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

export function verifyPassword(password: string, passwordHash: string) {
  if (passwordHash.startsWith("scrypt:")) return verifyScrypt(password, passwordHash);
  return legacyHash(password) === passwordHash;
}

function seedDatabase(): Database {
  const now = new Date().toISOString();
  const adminId = "user-admin";
  const customerId = "user-demo";
  return {
    users: [
      { id: adminId, name: "Admin", email: "admin@envisiondirect.net", passwordHash: scryptHash("admin123"), role: "admin", createdAt: now },
      { id: customerId, name: "John", email: "john@envisiondirect.net", passwordHash: scryptHash("demo1234"), role: "customer", createdAt: now },
    ],
    sessions: [],
    quotes: [],
    orders: [
      { id: "PLX-2048", userId: customerId, product: "Luxury Business Cards", status: "In Production", total: 128, eta: "Apr 1", designId: "seed-1", customer: "Envision Direct", createdAt: now },
      { id: "PLX-2051", userId: customerId, product: "Real Estate Flyers", status: "Shipped", total: 212.5, eta: "Mar 30", designId: "seed-2", customer: "Lakeview Realty", createdAt: now },
      { id: "PLX-2055", userId: customerId, product: "Vinyl Banner", status: "Awaiting Artwork", total: 89, eta: "Apr 3", customer: "Apex Legal", createdAt: now },
    ],
    assets: [],
    designs: [],
  };
}

function canWrite() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(path.join(DATA_DIR, ".touch"), "ok");
    fs.unlinkSync(path.join(DATA_DIR, ".touch"));
    return true;
  } catch {
    return false;
  }
}

function readDb(): Database {
  if (mem.__plxDb) return mem.__plxDb;
  const seeded = seedDatabase();
  if (fs.existsSync(DB_PATH)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DB_PATH, "utf8")) as Database;
      mem.__plxDb = parsed;
      return parsed;
    } catch {}
  }
  mem.__plxDb = seeded;
  if (canWrite()) fs.writeFileSync(DB_PATH, JSON.stringify(seeded, null, 2));
  return seeded;
}

function writeDb(db: Database) {
  mem.__plxDb = db;
  if (canWrite()) fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

async function supabase<T>(pathname: string, init: RequestInit = {}) {
  const url = `${SUPABASE_URL.replace(/\/$/, "")}/rest/v1/${pathname}`;
  const headers = new Headers(init.headers || {});
  headers.set("apikey", SUPABASE_SERVICE_ROLE_KEY);
  headers.set("Authorization", `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`);
  headers.set("Content-Type", "application/json");
  if (!headers.has("Prefer")) headers.set("Prefer", "return=representation");
  const response = await fetch(url, { ...init, headers, cache: "no-store" });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Supabase request failed (${response.status}): ${body}`);
  }
  const text = await response.text();
  return (text ? JSON.parse(text) : null) as T;
}

async function remoteList<K extends TableName>(table: K, query = "select=*") {
  return supabase<Database[K]>(`${table}?${query}`);
}

async function remoteInsert<K extends TableName>(table: K, row: Database[K][number]) {
  const result = await supabase<Database[K]>(table, { method: "POST", body: JSON.stringify(row) });
  return result[0] as Database[K][number];
}

async function remoteUpsert<K extends TableName>(table: K, row: Database[K][number]) {
  const result = await supabase<Database[K]>(table, {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify(row),
  });
  return result[0] as Database[K][number];
}

async function remoteDelete(table: TableName, filter: string) {
  await supabase<unknown>(`${table}?${filter}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
}

async function ensureRemoteSeed() {
  if (!canUseRemote || mem.__plxSeeded) return;
  const users = await remoteList("users", "select=id&limit=1");
  if (users.length === 0) {
    const seeded = seedDatabase();
    for (const user of seeded.users) await remoteInsert("users", user);
    for (const order of seeded.orders) await remoteInsert("orders", order);
  }
  mem.__plxSeeded = true;
}

export const createId = (prefix: string) => `${prefix}-${crypto.randomBytes(6).toString("hex")}`;
export const sanitizeUser = (user: UserRecord): PublicUser => ({ id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt });

export async function createUser(input: { name: string; email: string; password: string; role?: UserRole }) {
  const email = input.email.trim().toLowerCase();
  if (canUseRemote) {
    await ensureRemoteSeed();
    const existing = await remoteList("users", `select=*&email=eq.${encodeURIComponent(email)}&limit=1`);
    if (existing.length > 0) throw new Error("An account with that email already exists.");
    const user: UserRecord = {
      id: createId("user"),
      name: input.name.trim() || "Customer",
      email,
      passwordHash: scryptHash(input.password),
      role: input.role ?? "customer",
      createdAt: new Date().toISOString(),
    };
    await remoteInsert("users", user);
    return sanitizeUser(user);
  }
  const db = readDb();
  if (db.users.some((u) => u.email === email)) throw new Error("An account with that email already exists.");
  const user: UserRecord = { id: createId("user"), name: input.name.trim() || "Customer", email, passwordHash: scryptHash(input.password), role: input.role ?? "customer", createdAt: new Date().toISOString() };
  db.users.unshift(user);
  writeDb(db);
  return sanitizeUser(user);
}

export async function findUserByEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  if (canUseRemote) {
    await ensureRemoteSeed();
    const users = await remoteList("users", `select=*&email=eq.${encodeURIComponent(normalized)}&limit=1`);
    return users[0] ?? null;
  }
  return readDb().users.find((u) => u.email === normalized) ?? null;
}

export async function getUserById(id: string) {
  if (canUseRemote) {
    await ensureRemoteSeed();
    const users = await remoteList("users", `select=*&id=eq.${encodeURIComponent(id)}&limit=1`);
    return users[0] ?? null;
  }
  return readDb().users.find((u) => u.id === id) ?? null;
}

export async function createSession(userId: string) {
  const session: SessionRecord = { token: crypto.randomBytes(24).toString("hex"), userId, createdAt: new Date().toISOString() };
  if (canUseRemote) {
    await ensureRemoteSeed();
    const prior = await remoteList("sessions", `select=token&userId=eq.${encodeURIComponent(userId)}`);
    for (const item of prior) await remoteDelete("sessions", `token=eq.${encodeURIComponent(item.token)}`);
    await remoteInsert("sessions", session);
    return session;
  }
  const db = readDb();
  db.sessions = [session, ...db.sessions.filter((s) => s.userId !== userId)].slice(0, 100);
  writeDb(db);
  return session;
}

export async function getUserForToken(token: string) {
  if (canUseRemote) {
    await ensureRemoteSeed();
    const sessions = await remoteList("sessions", `select=*&token=eq.${encodeURIComponent(token)}&limit=1`);
    const session = sessions[0];
    if (!session) return null;
    const user = await getUserById(session.userId);
    return user ? sanitizeUser(user) : null;
  }
  const db = readDb();
  const session = db.sessions.find((s) => s.token === token);
  if (!session) return null;
  const user = db.users.find((u) => u.id === session.userId);
  return user ? sanitizeUser(user) : null;
}

export async function deleteSession(token: string) {
  if (canUseRemote) {
    await remoteDelete("sessions", `token=eq.${encodeURIComponent(token)}`);
    return;
  }
  const db = readDb();
  db.sessions = db.sessions.filter((s) => s.token !== token);
  writeDb(db);
}

export async function listQuotes(userId: string) {
  if (canUseRemote) {
    await ensureRemoteSeed();
    const items = await remoteList("quotes", `select=*&userId=eq.${encodeURIComponent(userId)}&order=createdAt.desc`);
    return items as QuoteRecord[];
  }
  return readDb().quotes.filter((q) => q.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function saveQuote(input: Omit<QuoteRecord, "id" | "createdAt"> & { id?: string }) {
  const quote: QuoteRecord = { ...input, id: input.id ?? createId("Q"), createdAt: new Date().toISOString() };
  if (canUseRemote) {
    await ensureRemoteSeed();
    return remoteUpsert("quotes", quote);
  }
  const db = readDb();
  db.quotes = [quote, ...db.quotes.filter((q) => q.id !== quote.id)].slice(0, 100);
  writeDb(db);
  return quote;
}

export async function listOrders(userId?: string) {
  if (canUseRemote) {
    await ensureRemoteSeed();
    const filter = userId ? `&userId=eq.${encodeURIComponent(userId)}` : "";
    const items = await remoteList("orders", `select=*&order=createdAt.desc${filter}`);
    return items as OrderRecord[];
  }
  const items = userId ? readDb().orders.filter((o) => o.userId === userId) : readDb().orders;
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createOrder(input: Omit<OrderRecord, "id" | "createdAt"> & { id?: string }) {
  const order: OrderRecord = { ...input, id: input.id ?? `PLX-${Date.now().toString().slice(-6)}`, createdAt: new Date().toISOString() };
  if (canUseRemote) {
    await ensureRemoteSeed();
    return remoteUpsert("orders", order);
  }
  const db = readDb();
  db.orders = [order, ...db.orders.filter((o) => o.id !== order.id)].slice(0, 200);
  writeDb(db);
  return order;
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  if (canUseRemote) {
    const orders = await remoteList("orders", `select=*&id=eq.${encodeURIComponent(orderId)}&limit=1`);
    const current = orders[0];
    if (!current) return null;
    return remoteUpsert("orders", { ...current, status });
  }
  const db = readDb();
  db.orders = db.orders.map((o) => (o.id === orderId ? { ...o, status } : o));
  writeDb(db);
  return db.orders.find((o) => o.id === orderId) ?? null;
}

export async function attachStripeSessionToOrder(orderId: string, sessionId: string) {
  if (canUseRemote) {
    const orders = await remoteList("orders", `select=*&id=eq.${encodeURIComponent(orderId)}&limit=1`);
    const current = orders[0];
    if (!current) return null;
    return remoteUpsert("orders", { ...current, stripeCheckoutSessionId: sessionId });
  }
  const db = readDb();
  db.orders = db.orders.map((o) => (o.id === orderId ? { ...o, stripeCheckoutSessionId: sessionId } : o));
  writeDb(db);
  return db.orders.find((o) => o.id === orderId) ?? null;
}

export async function markOrderPaidByStripeSession(sessionId: string, paymentIntentId?: string) {
  if (canUseRemote) {
    const orders = await remoteList("orders", `select=*&stripeCheckoutSessionId=eq.${encodeURIComponent(sessionId)}&limit=1`);
    const current = orders[0];
    if (!current) return null;
    return remoteUpsert("orders", { ...current, status: "Paid", stripePaymentIntentId: paymentIntentId });
  }
  const db = readDb();
  db.orders = db.orders.map((o) => (o.stripeCheckoutSessionId === sessionId ? { ...o, status: "Paid", stripePaymentIntentId: paymentIntentId } : o));
  writeDb(db);
  return db.orders.find((o) => o.stripeCheckoutSessionId === sessionId) ?? null;
}

export async function cancelOrderByStripeSession(sessionId: string) {
  if (canUseRemote) {
    const orders = await remoteList("orders", `select=*&stripeCheckoutSessionId=eq.${encodeURIComponent(sessionId)}&limit=1`);
    const current = orders[0];
    if (!current) return null;
    return remoteUpsert("orders", { ...current, status: "Canceled" });
  }
  const db = readDb();
  db.orders = db.orders.map((o) => (o.stripeCheckoutSessionId === sessionId ? { ...o, status: "Canceled" } : o));
  writeDb(db);
  return db.orders.find((o) => o.stripeCheckoutSessionId === sessionId) ?? null;
}

export async function listAssets(userId: string) {
  if (canUseRemote) {
    await ensureRemoteSeed();
    const items = await remoteList("assets", `select=*&userId=eq.${encodeURIComponent(userId)}&order=createdAt.desc`);
    return items as AssetRecord[];
  }
  return readDb().assets.filter((a) => a.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function saveAsset(input: Omit<AssetRecord, "id" | "createdAt"> & { id?: string }) {
  const asset: AssetRecord = { ...input, id: input.id ?? createId("asset"), createdAt: new Date().toISOString() };
  if (canUseRemote) {
    await ensureRemoteSeed();
    return remoteUpsert("assets", asset);
  }
  const db = readDb();
  db.assets = [asset, ...db.assets.filter((a) => a.id !== asset.id)].slice(0, 200);
  writeDb(db);
  return asset;
}

export async function deleteAssetById(userId: string, assetId: string) {
  if (canUseRemote) {
    await remoteDelete("assets", `id=eq.${encodeURIComponent(assetId)}&userId=eq.${encodeURIComponent(userId)}`);
    return;
  }
  const db = readDb();
  db.assets = db.assets.filter((a) => !(a.userId === userId && a.id === assetId));
  writeDb(db);
}

export async function listDesigns(userId: string) {
  if (canUseRemote) {
    await ensureRemoteSeed();
    const items = await remoteList("designs", `select=*&userId=eq.${encodeURIComponent(userId)}&order=updatedAt.desc`);
    return items as DesignRecord[];
  }
  return readDb().designs.filter((d) => d.userId === userId).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function listAllDesigns() {
  if (canUseRemote) {
    await ensureRemoteSeed();
    const items = await remoteList("designs", `select=*&order=updatedAt.desc`);
    return items as DesignRecord[];
  }
  return readDb().designs.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function saveDesign(input: Omit<DesignRecord, "id" | "createdAt" | "updatedAt"> & { id?: string }) {
  const now = new Date().toISOString();
  const design: DesignRecord = { ...input, id: input.id ?? createId("design"), createdAt: now, updatedAt: now };
  if (canUseRemote) {
    await ensureRemoteSeed();
    return remoteUpsert("designs", design);
  }
  const db = readDb();
  db.designs = [design, ...db.designs.filter((d) => d.id !== design.id)].slice(0, 200);
  writeDb(db);
  return design;
}

export async function updateDesign(input: DesignRecord) {
  const design: DesignRecord = { ...input, updatedAt: new Date().toISOString() };
  if (canUseRemote) {
    await ensureRemoteSeed();
    return remoteUpsert("designs", design);
  }
  const db = readDb();
  db.designs = [design, ...db.designs.filter((d) => d.id !== design.id)].slice(0, 200);
  writeDb(db);
  return design;
}

export async function deleteDesignById(userId: string, designId: string) {
  if (canUseRemote) {
    await remoteDelete("designs", `id=eq.${encodeURIComponent(designId)}&userId=eq.${encodeURIComponent(userId)}`);
    return;
  }
  const db = readDb();
  db.designs = db.designs.filter((d) => !(d.userId === userId && d.id === designId));
  writeDb(db);
}

export async function duplicateDesignById(userId: string, designId: string) {
  const source = (await listDesigns(userId)).find((d) => d.id === designId);
  if (!source) return null;
  const now = new Date().toISOString();
  return saveDesign({
    ...source,
    id: createId("design"),
    name: `${source.name} Copy`,
    versions: source.versions.map((v, i) => ({ ...v, id: `${v.id}-copy-${i}`, createdAt: now })),
  });
}

export async function getAdminStats() {
  const orders = await listOrders();
  const designs = canUseRemote ? await listAllDesigns() : readDb().designs;
  return {
    revenue: orders.reduce((sum, o) => sum + o.total, 0),
    productionCount: orders.filter((o) => o.status === "In Production").length,
    blockedCount: orders.filter((o) => o.status === "Awaiting Artwork").length,
    designCount: designs.length,
  };
}

export const isRemoteStoreEnabled = () => canUseRemote;
