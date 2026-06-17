import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { StorePlan } from "@/lib/plans";

export type User = {
  id: number;
  email: string;
  passwordHash: string;
  stripeCustomerId: string | null;
  createdAt: string;
};

export type OrderStatus = "pending" | "paid" | "fulfilled" | "fulfillment_failed";

export type StoreOrder = {
  id: number;
  userId: number;
  planId: string;
  planSnapshot: string;
  status: OrderStatus;
  amountCents: number;
  currency: string;
  stripeSessionId: string | null;
  stripePaymentIntentId: string | null;
  clientEmail: string | null;
  subId: string | null;
  subscriptionUrl: string | null;
  directLinksJson: string | null;
  trafficUp: number | null;
  trafficDown: number | null;
  trafficTotal: number | null;
  expiresAt: number | null;
  errorMessage: string | null;
  createdAt: string;
  paidAt: string | null;
  fulfilledAt: string | null;
  updatedAt: string;
};

let db: DatabaseSync | null = null;

export function getDb() {
  if (!db) {
    const databasePath = process.env.STORE_DATABASE_PATH || join(process.cwd(), ".data", "store.sqlite");
    mkdirSync(dirname(databasePath), { recursive: true });
    db = new DatabaseSync(databasePath);
    db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        passwordHash TEXT NOT NULL,
        stripeCustomerId TEXT,
        createdAt TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER NOT NULL,
        planId TEXT NOT NULL,
        planSnapshot TEXT NOT NULL,
        status TEXT NOT NULL,
        amountCents INTEGER NOT NULL,
        currency TEXT NOT NULL,
        stripeSessionId TEXT UNIQUE,
        stripePaymentIntentId TEXT,
        clientEmail TEXT,
        subId TEXT,
        subscriptionUrl TEXT,
        directLinksJson TEXT,
        trafficUp INTEGER,
        trafficDown INTEGER,
        trafficTotal INTEGER,
        expiresAt INTEGER,
        errorMessage TEXT,
        createdAt TEXT NOT NULL,
        paidAt TEXT,
        fulfilledAt TEXT,
        updatedAt TEXT NOT NULL,
        FOREIGN KEY (userId) REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS plans (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        trafficGb INTEGER NOT NULL,
        days INTEGER NOT NULL,
        priceCents INTEGER NOT NULL,
        currency TEXT NOT NULL,
        limitIp INTEGER NOT NULL,
        inboundIdsJson TEXT,
        featuresJson TEXT NOT NULL,
        isActive INTEGER NOT NULL DEFAULT 1,
        sortOrder INTEGER NOT NULL DEFAULT 0,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(userId);
      CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
      CREATE INDEX IF NOT EXISTS idx_plans_active_sort ON plans(isActive, sortOrder);
    `);
  }

  return db;
}

function nowIso() {
  return new Date().toISOString();
}

function userFromRow(row: unknown): User | null {
  return row ? (row as User) : null;
}

function orderFromRow(row: unknown): StoreOrder | null {
  return row ? (row as StoreOrder) : null;
}

export function createUser(email: string, passwordHash: string): User {
  const createdAt = nowIso();
  const result = getDb()
    .prepare("INSERT INTO users (email, passwordHash, createdAt) VALUES (?, ?, ?)")
    .run(email, passwordHash, createdAt);

  return getUserById(Number(result.lastInsertRowid))!;
}

export function getUserByEmail(email: string): User | null {
  return userFromRow(getDb().prepare("SELECT * FROM users WHERE email = ?").get(email));
}

export function getUserById(id: number): User | null {
  return userFromRow(getDb().prepare("SELECT * FROM users WHERE id = ?").get(id));
}

export function updateUserStripeCustomer(userId: number, stripeCustomerId: string): void {
  getDb()
    .prepare("UPDATE users SET stripeCustomerId = ? WHERE id = ?")
    .run(stripeCustomerId, userId);
}

export function createOrder(userId: number, plan: StorePlan): StoreOrder {
  const createdAt = nowIso();
  const result = getDb()
    .prepare(
      `INSERT INTO orders (
        userId, planId, planSnapshot, status, amountCents, currency, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      userId,
      plan.id,
      JSON.stringify(plan),
      "pending",
      plan.priceCents,
      plan.currency,
      createdAt,
      createdAt,
    );

  return getOrderById(Number(result.lastInsertRowid))!;
}

export function getOrderById(orderId: number): StoreOrder | null {
  return orderFromRow(getDb().prepare("SELECT * FROM orders WHERE id = ?").get(orderId));
}

export function getOrderByStripeSession(stripeSessionId: string): StoreOrder | null {
  return orderFromRow(
    getDb().prepare("SELECT * FROM orders WHERE stripeSessionId = ?").get(stripeSessionId),
  );
}

export function listOrdersForUser(userId: number): StoreOrder[] {
  return getDb()
    .prepare("SELECT * FROM orders WHERE userId = ? ORDER BY createdAt DESC")
    .all(userId) as StoreOrder[];
}

export function attachStripeSession(orderId: number, stripeSessionId: string): void {
  getDb()
    .prepare("UPDATE orders SET stripeSessionId = ?, updatedAt = ? WHERE id = ?")
    .run(stripeSessionId, nowIso(), orderId);
}

export function markOrderPaid(orderId: number, stripePaymentIntentId: string | null): void {
  const paidAt = nowIso();
  getDb()
    .prepare(
      `UPDATE orders
       SET status = CASE WHEN status = 'fulfilled' THEN status ELSE 'paid' END,
           stripePaymentIntentId = COALESCE(?, stripePaymentIntentId),
           paidAt = COALESCE(paidAt, ?),
           updatedAt = ?
       WHERE id = ?`,
    )
    .run(stripePaymentIntentId, paidAt, paidAt, orderId);
}

export function setOrderProvisioning(orderId: number, clientEmail: string, subId: string): void {
  getDb()
    .prepare(
      `UPDATE orders
       SET clientEmail = COALESCE(clientEmail, ?),
           subId = COALESCE(subId, ?),
           updatedAt = ?
       WHERE id = ?`,
    )
    .run(clientEmail, subId, nowIso(), orderId);
}

export function markOrderFulfilled(input: {
  orderId: number;
  clientEmail: string;
  subId: string;
  subscriptionUrl: string;
  directLinks: string[];
  expiresAt: number;
  trafficTotal: number;
}): void {
  const fulfilledAt = nowIso();
  getDb()
    .prepare(
      `UPDATE orders
       SET status = 'fulfilled',
           clientEmail = ?,
           subId = ?,
           subscriptionUrl = ?,
           directLinksJson = ?,
           expiresAt = ?,
           trafficTotal = ?,
           errorMessage = NULL,
           fulfilledAt = COALESCE(fulfilledAt, ?),
           updatedAt = ?
       WHERE id = ?`,
    )
    .run(
      input.clientEmail,
      input.subId,
      input.subscriptionUrl,
      JSON.stringify(input.directLinks),
      input.expiresAt,
      input.trafficTotal,
      fulfilledAt,
      fulfilledAt,
      input.orderId,
    );
}

export function markOrderFulfillmentFailed(orderId: number, message: string): void {
  getDb()
    .prepare(
      `UPDATE orders
       SET status = 'fulfillment_failed',
           errorMessage = ?,
           updatedAt = ?
       WHERE id = ?`,
    )
    .run(message.slice(0, 500), nowIso(), orderId);
}

export function updateOrderTraffic(input: {
  orderId: number;
  up: number;
  down: number;
  total: number;
  expiresAt: number;
}): void {
  getDb()
    .prepare(
      `UPDATE orders
       SET trafficUp = ?,
           trafficDown = ?,
           trafficTotal = ?,
           expiresAt = ?,
           updatedAt = ?
       WHERE id = ?`,
    )
    .run(input.up, input.down, input.total, input.expiresAt, nowIso(), input.orderId);
}
