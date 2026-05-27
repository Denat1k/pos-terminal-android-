import { Link } from 'expo-router';
import { Text, View } from 'react-native';

import { ScreenShell } from '@/components/screen-shell';

export default function AdminDashboard() {
  return (
    <ScreenShell title="Панель администратора" subtitle="ООО «Эверест»">
      <View className="p-4 gap-4">
        <Link href="/(admin)/pos" asChild>
          <View className="rounded-2xl bg-white p-5 border border-slate-200 active:bg-slate-50">
            <Text className="text-lg font-semibold text-slate-900">Касса</Text>
            <Text className="text-slate-500 mt-1">Продажи (доступно администратору)</Text>
          </View>
        </Link>
        <Link href="/(admin)/receipts" asChild>
          <View className="rounded-2xl bg-white p-5 border border-slate-200 active:bg-slate-50">
            <Text className="text-lg font-semibold text-slate-900">Приход товара</Text>
            <Text className="text-slate-500 mt-1">Пополнение остатков на складе</Text>
          </View>
        </Link>
        <Link href="/(admin)/users" asChild>
          <View className="rounded-2xl bg-white p-5 border border-slate-200 active:bg-slate-50">
            <Text className="text-lg font-semibold text-slate-900">Пользователи</Text>
            <Text className="text-slate-500 mt-1">Роли, регистрация, управление доступом</Text>
          </View>
        </Link>
        <Link href="/(admin)/products" asChild>
          <View className="rounded-2xl bg-white p-5 border border-slate-200 active:bg-slate-50">
            <Text className="text-lg font-semibold text-slate-900">Товары</Text>
            <Text className="text-slate-500 mt-1">Добавление, редактирование, удаление</Text>
          </View>
        </Link>
        <Link href="/(admin)/reports" asChild>
          <View className="rounded-2xl bg-white p-5 border border-slate-200 active:bg-slate-50">
            <Text className="text-lg font-semibold text-slate-900">Отчёты</Text>
            <Text className="text-slate-500 mt-1">История продаж и выручка</Text>
          </View>
        </Link>
      </View>
    </ScreenShell>
  );
}
