import { FlashList } from '@shopify/flash-list';
import { memo, useCallback } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { formatRub } from '@/lib/format';
import { useCartStore, useCartTotals } from '@/store/cart';
import type { CartLine } from '@/store/cart';

type Props = {
  onCheckout: () => void;
  checkingOut: boolean;
};

const CartRow = memo(function CartRow({ line }: { line: CartLine }) {
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeProduct = useCartStore((s) => s.removeProduct);

  const dec = useCallback(() => {
    setQuantity(line.product.id, line.quantity - 1);
  }, [line.product.id, line.quantity, setQuantity]);

  const inc = useCallback(() => {
    setQuantity(line.product.id, line.quantity + 1);
  }, [line.product.id, line.quantity, setQuantity]);

  return (
    <View className="flex-row items-center justify-between border-b border-slate-100 py-3">
      <View className="flex-1 pr-2">
        <Text className="font-medium text-slate-900" numberOfLines={1}>
          {line.product.name}
        </Text>
        <Text className="text-sm text-slate-500">
          {formatRub(line.product.price)} × {line.quantity}
        </Text>
      </View>
      <View className="flex-row items-center gap-2">
        <Button title="−" variant="secondary" onPress={dec} className="min-h-[36px] px-3 py-1" />
        <Text className="min-w-[24px] text-center font-semibold">{line.quantity}</Text>
        <Button title="+" variant="secondary" onPress={inc} className="min-h-[36px] px-3 py-1" />
        <Button
          title="×"
          variant="ghost"
          onPress={() => removeProduct(line.product.id)}
          className="min-h-[36px] px-2 py-1"
        />
      </View>
    </View>
  );
});

export const CartPanel = memo(function CartPanel({ onCheckout, checkingOut }: Props) {
  const { lines, itemCount, total } = useCartTotals();
  const clear = useCartStore((s) => s.clear);

  const renderItem = useCallback(
    ({ item }: { item: CartLine }) => <CartRow line={item} />,
    [],
  );

  return (
    <View className="flex-1 bg-slate-50 border-l border-slate-200">
      <View className="px-4 py-3 border-b border-slate-200 bg-white">
        <Text className="text-lg font-bold text-slate-900">Корзина</Text>
        <Text className="text-sm text-slate-500">{itemCount} поз.</Text>
      </View>

      {lines.length === 0 ? (
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-slate-500 text-center">Добавьте товары из каталога</Text>
        </View>
      ) : (
        <FlashList
          data={lines}
          renderItem={renderItem}
          keyExtractor={(item) => item.product.id}
        />
      )}

      <View className="p-4 gap-3 bg-white border-t border-slate-200">
        <View className="flex-row justify-between">
          <Text className="text-base text-slate-600">Итого</Text>
          <Text className="text-xl font-bold text-slate-900">{formatRub(total)}</Text>
        </View>
        <Button
          title="Оформить продажу"
          onPress={onCheckout}
          loading={checkingOut}
          disabled={lines.length === 0}
        />
        {lines.length > 0 ? (
          <Button title="Очистить" variant="ghost" onPress={clear} />
        ) : null}
      </View>
    </View>
  );
});
