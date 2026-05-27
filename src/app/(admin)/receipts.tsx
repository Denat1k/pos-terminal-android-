import { FlashList } from '@shopify/flash-list';
import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';

import { ScreenShell } from '@/components/screen-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/auth';
import { useProducts } from '@/hooks/use-products';
import { useStockReceiptMutations, useStockReceipts } from '@/hooks/use-stock-receipts';
import { formatDateRu } from '@/lib/format';
import type { Product } from '@/types/database';
import type { StockReceiptWithItems } from '@/db/repositories/stock-receipts.repository';

type DraftLine = {
  product: Product;
  quantity: number;
};

export default function AdminReceiptsScreen() {
  const { profile } = useAuth();
  const { data: products = [] } = useProducts();
  const { data: receipts = [], isLoading, refetch, isRefetching } = useStockReceipts();
  const { create } = useStockReceiptMutations();

  const [note, setNote] = useState('');
  const [draft, setDraft] = useState<DraftLine[]>([]);
  const [qtyByProduct, setQtyByProduct] = useState<Record<string, string>>({});

  const addLine = (product: Product) => {
    const raw = qtyByProduct[product.id] ?? '1';
    const quantity = Number(raw);
    if (Number.isNaN(quantity) || quantity < 1) {
      Alert.alert('Ошибка', 'Укажите количество больше 0');
      return;
    }

    setDraft((prev) => {
      const existing = prev.find((l) => l.product.id === product.id);
      if (existing) {
        return prev.map((l) =>
          l.product.id === product.id
            ? { ...l, quantity: l.quantity + quantity }
            : l,
        );
      }
      return [...prev, { product, quantity }];
    });
    setQtyByProduct((prev) => ({ ...prev, [product.id]: '1' }));
  };

  const removeDraftLine = (productId: string) => {
    setDraft((prev) => prev.filter((l) => l.product.id !== productId));
  };

  const submitReceipt = async () => {
    if (!profile?.id) return;
    if (draft.length === 0) {
      Alert.alert('Ошибка', 'Добавьте хотя бы один товар в приход');
      return;
    }

    try {
      await create.mutateAsync({
        createdBy: profile.id,
        lines: draft.map((l) => ({
          productId: l.product.id,
          quantity: l.quantity,
        })),
        note,
      });
      setDraft([]);
      setNote('');
      Alert.alert('Готово', 'Приход оформлен, остатки обновлены');
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось оформить приход');
    }
  };

  const renderReceipt = useCallback(
    ({ item }: { item: StockReceiptWithItems }) => (
      <View className="mx-4 mb-3 rounded-2xl bg-white border border-slate-200 p-4">
        <Text className="font-semibold text-slate-900">{formatDateRu(item.created_at)}</Text>
        {item.note ? (
          <Text className="text-sm text-slate-500 mt-1">{item.note}</Text>
        ) : null}
        <View className="mt-2 gap-1">
          {item.items.map((line) => (
            <Text key={line.id} className="text-sm text-slate-700">
              {line.product_name ?? 'Товар'} — +{line.quantity} шт.
            </Text>
          ))}
        </View>
      </View>
    ),
    [],
  );

  const header = (
    <View className="p-4 gap-4 bg-slate-100">
      <Text className="text-lg font-bold text-slate-900">Новый приход</Text>
      <Input
        label="Комментарий (необязательно)"
        value={note}
        onChangeText={setNote}
        placeholder="Поставка от поставщика"
      />

      {products.map((product) => (
        <View
          key={product.id}
          className="rounded-xl bg-white border border-slate-200 p-3 flex-row items-center gap-2"
        >
          <View className="flex-1">
            <Text className="font-medium text-slate-900">{product.name}</Text>
            <Text className="text-xs text-slate-500">
              На складе: {product.stock_quantity} шт.
            </Text>
          </View>
          <TextInput
            value={qtyByProduct[product.id] ?? '1'}
            onChangeText={(v) =>
              setQtyByProduct((prev) => ({ ...prev, [product.id]: v }))
            }
            keyboardType="numeric"
            placeholder="1"
            className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-2 text-center text-slate-900"
          />
          <Pressable
            onPress={() => addLine(product)}
            className="bg-brand-600 rounded-lg px-3 py-2 active:bg-brand-700"
          >
            <Text className="text-white font-semibold text-sm">+</Text>
          </Pressable>
        </View>
      ))}

      {draft.length > 0 ? (
        <View className="rounded-xl bg-white border border-slate-200 p-3 gap-2">
          <Text className="font-semibold text-slate-900">В приходе</Text>
          {draft.map((line) => (
            <View key={line.product.id} className="flex-row justify-between items-center">
              <Text className="text-slate-800">
                {line.product.name} — {line.quantity} шт.
              </Text>
              <Pressable onPress={() => removeDraftLine(line.product.id)}>
                <Text className="text-red-600 text-sm">Убрать</Text>
              </Pressable>
            </View>
          ))}
          <Button
            title="Оформить приход"
            onPress={() => void submitReceipt()}
            loading={create.isPending}
          />
        </View>
      ) : null}

      <Text className="text-lg font-bold text-slate-900 mt-2">История приходов</Text>
    </View>
  );

  return (
    <ScreenShell title="Приход товара" subtitle="Пополнение остатков">
      <FlashList
        data={receipts}
        renderItem={renderReceipt}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        refreshing={isLoading || isRefetching}
        onRefresh={() => void refetch()}
        ListEmptyComponent={
          !isLoading ? (
            <Text className="text-center text-slate-500 py-8">Приходов пока нет</Text>
          ) : null
        }
      />
    </ScreenShell>
  );
}
