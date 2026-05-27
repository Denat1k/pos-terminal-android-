import { Link } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LOCAL_DB_HINT } from '@/db/local/database';
import { useAuth } from '@/context/auth';
import { toUserMessage } from '@/lib/errors';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState(LOCAL_DB_HINT.adminEmail);
  const [password, setPassword] = useState(LOCAL_DB_HINT.adminPassword);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Введите email и пароль');
      return;
    }
    setLoading(true);
    try {
      await signIn(email, password);
    } catch (e) {
      setError(toUserMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-center px-6"
      >
        <Text className="text-3xl font-bold text-slate-900 text-center">
          Everest POS
        </Text>
        <Text className="text-center text-slate-500 mt-2 mb-4">
          Касса ООО «Эверест» · локальная база SQLite
        </Text>
        <Text className="text-center text-slate-400 text-xs mb-6 px-2">
          Демо-админ: {LOCAL_DB_HINT.adminEmail} / {LOCAL_DB_HINT.adminPassword}
        </Text>

        <View className="gap-4">
          <Input
            label="Email"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            placeholder="cashier@everest.ru"
          />
          <Input
            label="Пароль"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
          />
          {error ? <Text className="text-red-600 text-sm">{error}</Text> : null}
          <Button title="Войти" onPress={() => void handleLogin()} loading={loading} />
          <Link href="/(auth)/register" asChild>
            <Button title="Регистрация" variant="ghost" />
          </Link>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
