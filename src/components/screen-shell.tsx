import { memo, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/auth';

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  showSignOut?: boolean;
};

export const ScreenShell = memo(function ScreenShell({
  title,
  subtitle,
  children,
  showSignOut = true,
}: Props) {
  const { signOut, profile } = useAuth();

  return (
    <SafeAreaView className="flex-1 bg-slate-100" edges={['top', 'left', 'right']}>
      <View className="px-4 py-3 flex-row items-center justify-between bg-white border-b border-slate-200">
        <View className="flex-1">
          <Text className="text-xl font-bold text-slate-900">{title}</Text>
          {subtitle ? (
            <Text className="text-sm text-slate-500">{subtitle}</Text>
          ) : null}
          {profile ? (
            <Text className="text-xs text-slate-400 mt-0.5">{profile.email}</Text>
          ) : null}
        </View>
        {showSignOut ? (
          <Button title="Выйти" variant="ghost" onPress={() => void signOut()} />
        ) : null}
      </View>
      <View className="flex-1">{children}</View>
    </SafeAreaView>
  );
});
