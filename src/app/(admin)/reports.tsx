import { FlashList } from '@shopify/flash-list';
import { useCallback } from 'react';
import { Text, View } from 'react-native';

import { ScreenShell } from '@/components/screen-shell';
import { formatDateRu, formatRub } from '@/lib/format';
import { useOrders, useOrdersSummary } from '@/hooks/use-orders';
import type { Order } from '@/types/database';

export default function AdminReportsScreen() {
  const { data: orders = [], isLoading, refetch, isRefetching } = useOrders();
  const { count, revenue } = useOrdersSummary(orders);

  const renderItem = useCallback(
    ({ item }: { item: Order }) => (
      <View className="mx-4 mb-2 rounded-xl bg-white border border-slate-200 px-4 py-3 flex-row justify-between">
        <View>
          <Text className="font-medium text-slate-900">{formatDateRu(item.created_at)}</Text>
          <Text className="text-xs text-slate-400">#{item.id.slice(0, 8)}</Text>
        </View>
        <Text className="font-bold text-brand-600">{formatRub(Number(item.total_amount))}</Text>
      </View>
    ),
    [],
  );

  const header = (
    <View className="p-4 flex-row gap-3">
      <View className="flex-1 rounded-2xl bg-brand-600 p-4">
        <Text className="text-white/80 text-sm">Выручка</Text>
        <Text className="text-white text-2xl font-bold mt-1">{formatRub(revenue)}</Text>
      </View>
      <View className="flex-1 rounded-2xl bg-white border border-slate-200 p-4">
        <Text className="text-slate-500 text-sm">Продаж</Text>
        <Text className="text-slate-900 text-2xl font-bold mt-1">{count}</Text>
      </View>
    </View>
  );

  return (
    <ScreenShell title="Отчёты" subtitle="Последние 100 заказов">
      <FlashList
        data={orders}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        refreshing={isLoading || isRefetching}
        onRefresh={() => void refetch()}
        ListEmptyComponent={
          !isLoading ? (
            <Text className="text-center text-slate-500 py-8">Продаж пока нет</Text>
          ) : null
        }
      />
    </ScreenShell>
  );
}
