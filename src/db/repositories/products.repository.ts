import { getLocalDb } from '@/db/local/database';
import { newId } from '@/db/local/id';
import type { Product } from '@/types/database';

type ProductRow = {
  id: string;
  name: string;
  price: number;
  stock_quantity: number;
};

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    price: row.price,
    stock_quantity: row.stock_quantity,
  };
}

export const productsRepo = {
  async list(): Promise<Product[]> {
    const db = await getLocalDb();
    const rows = await db.getAllAsync<ProductRow>(
      'SELECT id, name, price, stock_quantity FROM products ORDER BY name COLLATE NOCASE',
    );
    return rows.map(toProduct);
  },

  async create(input: Omit<Product, 'id'>): Promise<void> {
    const db = await getLocalDb();
    await db.runAsync(
      'INSERT INTO products (id, name, price, stock_quantity, updated_at) VALUES (?, ?, ?, ?, ?)',
      newId(),
      input.name,
      input.price,
      input.stock_quantity,
      Date.now(),
    );
  },

  async update(id: string, patch: Partial<Omit<Product, 'id'>>): Promise<void> {
    const db = await getLocalDb();
    const current = await db.getFirstAsync<ProductRow>(
      'SELECT id, name, price, stock_quantity FROM products WHERE id = ?',
      id,
    );
    if (!current) throw new Error('Товар не найден');

    await db.runAsync(
      `UPDATE products SET name = ?, price = ?, stock_quantity = ?, updated_at = ?
       WHERE id = ?`,
      patch.name ?? current.name,
      patch.price ?? current.price,
      patch.stock_quantity ?? current.stock_quantity,
      Date.now(),
      id,
    );
  },

  async remove(id: string): Promise<void> {
    const db = await getLocalDb();
    await db.runAsync('DELETE FROM products WHERE id = ?', id);
  },

  async patchStock(deltas: { productId: string; delta: number }[]): Promise<void> {
    if (deltas.length === 0) return;
    const db = await getLocalDb();
    const now = Date.now();

    await db.withTransactionAsync(async () => {
      for (const { productId, delta } of deltas) {
        await db.runAsync(
          `UPDATE products
           SET stock_quantity = MAX(0, stock_quantity + ?), updated_at = ?
           WHERE id = ?`,
          delta,
          now,
          productId,
        );
      }
    });
  },
};
