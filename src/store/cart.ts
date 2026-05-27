import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';

import type { Product } from '@/types/database';

export type CartLine = {
  product: Product;
  quantity: number;
};

type CartState = {
  lines: CartLine[];
  addProduct: (product: Product) => void;
  removeProduct: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>((set, get) => ({
  lines: [],
  addProduct: (product) => {
    const lines = get().lines;
    const existing = lines.find((l) => l.product.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock_quantity) return;
      set({
        lines: lines.map((l) =>
          l.product.id === product.id
            ? { ...l, quantity: l.quantity + 1 }
            : l,
        ),
      });
      return;
    }
    if (product.stock_quantity < 1) return;
    set({ lines: [...lines, { product, quantity: 1 }] });
  },
  removeProduct: (productId) =>
    set({ lines: get().lines.filter((l) => l.product.id !== productId) }),
  setQuantity: (productId, quantity) => {
    if (quantity < 1) {
      get().removeProduct(productId);
      return;
    }
    set({
      lines: get().lines.map((l) => {
        if (l.product.id !== productId) return l;
        const capped = Math.min(quantity, l.product.stock_quantity);
        return { ...l, quantity: capped };
      }),
    });
  },
  clear: () => set({ lines: [] }),
}));

export function useCartTotals() {
  return useCartStore(
    useShallow((s) => {
      const itemCount = s.lines.reduce((n, l) => n + l.quantity, 0);
      const total = s.lines.reduce(
        (sum, l) => sum + l.product.price * l.quantity,
        0,
      );
      return { itemCount, total, lines: s.lines };
    }),
  );
}
