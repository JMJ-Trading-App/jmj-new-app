import { router, type Href } from 'expo-router';
import { Pressable, Text } from 'react-native';

import type { ReferralCashSummary } from '@/lib/referrals';

type ReferralBonusCardProps = {
  cash: ReferralCashSummary;
};

export function ReferralBonusCard({ cash }: ReferralBonusCardProps) {
  if (!cash.showHomeBanner) return null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Tap to claim bonus"
      onPress={() => router.push('/referrals' as Href)}
      className="flex-row items-center gap-3 rounded-[14px] border border-[#E8C84A] bg-[#FFF8E9] px-3 py-2.5"
      style={({ pressed }) => [pressed && { opacity: 0.92 }]}>
      <Text className="min-w-0 flex-1 font-geist-medium text-[12px] leading-[16px] text-stone-title">
        Congratulations!🎉 You’ve received a $7 referral bonus. Enjoy!❤️
      </Text>
      <Text className="shrink-0 font-geist-semibold text-[11px] text-[#8A6D10]">
        Tap to claim
      </Text>
    </Pressable>
  );
}
