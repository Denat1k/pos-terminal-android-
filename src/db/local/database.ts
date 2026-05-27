import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import { hashPassword, newSalt } from '@/db/local/password';
import { newId } from '@/db/local/id';

let dbPromise: Promise<SQLiteDatabase> | null = null;

const DEFAULT_ADMIN_EMAIL = 'admin@everest.ru';
const DEFAULT_ADMIN_PASSWORD = 'admin123';

async function seedDefaultAdmin(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM users',
  );
  if ((row?.count ?? 0) > 0) return;

  const salt = newSalt();
  const passwordHash = await hashPassword(DEFAULT_ADMIN_PASSWORD, salt);
  const id = newId();
  const now = Date.now();

  await db.runAsync(
    `INSERT INTO users (id, email, password_hash, password_salt, role, created_at)
     VALUES (?, ?, ?, ?, 'admin', ?)`,
    id,
    DEFAULT_ADMIN_EMAIL,
    passwordHash,
    salt,
    now,
  );

  await db.runAsync(
    `INSERT INTO products (id, name, price, stock_quantity, updated_at) VALUES
     (?, 'Кофе латте', 250, 50, ?),
     (?, 'Капучино', 230, 40, ?),
     (?, 'Круассан', 120, 30, ?)`,
    newId(),
    now,
    newId(),
    now,
    newId(),
    now,
  );
}

export async function getLocalDb(): Promise<SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await openDatabaseAsync('everest_pos.db');
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY NOT NULL,
          email TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          password_salt TEXT NOT NULL,
          role TEXT NOT NULL CHECK (role IN ('admin', 'cashier')),
          created_at INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS products (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          price REAL NOT NULL,
          stock_quantity INTEGER NOT NULL,
          updated_at INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS orders (
          id TEXT PRIMARY KEY NOT NULL,
          cashier_id TEXT NOT NULL REFERENCES users (id),
          total_amount REAL NOT NULL,
          created_at INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS order_items (
          id TEXT PRIMARY KEY NOT NULL,
          order_id TEXT NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
          product_id TEXT NOT NULL REFERENCES products (id),
          quantity INTEGER NOT NULL,
          price_at_purchase REAL NOT NULL
        );

        CREATE TABLE IF NOT EXISTS stock_receipts (
          id TEXT PRIMARY KEY NOT NULL,
          created_by TEXT NOT NULL REFERENCES users (id),
          note TEXT,
          created_at INTEGER NOT NULL
        );

        CREATE TABLE IF NOT EXISTS stock_receipt_items (
          id TEXT PRIMARY KEY NOT NULL,
          receipt_id TEXT NOT NULL REFERENCES stock_receipts (id) ON DELETE CASCADE,
          product_id TEXT NOT NULL REFERENCES products (id),
          quantity INTEGER NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_products_name ON products (name);
        CREATE INDEX IF NOT EXISTS idx_orders_created ON orders (created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_receipts_created ON stock_receipts (created_at DESC);
      `);

      await seedDefaultAdmin(db);
      return db;
    })();
  }
  return dbPromise;
}

export const LOCAL_DB_HINT = {
  adminEmail: DEFAULT_ADMIN_EMAIL,
  adminPassword: DEFAULT_ADMIN_PASSWORD,
};
