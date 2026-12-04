import { Pressable } from 'react-native';

import { AppSymbol } from '@/components/ui/app-symbol';
import { cn } from '@/lib/cn';

type IconButtonProps = {
  onPress: () => void;
  accessibilityLabel: string;
  icon: 'back' | 'help';
  className?: string;
};

export function IconButton({ onPress, accessibilityLabel, icon, className }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={12}
      onPress={onPress}
      className={cn('w-10 h-10 items-center justify-center', className)}
      style={({ pressed }) => [pressed && { opacity: 0.6 }]}>
      {icon === 'back' ? (
        <AppSymbol name="chevron.left" size={22} tintColor="#000000" />
      ) : (
        <AppSymbol name="questionmark.circle" size={24} tintColor="#000000" />
      )}
    </Pressable>
  );
}
