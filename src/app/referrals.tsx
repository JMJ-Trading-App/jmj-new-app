import { router, type Href } from 'expo-router';
import { AppSymbol } from '@/components/ui/app-symbol';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Share,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { alertError, alertSuccess } from '@/lib/errors';
import { fetchPayoutAccounts } from '@/lib/payout';
import {
  createFriendInvite,
  fetchMyReferral,
  requestReferralWithdrawal,
  type ReferralSummary,
} from '@/lib/referrals';

function statusLabel(status: string) {
  switch (status) {
    case 'SAVED':
      return 'Saved';
    case 'SIGNED_UP':
      return 'Joined';
    case 'EXPIRED':
      return 'Expired';
    default:
      return 'Invited';
  }
}

function formatUsd(amount: number) {
  return `$${amount.toFixed(amount % 1 === 0 ? 0 : 2)}`;
}

function withdrawalStatusLabel(status: string) {
  switch (status) {
    case 'REQUESTED':
      return 'Requested';
    case 'APPROVED':
      return 'Approved';
    case 'PAID':
      return 'Paid';
    case 'REJECTED':
      return 'Rejected';
    default:
      return status;
  }
}

export default function ReferralsScreen() {
  const insets = useSafeAreaInsets();
  const [data, setData] = useState<ReferralSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [friendName, setFriendName] = useState('');
  const [friendEmail, setFriendEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [payoutAccountId, setPayoutAccountId] = useState<string | null>(null);
  const [payoutLabels, setPayoutLabels] = useState<
    Array<{ id: string; label: string }>
  >([]);

  const cash = data?.cash;
  const defaultAmount = useMemo(() => {
    if (!cash) return 21;
    return Math.max(cash.minWithdrawalUsd, cash.availableUsd);
  }, [cash]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [referral, payout] = await Promise.all([
        fetchMyReferral(),
        fetchPayoutAccounts().catch(() => null),
      ]);
      setData(referral);
      const accounts: Array<{ id: string; label: string }> = [];
      if (payout?.bank) {
        accounts.push({
          id: payout.bank.id,
          label: `${payout.bank.bankName ?? 'Bank'} ${payout.bank.accountMasked ?? ''}`.trim(),
        });
      }
      if (payout?.crypto) {
        accounts.push({
          id: payout.crypto.id,
          label: `${payout.crypto.assetLabel ?? 'Crypto'} · ${payout.crypto.addressMasked ?? ''}`.trim(),
        });
      }
      setPayoutLabels(accounts);
      setPayoutAccountId((prev) => {
        if (prev && accounts.some((a) => a.id === prev)) return prev;
        return accounts[0]?.id ?? null;
      });
    } catch (error) {
      alertError(error, 'Could not load referrals');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function shareCode() {
    if (!data) return;
    try {
      await Share.share({ message: data.shareMessage });
    } catch {
      // user cancelled
    }
  }

  async function saveFriend() {
    if (saving || friendName.trim().length < 2) return;
    setSaving(true);
    try {
      const result = await createFriendInvite({
        friendName,
        friendEmail: friendEmail.trim() || undefined,
      });
      setData(result.referral);
      setFriendName('');
      setFriendEmail('');
      alertSuccess(result.message, 'Friend saved');
      await Share.share({
        message: `${result.referral.shareMessage} This invite is for ${result.invite.friendName}.`,
      });
    } catch (error) {
      alertError(error, 'Could not save friend');
    } finally {
      setSaving(false);
    }
  }

  async function withdrawCash() {
    if (!cash || withdrawing || !payoutAccountId) return;
    const amount = cash.availableUsd;
    if (amount < cash.minWithdrawalUsd) {
      alertError(
        new Error(`Minimum withdrawal is ${formatUsd(cash.minWithdrawalUsd)}.`),
        'Cannot withdraw yet',
      );
      return;
    }
    setWithdrawing(true);
    try {
      const result = await requestReferralWithdrawal({
        amountUsd: amount,
        payoutAccountId,
      });
      setData((prev) => (prev ? { ...prev, cash: result.cash } : prev));
      alertSuccess(result.message, 'Withdrawal requested');
    } catch (error) {
      alertError(error, 'Could not request withdrawal');
    } finally {
      setWithdrawing(false);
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
            Referrals
          </Text>
          <View className="h-11 w-11" />
        </View>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#1C1917" />
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerClassName="gap-5 px-5 pb-10"
          keyboardShouldPersistTaps="handled">
          <View className="rounded-[20px] bg-white p-5">
            <Text className="font-geist text-[13px] uppercase tracking-[0.08em] text-muted">
              Your referral code
            </Text>
            <Text className="mt-2 font-geist-bold text-[32px] tracking-[0.12em] text-stone-title">
              {data?.referralCode ?? '—'}
            </Text>
            <Text className="mt-2 font-geist text-[14px] leading-[20px] text-stone-body">
              Friends who join with your code get a{' '}
              {formatUsd(cash?.cashPerVerifiedUsd ?? 7)} signup bonus. You earn
              points when they use Signals (2), Classes (3), or Portfolio / Pool
              (5).
            </Text>
            <View className="mt-4 flex-row flex-wrap gap-6">
              <View>
                <Text className="font-geist-bold text-[22px] text-stone-title">
                  {data?.referralCount ?? 0}
                </Text>
                <Text className="font-geist text-[12px] text-muted">Sign-ups</Text>
              </View>
              <View>
                <Text className="font-geist-bold text-[22px] text-stone-title">
                  {data?.referralPoints ?? 0}
                </Text>
                <Text className="font-geist text-[12px] text-muted">
                  Referral points
                </Text>
              </View>
              <View>
                <Text className="font-geist-bold text-[22px] text-stone-title">
                  {data?.monthReferralPoints ?? 0}
                </Text>
                <Text className="font-geist text-[12px] text-muted">This month</Text>
              </View>
            </View>
            <View className="mt-4">
              <Button label="Share code" onPress={() => void shareCode()} />
            </View>
          </View>

          {cash?.showOnHome ? (
            <View className="rounded-[20px] bg-white p-5">
              <Text className="font-geist-semibold text-[16px] text-stone-title">
                Your signup bonus
              </Text>
              <Text className="mt-1 font-geist text-[14px] leading-[20px] text-stone-body">
                Available {formatUsd(cash.availableUsd)}
                {cash.unlocked ? ' · unlocked' : ' · locked'}
                {cash.reservedUsd
                  ? ` · ${formatUsd(cash.reservedUsd)} pending`
                  : ''}
              </Text>
              {!cash.unlocked || cash.unlockReason ? (
                <Text className="mt-2 font-geist text-[13px] leading-[18px] text-[#8A6D10]">
                  {!cash.unlocked
                    ? 'Congratulations! Your $7 referral reward is yours. Withdraw it after joining a pool or portfolio management, or use it as a discount on any VIP subscription.'
                    : cash.unlockReason}
                </Text>
              ) : null}}

              {payoutLabels.length === 0 ? (
                <View className="mt-4">
                  <Text className="mb-3 font-geist text-[13px] text-muted">
                    Add a payout account before withdrawing.
                  </Text>
                  <Button
                    label="Add payout account"
                    variant="secondary"
                    onPress={() => router.push('/payout-account/method' as Href)}
                  />
                </View>
              ) : (
                <View className="mt-4 gap-2">
                  <Text className="font-geist text-[12px] uppercase tracking-[0.06em] text-muted">
                    Payout to
                  </Text>
                  {payoutLabels.map((account) => {
                    const selected = account.id === payoutAccountId;
                    return (
                      <Pressable
                        key={account.id}
                        onPress={() => setPayoutAccountId(account.id)}
                        className={`rounded-[14px] border px-4 py-3 ${
                          selected
                            ? 'border-stone-title bg-[#F7F7F5]'
                            : 'border-[#E7E5E4] bg-white'
                        }`}>
                        <Text className="font-geist-medium text-[14px] text-stone-title">
                          {account.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}

              <View className="mt-4">
                <Button
                  label={
                    cash.canWithdraw
                      ? `Withdraw ${formatUsd(defaultAmount)}`
                      : `Withdraw (min ${formatUsd(cash.minWithdrawalUsd)})`
                  }
                  loading={withdrawing}
                  disabled={!cash.canWithdraw || !payoutAccountId || withdrawing}
                  onPress={() => void withdrawCash()}
                />
              </View>

              {cash.withdrawals.length > 0 ? (
                <View className="mt-5 gap-2">
                  <Text className="font-geist-semibold text-[14px] text-stone-title">
                    Withdrawal history
                  </Text>
                  {cash.withdrawals.map((row) => (
                    <View
                      key={row.id}
                      className="flex-row items-center justify-between rounded-[14px] bg-[#F7F7F5] px-3 py-3">
                      <View className="flex-1 pr-3">
                        <Text className="font-geist-semibold text-[14px] text-stone-title">
                          {formatUsd(row.amountUsd)}
                        </Text>
                        <Text className="font-geist text-[12px] text-muted">
                          {new Date(row.createdAt).toLocaleDateString()}
                        </Text>
                      </View>
                      <Text className="font-geist-medium text-[12px] text-[#8A6D10]">
                        {withdrawalStatusLabel(row.status)}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          ) : null}

          <View className="rounded-[20px] bg-white p-5">
            <Text className="font-geist-semibold text-[16px] text-stone-title">
              Save that friend
            </Text>
            <Text className="mt-1 font-geist text-[14px] leading-[20px] text-stone-body">
              Bring a friend to invest. Add their name, share your code, and track
              when they join.
            </Text>
            <TextInput
              value={friendName}
              onChangeText={setFriendName}
              placeholder="Friend's name"
              placeholderTextColor="#A8A29E"
              className="mt-4 rounded-[14px] border border-[#E7E5E4] px-4 py-3 font-geist text-[15px] text-stone-title"
            />
            <TextInput
              value={friendEmail}
              onChangeText={setFriendEmail}
              placeholder="Friend's email (optional)"
              placeholderTextColor="#A8A29E"
              autoCapitalize="none"
              keyboardType="email-address"
              className="mt-3 rounded-[14px] border border-[#E7E5E4] px-4 py-3 font-geist text-[15px] text-stone-title"
            />
            <View className="mt-4">
              <Button
                label="Save friend"
                loading={saving}
                disabled={friendName.trim().length < 2}
                onPress={() => void saveFriend()}
              />
            </View>
          </View>

          <View className="gap-2">
            <Text className="font-geist-semibold text-[15px] text-stone-title">
              Your friends
            </Text>
            {(data?.invites.length ?? 0) === 0 ? (
              <View className="rounded-[16px] bg-white px-4 py-5">
                <Text className="font-geist text-[14px] text-muted">
                  No friends saved yet. Add someone above to get started.
                </Text>
              </View>
            ) : (
              data!.invites.map((invite) => (
                <View
                  key={invite.id}
                  className="flex-row items-center justify-between rounded-[16px] bg-white px-4 py-3">
                  <View className="flex-1 pr-3">
                    <Text className="font-geist-semibold text-[15px] text-stone-title">
                      {invite.friendName}
                    </Text>
                    {invite.friendEmail ? (
                      <Text className="font-geist text-[12px] text-muted">
                        {invite.friendEmail}
                      </Text>
                    ) : null}
                  </View>
                  <View className="rounded-full bg-[#F5E8B0] px-3 py-1">
                    <Text className="font-geist-medium text-[12px] text-[#8A6D10]">
                      {statusLabel(invite.status)}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
