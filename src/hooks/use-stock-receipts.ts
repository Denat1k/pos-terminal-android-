import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  stockReceiptsRepo,
  type ReceiptLineInput,
} from '@/db/repositories/stock-receipts.repository';
import { productsQueryKey } from '@/hooks/use-products';
import { useAuthReady } from '@/hooks/use-auth-ready';
import { patchProductsStock } from '@/lib/cache-products';

export const stockReceiptsQueryKey = ['stock_receipts'] as const;

export type { ReceiptLineInput, StockReceiptWithItems } from '@/db/repositories/stock-receipts.repository';

export function useStockReceipts() {
  const { isReady } = useAuthReady();

  return useQuery({
    queryKey: stockReceiptsQueryKey,
    queryFn: () => stockReceiptsRepo.listWithItems(),
    enabled: isReady,
    staleTime: 60_000,
    retry: 1,
  });
}

export function useStockReceiptMutations() {
  const qc = useQueryClient();

  const create = useMutation({
    mutationFn: ({
      createdBy,
      lines,
      note,
    }: {
      createdBy: string;
      lines: ReceiptLineInput[];
      note?: string;
    }) => stockReceiptsRepo.create(createdBy, lines, note),
    onSuccess: (_data, { lines }) => {
      patchProductsStock(
        qc,
        lines.map((l) => ({ productId: l.productId, delta: l.quantity })),
      );
      void qc.invalidateQueries({
        queryKey: stockReceiptsQueryKey,
        refetchType: 'active',
      });
    },
  });

  return { create };
}
