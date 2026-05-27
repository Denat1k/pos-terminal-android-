import { getLocalDb } from '@/db/local/database';
import { newId } from '@/db/local/id';
import type { CartLine } from '@/store/cart';
import type { Order } from '@/types/database';

type OrderRow = {
  id: string;
  cashier_id: string;
  total_amount: number;
  created_at: number;
};

function toOrder(row: OrderRow): Order {
  return {
    id: row.id,
    cashier_id: row.cashier_id,
    total_amount: row.total_amount,
    created_at: new Date(row.created_at).toISOString(),
  };
}

export const ordersRepo = {
  async listRecent(limit = 100): Promise<Order[]> {
    const db = await getLocalDb();
    const rows = await db.getAllAsync<OrderRow>(
      `SELECT id, cashier_id, total_amount, created_at
       FROM orders ORDER BY created_at DESC LIMIT ?`,
      limit,
    );
    return rows.map(toOrder);
  },

  async checkout(cashierId: string, lines: CartLine[]): Promise<void> {
    if (lines.length === 0) return;

    const db = await getLocalDb();
    const orderId = newId();
    const now = Date.now();
    const total = lines.reduce(
      (sum, l) => sum + l.product.price * l.quantity,
      0,
    );

    await db.withTransactionAsync(async () => {
      await db.runAsync(
        'INSERT INTO orders (id, cashier_id, total_amount, created_at) VALUES (?, ?, ?, ?)',
        orderId,
        cashierId,
        total,
        now,
      );

      for (const line of lines) {
        const product = await db.getFirstAsync<{ stock_quantity: number }>(
          'SELECT stock_quantity FROM products WHERE id = ?',
          line.product.id,
        );
        if (!product) throw new Error('Товар не найден');
        if (product.stock_quantity < line.quantity) {
          throw new Error('Недостаточно товара на складе');
        }

        await db.runAsync(
          `INSERT INTO order_items (id, order_id, product_id, quantity, price_at_purchase)
           VALUES (?, ?, ?, ?, ?)`,
          newId(),
          orderId,
          line.product.id,
          line.quantity,
          line.product.price,
        );

        await db.runAsync(
          'UPDATE products SET stock_quantity = stock_quantity - ?, updated_at = ? WHERE id = ?',
          line.quantity,
          now,
          line.product.id,
        );
      }
    });
  },
};
