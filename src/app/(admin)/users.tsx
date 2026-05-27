import { FlashList } from '@shopify/flash-list';
import { useCallback, useState } from 'react';
import { Alert, Text, View } from 'react-native';

import { RolePicker } from '@/components/role-picker';
import { ScreenShell } from '@/components/screen-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/auth';
import { useUserMutations, useUsers } from '@/hooks/use-users';
import { ROLE_LABELS } from '@/lib/roles';
import type { Profile, UserRole } from '@/types/database';

export default function AdminUsersScreen() {
  const { profile: currentUser } = useAuth();
  const { data: users = [], isLoading, refetch, isRefetching } = useUsers();
  const { updateRole, createUser } = useUserMutations();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('cashier');

  const resetCreateForm = () => {
    setEmail('');
    setPassword('');
    setNewUserRole('cashier');
  };

  const handleCreateUser = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Ошибка', 'Введите email и пароль');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Ошибка', 'Пароль должен быть не короче 6 символов');
      return;
    }
    try {
      await createUser.mutateAsync({
        email,
        password,
        role: newUserRole,
      });
      resetCreateForm();
      Alert.alert('Пользователь создан', 'Учётная запись готова к использованию.');
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось создать пользователя');
    }
  };

  const handleRoleChange = async (user: Profile, nextRole: UserRole) => {
    if (user.role === nextRole) return;

    const admins = users.filter((u) => u.role === 'admin');
    const isLastAdmin = user.role === 'admin' && admins.length <= 1;

    if (isLastAdmin && nextRole === 'cashier') {
      Alert.alert('Нельзя изменить роль', 'В системе должен остаться хотя бы один администратор');
      return;
    }

    if (user.id === currentUser?.id && nextRole === 'cashier') {
      Alert.alert(
        'Смена своей роли',
        'Вы потеряете доступ к панели администратора. Продолжить?',
        [
          { text: 'Отмена', style: 'cancel' },
          {
            text: 'Продолжить',
            style: 'destructive',
            onPress: () => void applyRoleChange(user.id, nextRole),
          },
        ],
      );
      return;
    }

    await applyRoleChange(user.id, nextRole);
  };

  const applyRoleChange = async (userId: string, role: UserRole) => {
    try {
      await updateRole.mutateAsync({ userId, role });
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось обновить роль');
    }
  };

  const renderItem = useCallback(
    ({ item }: { item: Profile }) => {
      const isSelf = item.id === currentUser?.id;
      return (
        <View className="mx-4 mb-3 rounded-2xl bg-white border border-slate-200 p-4">
          <View className="flex-row items-start justify-between gap-2">
            <View className="flex-1">
              <Text className="text-base font-semibold text-slate-900" numberOfLines={1}>
                {item.email}
              </Text>
              <Text className="text-sm text-slate-500 mt-0.5">
                {ROLE_LABELS[item.role]}
                {isSelf ? ' · это вы' : ''}
              </Text>
            </View>
          </View>
          <View className="mt-3">
            <Text className="text-xs text-slate-500 mb-2">Роль</Text>
            <RolePicker
              value={item.role}
              onChange={(role) => void handleRoleChange(item, role)}
              disabled={updateRole.isPending}
            />
          </View>
        </View>
      );
    },
    [currentUser?.id, updateRole.isPending, users],
  );

  const header = (
    <View className="p-4 gap-3 bg-slate-100">
      <Text className="text-lg font-bold text-slate-900">Новый пользователь</Text>
      <Text className="text-sm text-slate-500">
        Создание учётной записи администратором. Либо сотрудник может зарегистрироваться сам.
      </Text>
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
        placeholder="минимум 6 символов"
      />
      <Text className="text-xs text-slate-500">Роль при создании</Text>
      <RolePicker value={newUserRole} onChange={setNewUserRole} />
      <Button
        title="Создать пользователя"
        onPress={() => void handleCreateUser()}
        loading={createUser.isPending}
      />
      <Text className="text-lg font-bold text-slate-900 mt-2">Все пользователи</Text>
    </View>
  );

  return (
    <ScreenShell title="Пользователи" subtitle="Роли и учётные записи">
      <FlashList
        data={users}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        refreshing={isLoading || isRefetching}
        onRefresh={() => void refetch()}
        ListEmptyComponent={
          !isLoading ? (
            <Text className="text-center text-slate-500 py-8">Пользователей нет</Text>
          ) : null
        }
      />
    </ScreenShell>
  );
}
