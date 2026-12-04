import { router, type Href } from 'expo-router';
import { AppSymbol } from '@/components/ui/app-symbol';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ReviewsCarousel } from '@/components/lucky6/reviews-carousel';
import { Button } from '@/components/ui/button';
import { alertError, alertSuccess } from '@/lib/errors';
import {
  fetchLucky6Home,
  submitLucky6Guess,
  type Lucky6Countdown,
  type Lucky6Home,
} from '@/lib/lucky6';

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

function CountdownBlock({ countdown }: { countdown: Lucky6Countdown }) {
  const [tick, setTick] = useState(countdown);

  useEffect(() => {
    setTick(countdown);
  }, [countdown]);

  useEffect(() => {
    const started = Date.now();
    const baseMs = countdown.ms;
    const id = setInterval(() => {
      const left = Math.max(0, baseMs - (Date.now() - started));
      const totalSec = Math.floor(left / 1000);
      setTick({
        days: Math.floor(totalSec / 86400),
        hours: Math.floor((totalSec % 86400) / 3600),
        minutes: Math.floor((totalSec % 3600) / 60),
        seconds: totalSec % 60,
        ms: left,
      });
    }, 1000);
    return () => clearInterval(id);
  }, [countdown.ms]);

  const cells = [
    { label: 'Days', value: pad2(tick.days) },
    { label: 'Hours', value: pad2(tick.hours) },
    { label: 'Minutes', value: pad2(tick.minutes) },
    { label: 'Seconds', value: pad2(tick.seconds) },
  ];

  return (
    <View className="flex-row justify-between gap-2">
      {cells.map((cell) => (
        <View
          key={cell.label}
          className="flex-1 items-center rounded-[14px] bg-[#F3F4F6] px-1 py-3">
          <Text className="font-geist-bold text-[22px] text-stone-title">
            {cell.value}
          </Text>
          <Text className="mt-1 font-geist text-[10px] uppercase tracking-[0.06em] text-muted">
            {cell.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function Lucky6Screen() {
  const insets = useSafeAreaInsets();
  const [data, setData] = useState<Lucky6Home | null>(null);
  const [loading, setLoading] = useState(true);
  const [guess, setGuess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showRules, setShowRules] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await fetchLucky6Home());
    } catch (error) {
      alertError(error, 'Could not load Lucky6');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const canSubmit = useMemo(() => {
    if (!data || !data.enabled || !('verified' in data) || !data.verified) {
      return false;
    }
    return (
      /^\d{6}$/.test(guess) && data.guesses.remaining > 0 && !submitting
    );
  }, [data, guess, submitting]);

  async function onSubmit() {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const result = await submitLucky6Guess(guess);
      alertSuccess(result.message, 'Guess locked');
      setGuess('');
      await load();
    } catch (error) {
      alertError(error, 'Could not submit guess');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View className="flex-1 bg-[#F7F7F5]">
      <View className="px-5" style={{ paddingTop: insets.top + 8 }}>
        <View className="mb-4 flex-row items-center">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            className="h-11 w-11 items-center justify-center rounded-full bg-[#F3F4F6]">
            <AppSymbol name="chevron.left" size={20} tintColor="#1C1917" weight="medium" />
          </Pressable>
          <Text className="flex-1 text-center font-geist-bold text-[18px] text-stone-title">
            JMJ Lucky6
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setShowRules((v) => !v)}
            className="h-11 w-11 items-center justify-center rounded-full bg-[#F3F4F6]">
            <Text className="font-geist-semibold text-[12px] text-stone-title">
              Rules
            </Text>
          </Pressable>
        </View>
      </View>

      {loading || !data ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#1C1917" />
        </View>
      ) : !data.enabled ? (
        <View className="px-5 pt-8">
          <Text className="font-geist text-[15px] text-stone-body">{data.message}</Text>
        </View>
      ) : !data.verified ? (
        <ScrollView contentContainerClassName="gap-5 px-5 pb-10">
          <View className="rounded-[20px] bg-white p-5">
            <Text className="font-geist text-[13px] uppercase tracking-[0.08em] text-muted">
              Current jackpot
            </Text>
            <Text className="mt-2 font-geist-bold text-[34px] text-stone-title">
              ₦{data.jackpotNgn.toLocaleString('en-NG')}
            </Text>
            <Text className="mt-3 font-geist text-[14px] leading-[20px] text-stone-body">
              {data.message}
            </Text>
            <View className="mt-4">
              <Button label="Complete KYC" onPress={() => router.push('/kyc' as Href)} />
            </View>
          </View>
          {showRules ? <RulesList rules={data.rules} /> : null}
        </ScrollView>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerClassName="gap-4 px-5 pb-12"
          keyboardShouldPersistTaps="handled">
          <View className="rounded-[22px] bg-[#1C1917] p-5">
            <Text className="font-geist text-[12px] uppercase tracking-[0.1em] text-white/60">
              Current jackpot
            </Text>
            <Text className="mt-2 font-geist-bold text-[36px] text-white">
              {data.jackpotLabel}
            </Text>
            <Text className="mt-3 font-geist-medium text-[14px] text-white/80">
              {data.guesses.remaining}/{data.guesses.allowance} Guesses Remaining
            </Text>
          </View>

          <View className="rounded-[20px] bg-white p-5">
            <Text className="mb-3 font-geist-semibold text-[14px] text-stone-title">
              Draw countdown
            </Text>
            <CountdownBlock countdown={data.countdown} />
            <Text className="mt-4 text-center font-geist-medium text-[14px] italic text-stone-body">
              {data.motivationalMessage}
            </Text>
          </View>

          <ReviewsCarousel />

          <View className="rounded-[20px] bg-white p-5">
            <Text className="font-geist-semibold text-[15px] text-stone-title">
              Enter today’s guess
            </Text>
            <Text className="mt-1 font-geist text-[13px] text-stone-body">
              Six digits only · 000000–999999 · locked once submitted
            </Text>
            <TextInput
              value={guess}
              onChangeText={(value) =>
                setGuess(value.replace(/\D/g, '').slice(0, 6))
              }
              keyboardType="number-pad"
              maxLength={6}
              placeholder="284761"
              placeholderTextColor="#A8A29E"
              className="mt-4 rounded-[14px] border border-[#E7E5E4] px-4 py-3 text-center font-geist-bold text-[28px] tracking-[0.2em] text-stone-title"
            />
            <View className="mt-4">
              <Button
                label="Lock guess"
                loading={submitting}
                disabled={!canSubmit}
                onPress={() => void onSubmit()}
              />
            </View>
          </View>

          <View className="rounded-[20px] bg-white p-5">
            <Text className="font-geist-semibold text-[15px] text-stone-title">
              Today’s Entries
            </Text>
            {data.todayEntries.length === 0 ? (
              <Text className="mt-2 font-geist text-[14px] text-muted">
                No guesses yet today.
              </Text>
            ) : (
              <View className="mt-3 flex-row flex-wrap gap-2">
                {data.todayEntries.map((entry) => (
                  <View
                    key={entry.id}
                    className="rounded-full bg-[#F3F4F6] px-4 py-2">
                    <Text className="font-geist-semibold text-[15px] tracking-[0.12em] text-stone-title">
                      {entry.number}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          <View className="rounded-[20px] bg-white p-5">
            <Text className="font-geist-semibold text-[15px] text-stone-title">
              Previous Entries This Month
            </Text>
            {data.previousEntriesThisMonth.length === 0 ? (
              <Text className="mt-2 font-geist text-[14px] text-muted">
                Earlier guesses this month will show here.
              </Text>
            ) : (
              <View className="mt-3 gap-2">
                {data.previousEntriesThisMonth.map((entry) => (
                  <View
                    key={entry.id}
                    className="flex-row items-center justify-between">
                    <Text className="font-geist-semibold text-[16px] tracking-[0.1em] text-stone-title">
                      {entry.number}
                    </Text>
                    <Text className="font-geist text-[12px] text-muted">
                      {entry.dayKey}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {data.previousResults && data.previousResults.length > 0 ? (
            <View className="rounded-[20px] bg-white p-5">
              <Text className="font-geist-semibold text-[15px] text-stone-title">
                Previous results
              </Text>
              <View className="mt-3 gap-3">
                {data.previousResults.map((result) => (
                  <View
                    key={result.id}
                    className="flex-row items-center justify-between gap-3">
                    <View className="flex-1">
                      <Text className="font-geist-medium text-[14px] text-stone-title">
                        {result.title}
                      </Text>
                      <Text className="font-geist text-[12px] text-muted">
                        {result.jackpotLabel}
                        {result.jackpotWon ? ' · Jackpot won' : ' · Rollover'}
                      </Text>
                    </View>
                    <Text className="font-geist-bold text-[18px] tracking-[0.12em] text-stone-title">
                      {result.winningNumber}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          <View className="rounded-[20px] bg-white p-5">
            <Text className="font-geist-semibold text-[15px] text-stone-title">
              Earn more guesses
            </Text>
            <Text className="mt-1 font-geist text-[13px] text-stone-body">
              Up to {data.guesses.maxDaily} guesses per day
            </Text>
            <View className="mt-3 gap-3">
              {data.earnMore.map((item) => (
                <View
                  key={item.id}
                  className="flex-row items-start justify-between gap-3">
                  <View className="flex-1">
                    <Text className="font-geist-medium text-[14px] text-stone-title">
                      {item.label}
                    </Text>
                    {item.detail ? (
                      <Text className="font-geist text-[12px] text-muted">
                        {item.detail}
                      </Text>
                    ) : null}
                  </View>
                  <Text
                    className={
                      item.active
                        ? 'font-geist-semibold text-[13px] text-[#166534]'
                        : 'font-geist-semibold text-[13px] text-muted'
                    }>
                    {item.active ? 'Active' : `+${item.bonus}`}
                  </Text>
                </View>
              ))}
            </View>
            <Pressable
              className="mt-4"
              onPress={() => router.push('/referrals' as Href)}>
              <Text className="font-geist-semibold text-[14px] text-stone-title underline">
                Invite a friend
              </Text>
            </Pressable>
          </View>

          {showRules ? <RulesList rules={data.rules} /> : null}
        </ScrollView>
      )}
    </View>
  );
}

function RulesList({ rules }: { rules: string[] }) {
  return (
    <View className="rounded-[20px] bg-white p-5">
      <Text className="font-geist-semibold text-[15px] text-stone-title">
        Lucky6 Rules
      </Text>
      <View className="mt-3 gap-2">
        {rules.map((rule) => (
          <Text
            key={rule}
            className="font-geist text-[13px] leading-[19px] text-stone-body">
            • {rule}
          </Text>
        ))}
      </View>
    </View>
  );
}
