import { memo } from 'react';
import { Text, TextInput, View, type TextInputProps } from 'react-native';

type Props = TextInputProps & {
  label: string;
  error?: string;
};

export const Input = memo(function Input({ label, error, className, ...rest }: Props & { className?: string }) {
  return (
    <View className="gap-1">
      <Text className="text-sm font-medium text-slate-700">{label}</Text>
      <TextInput
        placeholderTextColor="#94a3b8"
        className={`rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 ${error ? 'border-red-500' : ''} ${className ?? ''}`}
        {...rest}
      />
      {error ? <Text className="text-sm text-red-600">{error}</Text> : null}
    </View>
  );
});
