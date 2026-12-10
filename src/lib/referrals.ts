import { apiRequest } from '@/lib/api/client';

export type FriendInviteItem = {
  id: string;
  friendName: string;
  friendEmail: string | null;
  friendPhone: string | null;
  token: string;
  status: 'PENDING' | 'SIGNED_UP' | 'SAVED' | 'EXPIRED' | string;
  savedAt: string | null;
  createdAt: string;
};

export type ReferralCashSummary = {
  cashPerVerifiedUsd: number;
  minWithdrawalUsd: number;
  signedUpWithCode?: boolean;
  showOnHome?: boolean;
  /** Compact home banner — true only within 24h of award while balance remains. */
  showHomeBanner?: boolean;
  awardedAt?: string | null;
  homeStatus?:
    | 'none'
    | 'pending_kyc'
    | 'locked'
    | 'ready'
    | 'pending_payout'
    | 'paid'
    | string;
  verifiedReferrals: number;
  earnedUsd: number;
  reservedUsd: number;
  paidUsd: number;
  availableUsd: number;
  withdrawableUsd: number;
  unlocked: boolean;
  kycVerified: boolean;
  canWithdraw: boolean;
  unlockReason: string | null;
  withdrawals: ReferralWithdrawalItem[];
};

export type ReferralWithdrawalItem = {
  id: string;
  userId: string;
  payoutAccountId: string;
  amountUsd: number;
  status: 'REQUESTED' | 'APPROVED' | 'PAID' | 'REJECTED' | 'CANCELLED' | string;
  adminNote: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  payoutAccount?: {
    id: string;
    type: string;
    bankName: string | null;
    accountMasked: string | null;
    assetLabel: string | null;
    addressMasked: string | null;
  };
};

export type ReferralSummary = {
  referralCode: string;
  shareMessage: string;
  referralCount: number;
  friendsSaved: number;
  referralPoints: number;
  monthReferralPoints: number;
  cash: ReferralCashSummary;
  invites: FriendInviteItem[];
};

export function fetchMyReferral() {
  return apiRequest<ReferralSummary>('/referrals/me', { auth: true });
}

export function fetchReferralCash() {
  return apiRequest<ReferralCashSummary>('/referrals/me/cash', { auth: true });
}

export function requestReferralWithdrawal(payload: {
  amountUsd: number;
  payoutAccountId: string;
}) {
  return apiRequest<{
    message: string;
    withdrawal: ReferralWithdrawalItem;
    cash: ReferralCashSummary;
  }>('/referrals/me/withdrawals', {
    method: 'POST',
    auth: true,
    body: payload,
  });
}

export function createFriendInvite(payload: {
  friendName: string;
  friendEmail?: string;
  friendPhone?: string;
}) {
  return apiRequest<{
    message: string;
    invite: FriendInviteItem;
    referral: ReferralSummary;
  }>('/referrals/friends', {
    method: 'POST',
    auth: true,
    body: {
      friendName: payload.friendName.trim(),
      ...(payload.friendEmail?.trim()
        ? { friendEmail: payload.friendEmail.trim().toLowerCase() }
        : {}),
      ...(payload.friendPhone?.trim()
        ? { friendPhone: payload.friendPhone.trim() }
        : {}),
    },
  });
}
