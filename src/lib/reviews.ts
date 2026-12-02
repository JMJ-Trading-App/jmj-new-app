import { apiRequest } from '@/lib/api/client';

export type JmjReview = {
  id: string;
  displayName: string;
  text: string;
  telegramUrl: string;
  sortOrder: number;
};

export async function fetchActiveReviews(): Promise<JmjReview[]> {
  try {
    const res = await apiRequest<{ reviews: JmjReview[]; count: number }>(
      '/reviews',
    );
    return Array.isArray(res.reviews) ? res.reviews : [];
  } catch {
    return [];
  }
}

export function isValidTelegramUrl(url: string | null | undefined): boolean {
  if (!url?.trim()) return false;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    return (
      host === 't.me' ||
      host === 'telegram.me' ||
      host.endsWith('.t.me') ||
      host === 'telegram.org' ||
      host.endsWith('.telegram.org')
    );
  } catch {
    return false;
  }
}
