import { useQuery } from '@tanstack/react-query';

import { ordersRepo } from '@/db/repositories/orders.repository';
import { useAuthReady } from '@/hooks/use-auth-ready';
import type { Order } from '@/types/database';

export const ordersQueryKey = ['orders'] as const;

export async function fetchOrders(): Promise<Order[]> {
  return ordersRepo.listRecent();
}

export function useOrders() {
  const { isReady } = useAuthReady();

  return useQuery({
    queryKey: ordersQueryKey,
    queryFn: fetchOrders,
    enabled: isReady,
    staleTime: 60_000,
    retry: 1,
  });
}

export function useOrdersSummary(orders: Order[] | undefined) {
  const count = orders?.length ?? 0;
  const revenue = orders?.reduce((s, o) => s + Number(o.total_amount), 0) ?? 0;
  return { count, revenue };
}
