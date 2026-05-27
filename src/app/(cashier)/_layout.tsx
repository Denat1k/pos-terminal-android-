import { useQueryClient } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { useEffect } from 'react';

import { useAuthReady } from '@/hooks/use-auth-ready';
import { prefetchProducts } from '@/hooks/use-products';

export default function CashierLayout() {
  const qc = useQueryClient();
  const { isReady } = useAuthReady();

  useEffect(() => {
    if (!isReady) return;
    void prefetchProducts(qc).catch(() => {});
  }, [qc, isReady]);

  return <Stack screenOptions={{ headerShown: false }} />;
}
