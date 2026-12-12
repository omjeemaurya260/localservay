// TypeScript types for LocalVision

export type Role = 'USER' | 'ADMIN' | 'MODERATOR';
export type Severity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type ReportStatus = 'ACTIVE' | 'RESOLVED' | 'EXPIRED' | 'REMOVED';
export type VerificationStatus = 'UNVERIFIED' | 'DEVELOPING' | 'CONFIRMED' | 'DISPUTED' | 'OFFICIAL';
export type ConfirmationType = 'CONFIRM' | 'DISPUTE' | 'RESOLVE';
export type MediaType = 'PHOTO' | 'VIDEO';

export type SourceType = 'COMMUNITY' | 'OFFICIAL' | 'SYSTEM' | 'AI_SUMMARY' | 'EVENT_ORGANIZER';
export type ModerationStatus = 'PENDING' | 'APPROVED' | 'FLAGGED' | 'REMOVED' | 'DUPLICATE' | 'RESOLVED';
export type LifecycleStage = 'NEW' | 'DEVELOPING' | 'COMMUNITY_CONFIRMED' | 'RESOLVED' | 'EXPIRED';

export type Category =
  | 'EMERGENCY'
  | 'ACCIDENT'
  | 'FIRE'
  | 'FLOOD'
  | 'ROAD_BLOCK'
  | 'TRAFFIC'
  | 'MEDICAL'
  | 'SAFETY'
  | 'FESTIVAL'
  | 'EVENT'
  | 'CROWD'
  | 'WEATHER'
  | 'INFRASTRUCTURE'
  | 'MISSING_PERSON'
  | 'POWER_OUTAGE'
  | 'WATER_SUPPLY'
  | 'CONSTRUCTION'
  | 'NATURAL_DISASTER'
  | 'SUSPICIOUS'
  | 'POLITICAL_GATHERING'
  | 'RELIGIOUS_GATHERING'
  | 'PARKING'
  | 'OTHER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  reliabilityScore: number;
  reportCount: number;
  confirmedReports: number;
  disputedReports: number;
  createdAt: string;
}

export interface Media {
  id: string;
  reportId: string;
  url: string;
  type: MediaType;
  caption?: string;
  createdAt: string;
}

export interface Evidence {
  id: string;
  reportId?: string;
  type: 'PHOTO' | 'VIDEO';
  url: string;
  thumbnail?: string;
  caption?: string;
  createdAt?: string;
}

export interface ReportHistoryItem {
  id: string;
  action: 'CREATED' | 'CONFIRMED' | 'DISPUTED' | 'UPDATED' | 'RESOLVED' | 'MODERATED' | 'EVIDENCE_ADDED';
  timestamp: string;
  actor: string;
  note?: string;
}

export interface ResolutionReport {
  id: string;
  reportId: string;
  userId: string;
  reason: string; // e.g. "Road is clear", "Fire is controlled", "Traffic normalized", "Crowd reduced", "Flooding disappeared", "Event ended"
  createdAt: string;
}

export interface Confirmation {
  id: string;
  reportId: string;
  userId: string;
  type: ConfirmationType;
  reason?: string;
  createdAt: string;
}

export interface Report {
  id: string;
  userId: string;
  category: Category;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  severity: Severity;
  status: ReportStatus;
  sourceType: SourceType;
  lifecycleStage: LifecycleStage;
  moderationStatus: ModerationStatus;
  locationType?: 'EXACT' | 'APPROXIMATE';
  confidenceScore: number;
  verificationStatus: VerificationStatus;
  isDemo: boolean;
  crowdLevel?: string;
  roadCondition?: string;
  trafficLevel?: string;
  estimatedDuration?: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
  user?: User;
  media?: Media[];
  evidence?: Evidence[];
  confirmations?: Confirmation[];
  history?: ReportHistoryItem[];
  resolutionCount?: number;
  resolutionReason?: string;
  resolutionReports?: ResolutionReport[];
  flagReason?: string;
  reporterName?: string;
  reporterReliability?: number;
  _count?: {
    confirmations: number;
  };
  confirmCount?: number;
  disputeCount?: number;
  distance?: number; // km from user
  userConfirmation?: ConfirmationType | null;
  relatedReports?: Report[];
  clusterId?: string;
  clusterSummary?: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  category: string;
  latitude: number;
  longitude: number;
  startTime: string;
  endTime?: string;
  crowdLevel?: string;
  parking?: string;
  roadImpact?: string;
  isOfficial: boolean;
  isDemo: boolean;
  sourceType?: SourceType;
  organizerName?: string;
  organizerNotes?: string;
  communityUpdatesCount?: number;
  lastCommunityUpdate?: string;
  createdAt: string;
  distance?: number;
}

export interface Notification {
  id: string;
  userId: string;
  reportId?: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  report?: Report;
}

export interface OfficialSource {
  id: string;
  name: string;
  organization: string;
  type: string;
  verificationStatus: VerificationStatus;
  isVerified: boolean;
  contactInfo?: string;
  createdAt: string;
}

export interface OfficialAlert {
  id: string;
  sourceId: string;
  sourceName: string;
  organization: string;
  title: string;
  description: string;
  category: Category;
  severity: Severity;
  latitude: number;
  longitude: number;
  radiusKm: number;
  isVerified: boolean;
  issuedAt: string;
  expiresAt: string;
  actionAdvice?: string;
  isDemo?: boolean;
}

export interface LocalSituation {
  overallActivity: 'Low' | 'Moderate' | 'High' | 'Very High';
  headline: string;
  summaryText: string;
  highlights: string[];
  emergencyCount: number;
  trafficCount: number;
  eventCount: number;
  roadCount: number;
  lastUpdated: string;
}

export interface RouteAlert {
  report: Report;
  distanceFromRouteKm: number;
  timeMinutesAgo: number;
  confidenceScore: number;
  corridorLocation: string;
}

export interface AreaSummary {
  summary: string;
  emergencyCount: number;
  trafficCount: number;
  eventCount: number;
  overallActivity: 'Low' | 'Moderate' | 'High' | 'Very High';
  topIncidents: Report[];
  lastUpdated: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasNext: boolean;
}

export interface ReportFilters {
  category?: Category | 'ALL';
  severity?: Severity | 'ALL';
  status?: ReportStatus;
  lifecycleStage?: LifecycleStage | 'ALL';
  sourceType?: SourceType | 'ALL';
  time?: '15min' | '1h' | '6h' | 'today';
  lat?: number;
  lng?: number;
  radius?: number;
  page?: number;
  pageSize?: number;
}

export interface AdminStats {
  totalReports: number;
  activeReports: number;
  criticalReports: number;
  resolvedReports: number;
  totalUsers: number;
  reportsToday: number;
  pendingModeration: number;
  disputedReports: number;
}

export interface CategoryConfig {
  label: string;
  emoji: string;
  color: string;
  bgColor: string;
  borderColor: string;
  markerColor: string;
  defaultExpiry: number; // hours
}

export const CATEGORY_CONFIG: Record<Category, CategoryConfig> = {
  EMERGENCY: { label: 'Emergency', emoji: '🚨', color: 'text-red-600', bgColor: 'bg-red-50', borderColor: 'border-red-200', markerColor: '#ef4444', defaultExpiry: 2 },
  ACCIDENT: { label: 'Accident', emoji: '💥', color: 'text-orange-600', bgColor: 'bg-orange-50', borderColor: 'border-orange-200', markerColor: '#f97316', defaultExpiry: 3 },
  FIRE: { label: 'Fire', emoji: '🔥', color: 'text-red-700', bgColor: 'bg-red-100', borderColor: 'border-red-300', markerColor: '#dc2626', defaultExpiry: 2 },
  FLOOD: { label: 'Flood', emoji: '🌊', color: 'text-blue-700', bgColor: 'bg-blue-50', borderColor: 'border-blue-200', markerColor: '#3b82f6', defaultExpiry: 6 },
  ROAD_BLOCK: { label: 'Road Block', emoji: '🛣️', color: 'text-yellow-700', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-200', markerColor: '#eab308', defaultExpiry: 8 },
  TRAFFIC: { label: 'Traffic', emoji: '🚗', color: 'text-amber-600', bgColor: 'bg-amber-50', borderColor: 'border-amber-200', markerColor: '#f59e0b', defaultExpiry: 1 },
  MEDICAL: { label: 'Medical', emoji: '🏥', color: 'text-red-600', bgColor: 'bg-red-50', borderColor: 'border-red-200', markerColor: '#ef4444', defaultExpiry: 2 },
  SAFETY: { label: 'Safety', emoji: '⚠️', color: 'text-orange-600', bgColor: 'bg-orange-50', borderColor: 'border-orange-200', markerColor: '#f97316', defaultExpiry: 3 },
  FESTIVAL: { label: 'Festival', emoji: '🎉', color: 'text-purple-600', bgColor: 'bg-purple-50', borderColor: 'border-purple-200', markerColor: '#9333ea', defaultExpiry: 4 },
  EVENT: { label: 'Event', emoji: '📅', color: 'text-blue-600', bgColor: 'bg-blue-50', borderColor: 'border-blue-200', markerColor: '#2563eb', defaultExpiry: 4 },
  CROWD: { label: 'Crowd', emoji: '👥', color: 'text-violet-600', bgColor: 'bg-violet-50', borderColor: 'border-violet-200', markerColor: '#7c3aed', defaultExpiry: 2 },
  WEATHER: { label: 'Weather', emoji: '🌧️', color: 'text-sky-600', bgColor: 'bg-sky-50', borderColor: 'border-sky-200', markerColor: '#0284c7', defaultExpiry: 6 },
  INFRASTRUCTURE: { label: 'Infrastructure', emoji: '🏗️', color: 'text-gray-600', bgColor: 'bg-gray-50', borderColor: 'border-gray-200', markerColor: '#6b7280', defaultExpiry: 12 },
  MISSING_PERSON: { label: 'Missing Person', emoji: '🔍', color: 'text-pink-600', bgColor: 'bg-pink-50', borderColor: 'border-pink-200', markerColor: '#ec4899', defaultExpiry: 48 },
  POWER_OUTAGE: { label: 'Power Outage', emoji: '⚡', color: 'text-yellow-600', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-200', markerColor: '#ca8a04', defaultExpiry: 6 },
  WATER_SUPPLY: { label: 'Water Supply', emoji: '💧', color: 'text-cyan-600', bgColor: 'bg-cyan-50', borderColor: 'border-cyan-200', markerColor: '#0891b2', defaultExpiry: 6 },
  CONSTRUCTION: { label: 'Construction', emoji: '🚧', color: 'text-orange-700', bgColor: 'bg-orange-50', borderColor: 'border-orange-200', markerColor: '#c2410c', defaultExpiry: 8 },
  NATURAL_DISASTER: { label: 'Natural Disaster', emoji: '🌪️', color: 'text-red-800', bgColor: 'bg-red-100', borderColor: 'border-red-300', markerColor: '#991b1b', defaultExpiry: 12 },
  SUSPICIOUS: { label: 'Suspicious Activity', emoji: '👀', color: 'text-slate-600', bgColor: 'bg-slate-50', borderColor: 'border-slate-200', markerColor: '#475569', defaultExpiry: 2 },
  POLITICAL_GATHERING: { label: 'Political Gathering', emoji: '🏛️', color: 'text-indigo-600', bgColor: 'bg-indigo-50', borderColor: 'border-indigo-200', markerColor: '#4f46e5', defaultExpiry: 4 },
  RELIGIOUS_GATHERING: { label: 'Religious Gathering', emoji: '🕌', color: 'text-amber-700', bgColor: 'bg-amber-50', borderColor: 'border-amber-200', markerColor: '#b45309', defaultExpiry: 4 },
  PARKING: { label: 'Parking', emoji: '🅿️', color: 'text-teal-600', bgColor: 'bg-teal-50', borderColor: 'border-teal-200', markerColor: '#0d9488', defaultExpiry: 2 },
  OTHER: { label: 'Other', emoji: '📌', color: 'text-gray-600', bgColor: 'bg-gray-50', borderColor: 'border-gray-200', markerColor: '#6b7280', defaultExpiry: 3 },
};

export const SEVERITY_CONFIG = {
  LOW: { label: 'Low', color: 'text-green-600', bgColor: 'bg-green-50', borderColor: 'border-green-200', dot: 'bg-green-500' },
  MEDIUM: { label: 'Medium', color: 'text-yellow-600', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-200', dot: 'bg-yellow-500' },
  HIGH: { label: 'High', color: 'text-orange-600', bgColor: 'bg-orange-50', borderColor: 'border-orange-200', dot: 'bg-orange-500' },
  CRITICAL: { label: 'Critical', color: 'text-red-600', bgColor: 'bg-red-50', borderColor: 'border-red-200', dot: 'bg-red-500 animate-pulse' },
};

export const VERIFICATION_CONFIG = {
  UNVERIFIED: { label: 'Unverified', color: 'text-gray-500', bgColor: 'bg-gray-100', emoji: '⚪' },
  DEVELOPING: { label: 'Developing', color: 'text-yellow-600', bgColor: 'bg-yellow-100', emoji: '🟡' },
  CONFIRMED: { label: 'Community Confirmed', color: 'text-green-600', bgColor: 'bg-green-100', emoji: '🟢' },
  DISPUTED: { label: 'Disputed', color: 'text-red-600', bgColor: 'bg-red-100', emoji: '🔴' },
  OFFICIAL: { label: 'Official Source', color: 'text-blue-600', bgColor: 'bg-blue-100', emoji: '✓' },
};

export const SOURCE_CONFIG: Record<SourceType, { label: string; badge: string; emoji: string; color: string; bgColor: string; borderColor: string }> = {
  COMMUNITY: { label: 'Community Report', badge: '👥 Community Report', emoji: '👥', color: 'text-emerald-700', bgColor: 'bg-emerald-50', borderColor: 'border-emerald-200' },
  OFFICIAL: { label: 'Official Source', badge: '✓ Official Source', emoji: '✓', color: 'text-blue-700', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
  SYSTEM: { label: 'System Generated', badge: '⚙️ System Alert', emoji: '⚙️', color: 'text-slate-700', bgColor: 'bg-slate-100', borderColor: 'border-slate-300' },
  AI_SUMMARY: { label: 'AI Summary', badge: '🤖 AI Summary', emoji: '🤖', color: 'text-indigo-700', bgColor: 'bg-indigo-50', borderColor: 'border-indigo-200' },
  EVENT_ORGANIZER: { label: 'Event Organizer', badge: '🎪 Event Organizer', emoji: '🎪', color: 'text-purple-700', bgColor: 'bg-purple-50', borderColor: 'border-purple-200' },
};

export const LIFECYCLE_CONFIG: Record<LifecycleStage, { label: string; step: number; color: string; bgColor: string; dot: string }> = {
  NEW: { label: 'New', step: 1, color: 'text-blue-700', bgColor: 'bg-blue-50', dot: 'bg-blue-500' },
  DEVELOPING: { label: 'Developing', step: 2, color: 'text-amber-700', bgColor: 'bg-amber-50', dot: 'bg-amber-500' },
  COMMUNITY_CONFIRMED: { label: 'Community Confirmed', step: 3, color: 'text-emerald-700', bgColor: 'bg-emerald-50', dot: 'bg-emerald-500' },
  RESOLVED: { label: 'Resolved', step: 4, color: 'text-slate-700', bgColor: 'bg-slate-100', dot: 'bg-slate-400' },
  EXPIRED: { label: 'Expired', step: 5, color: 'text-gray-500', bgColor: 'bg-gray-100', dot: 'bg-gray-400' },
};
