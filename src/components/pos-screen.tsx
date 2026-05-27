import { FlashList } from '@shopify/flash-list';
import { useCallback, useState } from 'react';
import { Alert, useWindowDimensions, View } from 'react-native';

import { CartPanel } from '@/components/cart-panel';
import { ProductCard } from '@/components/product-card';
import { QueryState } from '@/components/query-state';
import { ScreenShell } from '@/components/screen-shell';
import { useAuth } from '@/context/auth';
import { useProducts } from '@/hooks/use-products';
import { checkoutOrder, useAfterCheckout } from '@/lib/checkout';
import { useCartStore } from '@/store/cart';
import type { Product } from '@/types/database';

const NUM_COLUMNS = 3;

export function PosScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const cartWidth = isWide ? Math.min(360, width * 0.35) : width;

  const { profile } = useAuth();
  const {
    data: products = [],
    isLoading,
    isError,
    error,
    isRefetching,
    refetch,
  } = useProducts();
  const addProduct = useCartStore((s) => s.addProduct);
  const clear = useCartStore((s) => s.clear);
  const afterCheckout = useAfterCheckout();
  const [checkingOut, setCheckingOut] = useState(false);

  const handleAdd = useCallback(
    (product: Product) => addProduct(product),
    [addProduct],
  );

  const handleCheckout = async () => {
    const lines = useCartStore.getState().lines;
    if (!profile?.id || lines.length === 0) return;

    setCheckingOut(true);
    try {
      await checkoutOrder(profile.id, lines);
      clear();
      afterCheckout.onSuccess(lines);
      Alert.alert('Готово', 'Продажа оформлена');
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось оформить');
    } finally {
      setCheckingOut(false);
    }
  };

  const renderItem = useCallback(
    ({ item }: { item: Product }) => (
      <ProductCard product={item} onPress={handleAdd} />
    ),
    [handleAdd],
  );

  const catalog = (
    <View className="flex-1">
      <QueryState
        isLoading={isLoading}
        isError={isError}
        error={error}
        onRetry={() => void refetch()}
        loadingText="Загрузка каталога…"
        isEmpty={!isError && !isLoading && products.length === 0}
        emptyText="Каталог пуст. Добавьте товары в панели администратора."
      >
        <FlashList
          data={products}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          numColumns={NUM_COLUMNS}
          refreshing={isRefetching}
          onRefresh={() => void refetch()}
          contentContainerStyle={{ padding: 8 }}
        />
      </QueryState>
    </View>
  );

  return (
    <ScreenShell title="Касса" subtitle="Терминал продаж">
      <View className={`flex-1 ${isWide ? 'flex-row' : 'flex-col'}`}>
        <View className="flex-1">{catalog}</View>
        <View style={isWide ? { width: cartWidth } : { minHeight: 320 }}>
          <CartPanel onCheckout={() => void handleCheckout()} checkingOut={checkingOut} />
        </View>
      </View>
    </ScreenShell>
  );
}
