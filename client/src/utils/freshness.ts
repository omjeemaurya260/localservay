import { CATEGORY_CONFIG, type Category } from '../types';

export type FreshnessState = 'FRESH' | 'AGING' | 'STALE' | 'EXPIRED';

export interface FreshnessInfo {
  state: FreshnessState;
  badgeLabel: string;
  dotColor: string;
  badgeBg: string;
  badgeText: string;
  reportedAgo: string;
  updatedAgo: string;
  remainingMinutes: number;
  percentageRemaining: number;
  isExpired: boolean;
}

// Centralized category default lifetimes in hours
export const CATEGORY_LIFETIMES_HOURS: Record<Category, number> = {
  TRAFFIC: 1,
  CROWD: 2,
  ACCIDENT: 3,
  FIRE: 2,
  FLOOD: 6,
  ROAD_BLOCK: 8,
  FESTIVAL: 4,
  INFRASTRUCTURE: 12,
  WEATHER: 6,
  EMERGENCY: 2,
  MEDICAL: 2,
  SAFETY: 3,
  EVENT: 4,
  MISSING_PERSON: 48,
  POWER_OUTAGE: 6,
  WATER_SUPPLY: 6,
  CONSTRUCTION: 8,
  NATURAL_DISASTER: 12,
  SUSPICIOUS: 2,
  POLITICAL_GATHERING: 4,
  RELIGIOUS_GATHERING: 4,
  PARKING: 2,
  OTHER: 3,
};

export function formatRelativeTime(dateString: string): string {
  const time = new Date(dateString).getTime();
  const diffMs = Math.max(0, Date.now() - time);
  const minutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return 'just now';
  if (minutes === 1) return '1 minute ago';
  if (minutes < 60) return `${minutes} minutes ago`;
  if (hours === 1) return '1 hour ago';
  if (hours < 24) return `${hours} hours ago`;
  if (days === 1) return 'yesterday';
  return `${days} days ago`;
}

export function getFreshness(
  category: Category,
  updatedAt: string,
  createdAt?: string,
  expiresAt?: string,
): FreshnessInfo {
  const updatedMs = new Date(updatedAt).getTime();
  const now = Date.now();
  const ageMinutes = Math.max(0, (now - updatedMs) / 60000);

  const lifetimeHours = CATEGORY_LIFETIMES_HOURS[category] ?? CATEGORY_CONFIG[category]?.defaultExpiry ?? 3;
  const lifetimeMinutes = lifetimeHours * 60;

  let remainingMinutes = lifetimeMinutes - ageMinutes;
  if (expiresAt) {
    const expiresMs = new Date(expiresAt).getTime();
    remainingMinutes = Math.max(0, (expiresMs - now) / 60000);
  }

  const percentageRemaining = Math.max(0, Math.min(100, Math.round((remainingMinutes / lifetimeMinutes) * 100)));
  const isExpired = remainingMinutes <= 0 || ageMinutes >= lifetimeMinutes;

  let state: FreshnessState = 'FRESH';
  let badgeLabel = '🟢 Fresh';
  let dotColor = 'bg-emerald-500';
  let badgeBg = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  let badgeText = 'text-emerald-700';

  if (isExpired) {
    state = 'EXPIRED';
    badgeLabel = '⚪ Expired';
    dotColor = 'bg-slate-400';
    badgeBg = 'bg-slate-100 text-slate-500 border-slate-200';
    badgeText = 'text-slate-500';
  } else if (percentageRemaining < 30 || ageMinutes > lifetimeMinutes * 0.7) {
    state = 'STALE';
    badgeLabel = '🟠 Stale';
    dotColor = 'bg-orange-500';
    badgeBg = 'bg-orange-50 text-orange-700 border-orange-200';
    badgeText = 'text-orange-700';
  } else if (percentageRemaining < 70 || ageMinutes > lifetimeMinutes * 0.25) {
    state = 'AGING';
    badgeLabel = '🟡 Aging';
    dotColor = 'bg-amber-400';
    badgeBg = 'bg-amber-50 text-amber-700 border-amber-200';
    badgeText = 'text-amber-700';
  }

  return {
    state,
    badgeLabel,
    dotColor,
    badgeBg,
    badgeText,
    reportedAgo: formatRelativeTime(createdAt ?? updatedAt),
    updatedAgo: formatRelativeTime(updatedAt),
    remainingMinutes: Math.round(remainingMinutes),
    percentageRemaining,
    isExpired,
  };
}
