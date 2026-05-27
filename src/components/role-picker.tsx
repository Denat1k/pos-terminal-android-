import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';

import { ROLE_LABELS, ROLES } from '@/lib/roles';
import type { UserRole } from '@/types/database';

type Props = {
  value: UserRole;
  onChange: (role: UserRole) => void;
  disabled?: boolean;
};

export const RolePicker = memo(function RolePicker({ value, onChange, disabled }: Props) {
  return (
    <View className="flex-row gap-2">
      {ROLES.map((role) => {
        const selected = value === role;
        return (
          <Pressable
            key={role}
            disabled={disabled}
            onPress={() => onChange(role)}
            className={`flex-1 rounded-xl border px-3 py-2.5 items-center ${
              selected
                ? 'border-brand-600 bg-brand-50'
                : 'border-slate-200 bg-white'
            } ${disabled ? 'opacity-50' : 'active:opacity-80'}`}
          >
            <Text
              className={`text-sm font-semibold ${
                selected ? 'text-brand-700' : 'text-slate-600'
              }`}
            >
              {ROLE_LABELS[role]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
});
