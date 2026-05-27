import { memo, useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';

import { formatRub } from '@/lib/format';
import type { Product } from '@/types/database';

type Props = {
  product: Product;
  onPress: (product: Product) => void;
};

export const ProductCard = memo(function ProductCard({ product, onPress }: Props) {
  const handlePress = useCallback(() => onPress(product), [onPress, product]);
  const outOfStock = product.stock_quantity < 1;

  return (
    <Pressable
      onPress={handlePress}
      disabled={outOfStock}
      className={`flex-1 m-1 rounded-2xl border border-slate-200 bg-white p-3 min-h-[110px] ${outOfStock ? 'opacity-40' : 'active:bg-slate-50'}`}
    >
      <Text className="text-base font-semibold text-slate-900" numberOfLines={2}>
        {product.name}
      </Text>
      <Text className="mt-2 text-lg font-bold text-brand-600">
        {formatRub(product.price)}
      </Text>
      <View className="mt-auto pt-2">
        <Text className="text-xs text-slate-500">
          {outOfStock ? 'Нет в наличии' : `Остаток: ${product.stock_quantity}`}
        </Text>
      </View>
    </Pressable>
  );
});
