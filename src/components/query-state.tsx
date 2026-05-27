import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { toUserMessage } from '@/lib/errors';

type Props = {
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  loadingText?: string;
  emptyText?: string;
  isEmpty?: boolean;
  children: ReactNode;
};

export function QueryState({
  isLoading,
  isError,
  error,
  onRetry,
  loadingText = 'Загрузка…',
  emptyText = 'Нет данных',
  isEmpty = false,
  children,
}: Props) {
  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center p-6">
        <Text className="text-slate-500">{loadingText}</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex-1 items-center justify-center p-6 gap-4">
        <Text className="text-center text-red-600">{toUserMessage(error)}</Text>
        <Button title="Повторить" onPress={onRetry} />
      </View>
    );
  }

  if (isEmpty) {
    return (
      <View className="flex-1 items-center justify-center p-6">
        <Text className="text-slate-500">{emptyText}</Text>
      </View>
    );
  }

  return <>{children}</>;
}
