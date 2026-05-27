import type { QueryClient } from '@tanstack/react-query';
import { useQueryClient } from '@tanstack/react-query';

import { ordersRepo } from '@/db/repositories/orders.repository';
import { ordersQueryKey } from '@/hooks/use-orders';
import { patchProductsStock } from '@/lib/cache-products';
import type { CartLine } from '@/store/cart';

export async function checkoutOrder(
  cashierId: string,
  lines: CartLine[],
): Promise<void> {
  return ordersRepo.checkout(cashierId, lines);
}

export function applyCheckoutToCache(qc: QueryClient, lines: CartLine[]): void {
  patchProductsStock(
    qc,
    lines.map((l) => ({
      productId: l.product.id,
      delta: -l.quantity,
    })),
  );
}

export function useAfterCheckout() {
  const qc = useQueryClient();
  return {
    onSuccess: (lines: CartLine[]) => {
      applyCheckoutToCache(qc, lines);
      void qc.invalidateQueries({
        queryKey: ordersQueryKey,
        refetchType: 'active',
      });
    },
  };
}
