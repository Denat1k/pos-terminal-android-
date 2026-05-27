import { Link } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/auth';
import { toUserMessage } from '@/lib/errors';

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    setError(null);

    if (!email.trim() || !password) {
      setError('Введите email и пароль');
      return;
    }
    if (password.length < 6) {
      setError('Пароль должен быть не короче 6 символов');
      return;
    }
    if (password !== confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }

    setLoading(true);
    try {
      await signUp(email, password);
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
        <Text className="text-3xl font-bold text-slate-900 text-center">Регистрация</Text>
        <Text className="text-center text-slate-500 mt-2 mb-8">
          Учётная запись сохраняется в SQLite на этом устройстве
        </Text>

        <View className="gap-4">
          <Input
            label="Email"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            placeholder="name@everest.ru"
          />
          <Input
            label="Пароль"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            placeholder="минимум 6 символов"
          />
          <Input
            label="Повторите пароль"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="••••••••"
          />
          {error ? <Text className="text-red-600 text-sm">{error}</Text> : null}
          <Button title="Зарегистрироваться" onPress={() => void handleRegister()} loading={loading} />
          <Link href="/(auth)/login" asChild>
            <Button title="Уже есть аккаунт? Войти" variant="ghost" />
          </Link>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
