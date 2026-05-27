import type { QueryClient } from '@tanstack/react-query';

import { productsRepo } from '@/db/repositories/products.repository';
import { productsQueryKey } from '@/hooks/use-products';
import type { Product } from '@/types/database';

export function patchProductsStock(
  qc: QueryClient,
  deltas: { productId: string; delta: number }[],
): void {
  if (deltas.length === 0) return;

  qc.setQueryData<Product[]>(productsQueryKey, (prev) => {
    if (!prev) return prev;
    return prev.map((p) => {
      const d = deltas.find((x) => x.productId === p.id);
      if (!d) return p;
      return {
        ...p,
        stock_quantity: Math.max(0, p.stock_quantity + d.delta),
      };
    });
  });

  void productsRepo.patchStock(deltas);
}
