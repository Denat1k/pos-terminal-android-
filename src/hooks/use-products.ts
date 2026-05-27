import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { productsRepo } from '@/db/repositories/products.repository';
import { useAuthReady } from '@/hooks/use-auth-ready';
import type { Product } from '@/types/database';

export const productsQueryKey = ['products'] as const;

export function useProducts() {
  const { isReady } = useAuthReady();

  return useQuery({
    queryKey: productsQueryKey,
    queryFn: () => productsRepo.list(),
    enabled: isReady,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}

export function prefetchProducts(qc: ReturnType<typeof useQueryClient>) {
  return qc.prefetchQuery({
    queryKey: productsQueryKey,
    queryFn: () => productsRepo.list(),
    staleTime: Infinity,
  });
}

export function useProductMutations() {
  const qc = useQueryClient();

  const refresh = () => {
    void qc.invalidateQueries({ queryKey: productsQueryKey });
  };

  const create = useMutation({
    mutationFn: (input: Omit<Product, 'id'>) => productsRepo.create(input),
    onSuccess: refresh,
  });

  const update = useMutation({
    mutationFn: ({ id, ...patch }: Partial<Product> & { id: string }) =>
      productsRepo.update(id, patch),
    onSuccess: refresh,
  });

  const remove = useMutation({
    mutationFn: (id: string) => productsRepo.remove(id),
    onSuccess: refresh,
  });

  return { create, update, remove };
}
