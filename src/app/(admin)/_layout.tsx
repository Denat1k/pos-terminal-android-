import { useQueryClient } from '@tanstack/react-query';
import { Tabs } from 'expo-router';
import { useEffect } from 'react';

import { fetchOrders, ordersQueryKey } from '@/hooks/use-orders';
import { useAuthReady } from '@/hooks/use-auth-ready';
import { prefetchProducts } from '@/hooks/use-products';

export default function AdminLayout() {
  const qc = useQueryClient();
  const { isReady } = useAuthReady();

  useEffect(() => {
    if (!isReady) return;
    void prefetchProducts(qc).catch(() => {});
    void qc
      .prefetchQuery({
        queryKey: ordersQueryKey,
        queryFn: fetchOrders,
        staleTime: 60_000,
      })
      .catch(() => {});
  }, [qc, isReady]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#2563eb',
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Главная' }} />
      <Tabs.Screen name="pos" options={{ title: 'Касса' }} />
      <Tabs.Screen name="receipts" options={{ title: 'Приход' }} />
      <Tabs.Screen name="products" options={{ title: 'Товары' }} />
      <Tabs.Screen name="users" options={{ title: 'Пользователи' }} />
      <Tabs.Screen name="reports" options={{ title: 'Отчёты' }} />
    </Tabs>
  );
}
