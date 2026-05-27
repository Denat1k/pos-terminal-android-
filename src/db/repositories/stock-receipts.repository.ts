import { getLocalDb } from '@/db/local/database';
import { newId } from '@/db/local/id';
import type { StockReceipt, StockReceiptItem } from '@/types/database';

export type ReceiptLineInput = {
  productId: string;
  quantity: number;
};

export type StockReceiptWithItems = StockReceipt & {
  items: (StockReceiptItem & { product_name?: string })[];
};

type ReceiptRow = {
  id: string;
  created_by: string;
  note: string | null;
  created_at: number;
};

type ItemRow = {
  id: string;
  receipt_id: string;
  product_id: string;
  quantity: number;
  product_name: string;
};

function toReceipt(row: ReceiptRow): StockReceipt {
  return {
    id: row.id,
    created_by: row.created_by,
    note: row.note,
    created_at: new Date(row.created_at).toISOString(),
  };
}

export const stockReceiptsRepo = {
  async listWithItems(limit = 50): Promise<StockReceiptWithItems[]> {
    const db = await getLocalDb();
    const receipts = await db.getAllAsync<ReceiptRow>(
      `SELECT id, created_by, note, created_at
       FROM stock_receipts ORDER BY created_at DESC LIMIT ?`,
      limit,
    );

    if (!receipts.length) return [];

    const result: StockReceiptWithItems[] = [];

    for (const receipt of receipts) {
      const items = await db.getAllAsync<ItemRow>(
        `SELECT sri.id, sri.receipt_id, sri.product_id, sri.quantity, p.name as product_name
         FROM stock_receipt_items sri
         JOIN products p ON p.id = sri.product_id
         WHERE sri.receipt_id = ?`,
        receipt.id,
      );

      result.push({
        ...toReceipt(receipt),
        items: items.map((i) => ({
          id: i.id,
          receipt_id: i.receipt_id,
          product_id: i.product_id,
          quantity: i.quantity,
          product_name: i.product_name,
        })),
      });
    }

    return result;
  },

  async create(
    createdBy: string,
    lines: ReceiptLineInput[],
    note?: string,
  ): Promise<void> {
    if (lines.length === 0) return;

    const db = await getLocalDb();
    const receiptId = newId();
    const now = Date.now();

    await db.withTransactionAsync(async () => {
      await db.runAsync(
        'INSERT INTO stock_receipts (id, created_by, note, created_at) VALUES (?, ?, ?, ?)',
        receiptId,
        createdBy,
        note?.trim() || null,
        now,
      );

      for (const line of lines) {
        const product = await db.getFirstAsync<{ id: string }>(
          'SELECT id FROM products WHERE id = ?',
          line.productId,
        );
        if (!product) throw new Error('Товар не найден');

        await db.runAsync(
          `INSERT INTO stock_receipt_items (id, receipt_id, product_id, quantity)
           VALUES (?, ?, ?, ?)`,
          newId(),
          receiptId,
          line.productId,
          line.quantity,
        );

        await db.runAsync(
          'UPDATE products SET stock_quantity = stock_quantity + ?, updated_at = ? WHERE id = ?',
          line.quantity,
          now,
          line.productId,
        );
      }
    });
  },
};
