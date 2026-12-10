import { router, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import { InvestFlowShell } from '@/components/invest/invest-flow-shell';
import { PaymentSummaryCard } from '@/components/invest/payment-summary-card';
import { ProjectedReturnsCard } from '@/components/invest/projected-returns-card';
import {
  DEPOSIT_PRESETS,
  formatUsd,
  formatUsdParts,
  MAX_ONLINE_DEPOSIT,
  MIN_DEPOSIT,
} from '@/constants/invest-flow-data';
import { cn } from '@/lib/cn';
import { getInvestDraft, setInvestAmount } from '@/lib/invest-draft';

function parseAmountInput(raw: string) {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  const normalized =
    parts.length <= 1
      ? cleaned
      : `${parts[0]}.${parts.slice(1).join('').slice(0, 2)}`;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : 0;
}

export default function DepositReturnsScreen() {
  const draft = getInvestDraft();
  const draftAmount = draft.amountUsd;
  const riskLevel = draft.riskLevel;
  const [deposit, setDeposit] = useState(draftAmount);
  const [editing, setEditing] = useState(false);
  const [draftText, setDraftText] = useState(String(draftAmount));
  const [expanded, setExpanded] = useState(false);
  const amountParts = useMemo(() => formatUsdParts(deposit), [deposit]);
  const belowMinimum = deposit < MIN_DEPOSIT;
  const aboveOnlineMax = deposit > MAX_ONLINE_DEPOSIT;

  function commitEdit() {
    const next = Math.max(0, parseAmountInput(draftText));
    const clamped = Math.round(next * 100) / 100;
    setDeposit(clamped);
    setDraftText(String(clamped));
    setEditing(false);
  }

  return (
    <InvestFlowShell
      title="Deposit & Returns"
      step={3}
      nextDisabled={belowMinimum || aboveOnlineMax}
      onNext={() => {
        setInvestAmount(deposit);
        router.push('/invest/payment' as Href);
      }}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-6 px-5 pb-6 pt-6"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View className="items-center gap-2">
          {editing ? (
            <View className="w-full max-w-[280px] items-center">
              <TextInput
                autoFocus
                value={draftText}
                onChangeText={setDraftText}
                onBlur={commitEdit}
                onSubmitEditing={commitEdit}
                keyboardType="decimal-pad"
                returnKeyType="done"
                selectTextOnFocus
                placeholder={String(MIN_DEPOSIT)}
                placeholderTextColor="#A8A29E"
                className="w-full rounded-[16px] border border-[#E8C84A] bg-[#FFFDF5] px-4 py-3 text-center font-geist-bold text-[36px] text-stone-title"
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Done editing amount"
                onPress={commitEdit}
                className="mt-2 rounded-full bg-[#F5E8B0] px-4 py-2">
                <Text className="font-geist-semibold text-[13px] text-[#8A6D10]">Done</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Edit investment amount"
              onPress={() => {
                setDraftText(String(deposit));
                setEditing(true);
              }}
              style={({ pressed }) => [pressed && { opacity: 0.85 }]}>
              <View className="flex-row items-end justify-center">
                <Text className="font-geist-bold text-[40px] leading-[48px] text-stone-title">
                  {amountParts.whole}
                </Text>
                <Text className="mb-1.5 font-geist-bold text-[28px] leading-[34px] text-[#A8A29E]">
                  {amountParts.cents}
                </Text>
              </View>
              <Text className="mt-1 text-center font-geist text-[12px] text-[#C4A015]">
                Tap to edit amount
              </Text>
            </Pressable>
          )}
          <Text className="font-geist text-[13px] text-muted">
            Minimum investment: {formatUsd(MIN_DEPOSIT, 0)} · Online max:{' '}
            {formatUsd(MAX_ONLINE_DEPOSIT, 0)}
          </Text>
          {belowMinimum ? (
            <Text className="font-geist-medium text-[13px] text-error">
              Enter at least {formatUsd(MIN_DEPOSIT, 0)} to continue
            </Text>
          ) : null}
          {aboveOnlineMax ? (
            <Text className="font-geist-medium text-[13px] text-error">
              Amounts above {formatUsd(MAX_ONLINE_DEPOSIT, 0)} need a JMJ arrangement.
              Go back and choose Exclusive to contact us.
            </Text>
          ) : null}
        </View>

        <View className="flex-row flex-wrap gap-2">
          {DEPOSIT_PRESETS.map((preset) => {
            const selected = !editing && deposit === preset;
            return (
              <Pressable
                key={preset}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => {
                  setDeposit(preset);
                  setDraftText(String(preset));
                  setEditing(false);
                }}
                className={cn(
                  'min-w-[72px] flex-1 items-center rounded-[14px] px-3 py-3',
                  selected ? 'border border-[#E8C84A] bg-[#FBF6E4]' : 'bg-[#F3F4F6]',
                )}
                style={({ pressed }) => [pressed && { opacity: 0.9 }]}>
                <Text
                  className={cn(
                    'font-geist-semibold text-[14px]',
                    selected ? 'text-[#8A6D10]' : 'text-stone-title',
                  )}>
                  {formatUsd(preset, 0)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <ProjectedReturnsCard
          deposit={deposit}
          riskLevel={riskLevel}
          expanded={expanded}
          onToggle={() => setExpanded((current) => !current)}
        />

        <PaymentSummaryCard deposit={deposit} />
      </ScrollView>
    </InvestFlowShell>
  );
}
