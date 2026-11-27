import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';

import { LuckySixIcon } from '@/components/more/more-icons';
import { BottomTabInset } from '@/constants/theme';

type Lucky6FabProps = {
  bottomInset?: number;
};

export function Lucky6Fab({ bottomInset = BottomTabInset }: Lucky6FabProps) {
  return (
    <View
      pointerEvents="box-none"
      className="absolute bottom-0 right-0 items-end px-5"
      style={{ paddingBottom: bottomInset + 8 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open JMJ Lucky6"
        onPress={() => router.push('/lucky-6' as Href)}
        className="h-14 w-14 items-center justify-center rounded-full bg-[#F5C518]"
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
        <LuckySixIcon color="#1C1917" size={28} />
      </Pressable>
    </View>
  );
}
