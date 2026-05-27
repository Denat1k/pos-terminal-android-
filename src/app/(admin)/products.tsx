import { FlashList } from '@shopify/flash-list';
import { useCallback, useState } from 'react';
import { Alert, Text, View } from 'react-native';

import { ScreenShell } from '@/components/screen-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatRub } from '@/lib/format';
import { useProductMutations, useProducts } from '@/hooks/use-products';
import type { Product } from '@/types/database';

export default function AdminProductsScreen() {
  const { data: products = [], isLoading, isRefetching, refetch } = useProducts();
  const { create, update, remove } = useProductMutations();

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState('');

  const resetForm = () => {
    setName('');
    setPrice('');
    setStock('');
  };

  const handleAdd = async () => {
    const p = Number(price);
    const s = Number(stock);
    if (!name.trim() || Number.isNaN(p) || Number.isNaN(s)) {
      Alert.alert('Ошибка', 'Заполните все поля корректно');
      return;
    }
    try {
      await create.mutateAsync({ name: name.trim(), price: p, stock_quantity: s });
      resetForm();
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось добавить');
    }
  };

  const startEditPrice = (product: Product) => {
    setEditingId(product.id);
    setEditPrice(String(product.price));
  };

  const saveEditPrice = async (productId: string) => {
    const next = Number(editPrice);
    if (Number.isNaN(next)) {
      Alert.alert('Ошибка', 'Введите корректную цену');
      return;
    }
    try {
      await update.mutateAsync({ id: productId, price: next });
      setEditingId(null);
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось обновить');
    }
  };

  const deleteProduct = (product: Product) => {
    Alert.alert('Удалить товар?', product.name, [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: () => {
          void remove.mutateAsync(product.id).catch((e) =>
            Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось удалить'),
          );
        },
      },
    ]);
  };

  const renderItem = useCallback(
    ({ item }: { item: Product }) => (
      <View className="mx-4 mb-3 rounded-2xl bg-white border border-slate-200 p-4">
        <Text className="text-lg font-semibold text-slate-900">{item.name}</Text>
        <Text className="text-brand-600 font-bold mt-1">{formatRub(item.price)}</Text>
        <Text className="text-sm text-slate-500 mt-1">Остаток: {item.stock_quantity}</Text>
        {editingId === item.id ? (
          <View className="mt-3 gap-2">
            <Input label="Новая цена (₽)" value={editPrice} onChangeText={setEditPrice} keyboardType="numeric" />
            <View className="flex-row gap-2">
              <Button title="Сохранить" onPress={() => void saveEditPrice(item.id)} className="flex-1" />
              <Button title="Отмена" variant="ghost" onPress={() => setEditingId(null)} className="flex-1" />
            </View>
          </View>
        ) : (
          <View className="flex-row gap-2 mt-3">
            <Button title="Цена" variant="secondary" onPress={() => startEditPrice(item)} className="flex-1" />
            <Button title="Удалить" variant="danger" onPress={() => deleteProduct(item)} className="flex-1" />
          </View>
        )}
      </View>
    ),
    [editingId, editPrice, saveEditPrice, startEditPrice, deleteProduct],
  );

  const header = (
    <View className="p-4 gap-3 bg-slate-100">
      <Text className="text-lg font-bold text-slate-900">Новый товар</Text>
      <Input label="Название" value={name} onChangeText={setName} placeholder="Кофе латте" />
      <Input label="Цена (₽)" value={price} onChangeText={setPrice} keyboardType="numeric" />
      <Input label="Остаток" value={stock} onChangeText={setStock} keyboardType="numeric" />
      <Button title="Добавить" onPress={() => void handleAdd()} loading={create.isPending} />
    </View>
  );

  return (
    <ScreenShell title="Товары" subtitle="Управление складом">
      <FlashList
        data={products}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        refreshing={isLoading || isRefetching}
        onRefresh={() => void refetch()}
        ListEmptyComponent={
          !isLoading ? (
            <Text className="text-center text-slate-500 py-8">Нет товаров</Text>
          ) : null
        }
      />
    </ScreenShell>
  );
}
