import { router, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';

import { InvestFlowShell } from '@/components/invest/invest-flow-shell';
import { ProfitSplitCard } from '@/components/invest/profit-split-card';
import { RiskLevelCard } from '@/components/invest/risk-level-card';
import { WhatsAppIcon } from '@/components/invest/invest-flow-icons';
import { CompanionNotice } from '@/components/payments/ios-companion-notice';
import { HelpCallIcon } from '@/components/more/help-center-icons';
import { MenuChevronIcon } from '@/components/more/more-icons';
import {
  EXCLUSIVE_WHATSAPP_TEMPLATE,
  RISK_LEVELS,
  type RiskLevelId,
} from '@/constants/invest-flow-data';
import { useSession } from '@/hooks/use-session';
import { useSupportSettings } from '@/hooks/use-support-settings';
import { getInvestDraft, setInvestRiskLevel } from '@/lib/invest-draft';
import { isAppPurchaseBlocked } from '@/lib/payments-gate';
import { openSupportCall, openSupportWhatsApp } from '@/lib/support';

export default function RiskTermsScreen() {
  const blocked = isAppPurchaseBlocked();
  const { user } = useSession();
  const { settings } = useSupportSettings();
  const [riskLevel, setRiskLevel] = useState<RiskLevelId>(
    getInvestDraft().riskLevel,
  );

  const fullName = useMemo(() => {
    const name = [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim();
    return name || '[Full Name]';
  }, [user?.firstName, user?.lastName]);

  const whatsappMessage = useMemo(
    () => EXCLUSIVE_WHATSAPP_TEMPLATE.replace('[Full Name]', fullName),
    [fullName],
  );

  function openExclusiveContact() {
    Alert.alert(
      'Contact us',
      'Amounts from $5,000 need a JMJ arrangement. Choose how you’d like to reach us.',
      [
        {
          text: 'Call Us',
          onPress: () => openSupportCall(settings),
        },
        {
          text: 'WhatsApp',
          onPress: () => openSupportWhatsApp(settings, whatsappMessage),
        },
        { text: 'Cancel', style: 'cancel' },
      ],
    );
  }

  if (blocked) {
    return (
      <InvestFlowShell title="Risk & Terms" step={1} nextLabel="Go back" onNext={() => router.back()}>
        <ScrollView
          className="flex-1"
          contentContainerClassName="gap-6 px-5 pb-6 pt-6"
          showsVerticalScrollIndicator={false}>
          <CompanionNotice />
        </ScrollView>
      </InvestFlowShell>
    );
  }

  const isExclusive = riskLevel === 'exclusive';

  return (
    <InvestFlowShell
      title="Risk & Terms"
      step={1}
      nextLabel={isExclusive ? 'Contact us' : 'Next'}
      onNext={() => {
        setInvestRiskLevel(riskLevel);
        if (isExclusive) {
          openExclusiveContact();
          return;
        }
        router.push('/invest/payout-account' as Href);
      }}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-6 px-5 pb-6 pt-6"
        showsVerticalScrollIndicator={false}>
        <View className="gap-3">
          <Text className="font-geist-bold text-[24px] text-stone-title">Risk Level</Text>
          <Text className="font-geist text-[14px] leading-[20px] text-stone-body">
            Pick the level you are most comfortable with regardless of deposit size. You'll enter
            your investment amount in Step 3, along with projected returns and payment details.
          </Text>
        </View>

        <View className="gap-3">
          {RISK_LEVELS.map((option) => (
            <RiskLevelCard
              key={option.id}
              option={option}
              selected={riskLevel === option.id}
              onPress={() => setRiskLevel(option.id)}
              onContactPress={openExclusiveContact}
            />
          ))}
        </View>

        {isExclusive ? (
          <View className="gap-3">
            <Text className="font-geist-semibold text-[14px] text-stone-title">
              Contact us
            </Text>
            <Text className="font-geist text-[13px] leading-[18px] text-stone-body">
              From $5,000 we arrange onboarding directly. Use the same Call Us or WhatsApp
              channels as Help Center.
            </Text>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Call Us"
              onPress={() => openSupportCall(settings)}
              className="flex-row items-center gap-3 rounded-[16px] bg-white px-4 py-4"
              style={({ pressed }) => [pressed && { opacity: 0.9 }]}>
              <View className="h-10 w-10 items-center justify-center rounded-full bg-[#F3F4F6]">
                <HelpCallIcon />
              </View>
              <Text className="flex-1 font-geist-semibold text-[15px] text-stone-title">
                Call Us
              </Text>
              <MenuChevronIcon />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="WhatsApp"
              onPress={() => openSupportWhatsApp(settings, whatsappMessage)}
              className="flex-row items-center gap-3 rounded-[16px] bg-white px-4 py-4"
              style={({ pressed }) => [pressed && { opacity: 0.9 }]}>
              <View className="h-10 w-10 items-center justify-center rounded-full bg-[#F3F4F6]">
                <WhatsAppIcon color="#1C1917" size={22} />
              </View>
              <Text className="flex-1 font-geist-semibold text-[15px] text-stone-title">
                WhatsApp
              </Text>
              <MenuChevronIcon />
            </Pressable>
          </View>
        ) : null}

        <ProfitSplitCard riskLevel={riskLevel} />
      </ScrollView>
    </InvestFlowShell>
  );
}
