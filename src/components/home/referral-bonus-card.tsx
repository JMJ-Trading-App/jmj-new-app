import { router, type Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import type { ReferralCashSummary } from '@/lib/referrals';

type ReferralBonusCardProps = {
  cash: ReferralCashSummary;
};

function formatUsd(amount: number) {
  return `$${amount.toFixed(amount % 1 === 0 ? 0 : 2)}`;
}

function statusCopy(cash: ReferralCashSummary) {
  switch (cash.homeStatus) {
    case 'pending_kyc':
      return {
        title: `Claim your ${formatUsd(cash.cashPerVerifiedUsd)} bonus`,
        body: cash.unlockReason ?? 'Complete KYC to unlock your signup bonus.',
        cta: 'Complete KYC',
        href: '/kyc' as Href,
      };
    case 'locked':
      return {
        title: `${formatUsd(cash.availableUsd || cash.cashPerVerifiedUsd)} referral bonus`,
        body:
          cash.unlockReason ??
          'Invest or join a pool to unlock withdrawal.',
        cta: 'Start investing',
        href: '/(tabs)/invest' as Href,
      };
    case 'ready':
      return {
        title: `${formatUsd(cash.availableUsd)} ready to withdraw`,
        body: 'Your signup bonus is unlocked. Withdraw it anytime.',
        cta: 'Withdraw bonus',
        href: '/referrals' as Href,
      };
    case 'pending_payout':
      return {
        title: 'Bonus withdrawal in progress',
        body: cash.unlockReason ?? 'We’re processing your withdrawal request.',
        cta: 'View status',
        href: '/referrals' as Href,
      };
    case 'paid':
      return {
        title: 'Signup bonus paid',
        body: `Your ${formatUsd(cash.paidUsd || cash.cashPerVerifiedUsd)} referral bonus was paid.`,
        cta: 'View details',
        href: '/referrals' as Href,
      };
    default:
      return null;
  }
}

export function ReferralBonusCard({ cash }: ReferralBonusCardProps) {
  if (!cash.showOnHome || cash.homeStatus === 'none') return null;

  const copy = statusCopy(cash);
  if (!copy) return null;

  return (
    <View className="overflow-hidden rounded-[20px] border border-[#E8C84A] bg-[#FFF8E9] px-4 py-4">
      <Text className="font-geist text-[12px] uppercase tracking-[0.08em] text-[#8A6D10]">
        Referral bonus
      </Text>
      <Text className="mt-1 font-geist-bold text-[20px] text-stone-title">
        {copy.title}
      </Text>
      <Text className="mt-1 font-geist text-[13px] leading-[18px] text-stone-body">
        {copy.body}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={copy.cta}
        onPress={() => router.push(copy.href)}
        className="mt-3 self-start rounded-full bg-[#1C1917] px-4 py-2.5"
        style={({ pressed }) => [pressed && { opacity: 0.88 }]}>
        <Text className="font-geist-semibold text-[13px] text-white">{copy.cta}</Text>
      </Pressable>
    </View>
  );
}
