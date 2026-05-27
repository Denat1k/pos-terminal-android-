import { memo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  type PressableProps,
} from 'react-native';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

type Props = PressableProps & {
  title: string;
  loading?: boolean;
  variant?: Variant;
};

const variantClass: Record<Variant, string> = {
  primary: 'bg-brand-600 active:bg-brand-700',
  secondary: 'bg-slate-200 active:bg-slate-300',
  danger: 'bg-red-600 active:bg-red-700',
  ghost: 'bg-transparent',
};

const textClass: Record<Variant, string> = {
  primary: 'text-white font-semibold',
  secondary: 'text-slate-900 font-semibold',
  danger: 'text-white font-semibold',
  ghost: 'text-brand-600 font-semibold',
};

export const Button = memo(function Button({
  title,
  loading,
  variant = 'primary',
  disabled,
  className,
  ...rest
}: Props & { className?: string }) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      className={`rounded-xl px-4 py-3 items-center justify-center min-h-[48px] ${variantClass[variant]} ${isDisabled ? 'opacity-50' : ''} ${className ?? ''}`}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'secondary' ? '#0f172a' : '#fff'} />
      ) : (
        <Text className={textClass[variant]}>{title}</Text>
      )}
    </Pressable>
  );
});
