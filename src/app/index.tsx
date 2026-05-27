import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { useAuth } from '@/context/auth';

export default function Index() {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!profile) return <Redirect href="/(auth)/login" />;

  return (
    <Redirect
      href={profile.role === 'admin' ? '/(admin)' : '/(cashier)'}
    />
  );
}
