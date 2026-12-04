import { apiRequest } from '@/lib/api/client';

export type Lucky6Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  ms: number;
};

export type Lucky6EarnMore = {
  id: string;
  label: string;
  bonus: number;
  active: boolean;
  detail?: string;
};

export type Lucky6PreviousResult = {
  id: string;
  yearMonth: string;
  title: string;
  status: string;
  winningNumber: string;
  jackpotNgn: number;
  jackpotLabel: string;
  jackpotWon: boolean;
  drawnAt: string | null;
  publishedAt: string | null;
};

export type Lucky6Home =
  | {
      enabled: false;
      message: string;
    }
  | {
      enabled: true;
      verified: false;
      message: string;
      jackpotNgn: number;
      closestPrizeNgn?: number;
      closestWinnerCount?: number;
      previousResults?: Lucky6PreviousResult[];
      rules: string[];
    }
  | {
      enabled: true;
      verified: true;
      jackpotNgn: number;
      jackpotLabel: string;
      closestPrizeNgn?: number;
      closestWinnerCount?: number;
      month: {
        id: string;
        yearMonth: string;
        title: string;
        status: string;
        drawAt: string;
      };
      countdown: Lucky6Countdown;
      motivationalMessage: string;
      guesses: {
        remaining: number;
        usedToday: number;
        allowance: number;
        maxDaily: number;
        base: number;
        bonuses: {
          referral: number;
          signals: number;
          pool: number;
          portfolio: number;
        };
      };
      todayEntries: Array<{ id: string; number: string; createdAt: string }>;
      previousEntriesThisMonth: Array<{
        id: string;
        number: string;
        dayKey: string;
        createdAt: string;
      }>;
      previousResults?: Lucky6PreviousResult[];
      earnMore: Lucky6EarnMore[];
      rules: string[];
      timezone: string;
    };

export function fetchLucky6Home() {
  return apiRequest<Lucky6Home>('/lucky6/home', { auth: true });
}

export function submitLucky6Guess(number: string) {
  return apiRequest<{
    message: string;
    guess: { id: string; number: string; dayKey: string; createdAt: string };
    remaining: number;
  }>('/lucky6/guess', {
    method: 'POST',
    auth: true,
    body: { number },
  });
}

export function fetchLucky6Rules() {
  return apiRequest<{ rules: string[] }>('/lucky6/rules');
}
