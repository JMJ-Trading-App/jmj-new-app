import { Pressable, Text, View } from 'react-native';

import { IosCompanionNotice } from '@/components/payments/ios-companion-notice';
import { AccessEndedBadge } from '@/components/signals/signals-icons';
import { SIGNALS_ENDED } from '@/constants/signals-data';
import { isIosPurchaseBlocked } from '@/lib/payments-gate';

type SignalsAccessEndedProps = {
  onSeePlans?: () => void;
};

export function SignalsAccessEnded({ onSeePlans }: SignalsAccessEndedProps) {
  const blocked = isIosPurchaseBlocked();

  return (
    <View className="items-center gap-4 px-2 pt-2">
      <AccessEndedBadge />

      <View className="items-center gap-2">
        <Text className="text-center font-geist-bold text-[22px] leading-[28px] text-stone-title">
          {SIGNALS_ENDED.title}
        </Text>
        <Text className="text-center font-geist text-[14px] leading-[20px] text-stone-body">
          {SIGNALS_ENDED.subtitle}
        </Text>
      </View>

      {blocked ? (
        <IosCompanionNotice className="w-full gap-2 rounded-[18px] border border-[#E7E5E4] bg-[#F7F7F5] px-4 py-4" />
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={SIGNALS_ENDED.cta}
          onPress={onSeePlans}
          className="rounded-[12px] bg-brand-tint px-6 py-3"
          style={({ pressed }) => [pressed && { opacity: 0.88 }]}>
          <Text className="font-geist-bold text-[14px] text-stone-title">{SIGNALS_ENDED.cta}</Text>
        </Pressable>
      )}
    </View>
  );
}
