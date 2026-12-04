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

export type ReferralSummary = {
  referralCode: string;
  shareMessage: string;
  referralCount: number;
  friendsSaved: number;
  referralPoints: number;
  monthReferralPoints: number;
  invites: FriendInviteItem[];
};

export function fetchMyReferral() {
  return apiRequest<ReferralSummary>('/referrals/me', { auth: true });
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
