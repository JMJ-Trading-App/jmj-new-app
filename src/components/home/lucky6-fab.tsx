import { router, type Href } from 'expo-router';
import { Platform, Pressable, View, type ViewStyle } from 'react-native';

import { LuckySixIcon } from '@/components/more/more-icons';
import { BottomTabInset, MaxContentWidth } from '@/constants/theme';

type Lucky6FabProps = {
  bottomInset?: number;
};

const FAB_RIGHT = 20;

export function Lucky6Fab({ bottomInset = BottomTabInset }: Lucky6FabProps) {
  const bottom = bottomInset + 8;

  // Web tab bar is position:fixed (zIndex 100). Absolute FABs paint under it and
  // scroll away with the tall content box — mirror fixed + higher z-index.
  const containerStyle: ViewStyle =
    Platform.OS === 'web'
      ? {
          position: 'fixed',
          bottom,
          // Keep the FAB inside the centered phone frame on wide viewports.
          right: `max(${FAB_RIGHT}px, calc((100vw - ${MaxContentWidth}px) / 2 + ${FAB_RIGHT}px))` as unknown as number,
          zIndex: 110,
        }
      : {
          position: 'absolute',
          bottom: 0,
          right: 0,
          paddingBottom: bottom,
          paddingHorizontal: FAB_RIGHT,
          zIndex: 50,
        };

  return (
    <View pointerEvents="box-none" style={containerStyle} className="items-end">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open JMJ Lucky6"
        onPress={() => router.push('/lucky-6' as Href)}
        className="h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-black"
        style={({ pressed }) => [
          {
            opacity: pressed ? 0.9 : 1,
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.18,
            shadowRadius: 10,
            elevation: 6,
          },
        ]}>
        <LuckySixIcon size={40} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}
