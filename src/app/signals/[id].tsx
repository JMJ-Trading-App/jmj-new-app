import { router, useLocalSearchParams } from 'expo-router';
import { AppSymbol } from '@/components/ui/app-symbol';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SignalSideBadge } from '@/components/signals/signal-card';
import { SignalPriceRows } from '@/components/signals/signal-price-rows';
import { SignalProgressTimeline } from '@/components/signals/signal-progress-timeline';
import { Button } from '@/components/ui/button';
import type { TradeSignal } from '@/constants/signals-data';
import type { TradeSignalApi } from '@/lib/api/types';
import { alertError } from '@/lib/errors';
import { fetchSignal } from '@/lib/signals';

function mapSignal(signal: TradeSignalApi): TradeSignal {
  return {
    id: signal.id,
    asset: signal.asset,
    side: signal.side,
    status: signal.status,
    entry: signal.entry,
    takeProfit: signal.takeProfit,
    stopLoss: signal.stopLoss,
    note: signal.note,
    meaning: signal.meaning,
    isFree: Boolean(signal.isFree),
    releasedLabel: signal.releasedLabel,
    progress: signal.progress,
  };
}

export default function SignalDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [signal, setSignal] = useState<TradeSignal | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      if (!id) return;
      try {
        const result = await fetchSignal(id);
        setSignal(mapSignal(result.signal));
      } catch (error) {
        alertError(error, 'Could not load signal');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator color="#C4A015" />
      </View>
    );
  }

  if (!signal) {
    return (
      <View className="flex-1 items-center justify-center bg-white px-5">
        <Text className="font-geist-bold text-base text-stone-title">Signal not found</Text>
        <Pressable className="mt-4" onPress={() => router.back()}>
          <Text className="font-geist-medium text-muted">Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      <View className="px-5" style={{ paddingTop: insets.top + 8 }}>
        <View className="mb-2 flex-row items-center">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            className="h-11 w-11 items-center justify-center rounded-full bg-[#F3F4F6]">
            <AppSymbol name="chevron.left" size={20} tintColor="#1C1917" weight="medium" />
          </Pressable>
          <Text className="flex-1 text-center font-geist-bold text-[18px] text-stone-title">
            Signals
          </Text>
          <View className="h-11 w-11" />
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-5 px-5 pb-6 pt-4"
        showsVerticalScrollIndicator={false}>
        <View className="items-center gap-3">
          <Text className="text-center font-geist-bold text-[24px] leading-[30px] text-stone-title">
            {signal.asset}
          </Text>
          <View className="flex-row items-center gap-2">
            <SignalSideBadge side={signal.side} />
            {signal.isFree ? (
              <View className="rounded-full bg-[#ECFDF5] px-2.5 py-1">
                <Text className="font-geist-semibold text-[11px] text-[#059669]">Free</Text>
              </View>
            ) : null}
          </View>
        </View>

        <SignalPriceRows
          entry={signal.entry}
          takeProfit={signal.takeProfit}
          stopLoss={signal.stopLoss}
          showEntryAccent
        />

        <View className="rounded-[18px] border border-[#EFEFEF] bg-white px-4 py-4">
          <Text className="mb-2 font-geist-semibold text-[11px] tracking-[0.08em] text-muted">
            WHAT THIS MEANS
          </Text>
          <Text className="font-geist text-[14px] leading-[20px] text-stone-body">
            {signal.meaning}
          </Text>
        </View>

        <SignalProgressTimeline steps={signal.progress} />
      </ScrollView>

      <View className="px-5" style={{ paddingBottom: Math.max(insets.bottom, 24) }}>
        <Button label="Go back" onPress={() => router.back()} />
      </View>
    </View>
  );
}
