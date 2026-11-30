import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';

import { EyeIcon, HandTapIcon, TrendIcon } from '@/components/home/home-icons';
import type { AccountCard } from '@/constants/home-data';
import { cn } from '@/lib/cn';

/** CSS: linear-gradient(140.73deg, #000000 21.6%, #423300 99.37%) */
const CARD_GRADIENT = {
  colors: ['#000000', '#423300'] as const,
  locations: [0.216, 0.9937] as const,
  start: { x: 0.18, y: 0.11 },
  end: { x: 0.82, y: 0.89 },
};

type AccountBalanceCarouselProps = {
  accounts: AccountCard[];
};

export function AccountBalanceCarousel({ accounts }: AccountBalanceCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const opacity = useRef(new Animated.Value(1)).current;

  const account = accounts[activeIndex] ?? accounts[0];
  if (!account) return null;

  function goNext() {
    if (accounts.length < 2 || isAnimating) return;
    setIsAnimating(true);
    const nextIndex = (activeIndex + 1) % accounts.length;

    Animated.timing(opacity, {
      toValue: 0,
      duration: 120,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished) {
        opacity.setValue(1);
        setIsAnimating(false);
        return;
      }
      setActiveIndex(nextIndex);
      Animated.timing(opacity, {
        toValue: 1,
        duration: 160,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }).start(() => {
        opacity.setValue(1);
        setIsAnimating(false);
      });
    });
  }

  return (
    <View className="gap-3 px-5">
      <View className="relative overflow-hidden rounded-[24px]">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${account.label}. Tap to switch accounts`}
          onPress={goNext}
          className="overflow-hidden rounded-[24px]">
          <Animated.View style={{ opacity }}>
            <LinearGradient
              colors={[...CARD_GRADIENT.colors]}
              locations={[...CARD_GRADIENT.locations]}
              start={CARD_GRADIENT.start}
              end={CARD_GRADIENT.end}
              style={{ paddingHorizontal: 20, paddingVertical: 20, minHeight: 168 }}>
              <Text className="font-geist text-[13px] text-[#9CA3AF]">{account.label}</Text>

              <View className="mt-3 min-w-0 flex-row items-center gap-3 pr-10">
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.7}
                  className="min-w-0 flex-1 font-geist-bold text-[32px] leading-[38px] text-white">
                  {hidden ? '••••••' : account.balance}
                </Text>
              </View>

              <View className="mt-4 flex-row items-end justify-between">
                <View
                  className={cn(
                    'flex-row items-center gap-1.5 rounded-full px-2.5 py-1.5',
                    account.monthlyPositive === false ? 'bg-[#FEE2E2]' : 'bg-[#DCFCE7]',
                  )}>
                  <TrendIcon color={account.monthlyPositive === false ? '#991B1B' : '#166534'} />
                  <Text
                    className={cn(
                      'font-geist-medium text-[12px]',
                      account.monthlyPositive === false ? 'text-[#991B1B]' : 'text-[#166534]',
                    )}>
                    {account.monthlyChange}
                  </Text>
                </View>

                {accounts.length > 1 ? (
                  <View className="flex-row items-center gap-1.5">
                    <Text className="font-geist text-[11px] text-[#9CA3AF]">Tap to flip</Text>
                    <HandTapIcon />
                  </View>
                ) : null}
              </View>
            </LinearGradient>
          </Animated.View>
        </Pressable>

        {/* Sibling (not nested) so web never nests <button> and eye taps stay reliable. */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={hidden ? 'Show balance' : 'Hide balance'}
          hitSlop={8}
          onPress={() => setHidden((current) => !current)}
          className="absolute right-5 top-[52px] z-10">
          <EyeIcon />
        </Pressable>
      </View>

      {accounts.length > 1 ? (
        <View className="flex-row items-center justify-center gap-1.5">
          {accounts.map((item, index) => (
            <View
              key={item.id}
              className={cn(
                'h-1.5 rounded-full',
                index === activeIndex ? 'w-4 bg-stone-title' : 'w-1.5 bg-[#D1D5DB]',
              )}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}
