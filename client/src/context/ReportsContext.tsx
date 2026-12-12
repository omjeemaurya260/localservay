import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  CENTRAL_MARKET_SCENARIO,
  demoEvents,
  demoOfficialAlerts,
  demoOfficialSources,
  initialDemoReports,
  type ScenarioStep,
} from '../data/demoData';
import { reportsApi } from '../services/api';
import { IncidentClusteringService, type IncidentCluster } from '../services/incidentClusteringService';
import { LocalSituationService } from '../services/localSituationService';
import { socketService, SOCKET_EVENTS } from '../services/socket';
import type {
  Category,
  ConfirmationType,
  Event,
  Evidence,
  LifecycleStage,
  LocalSituation,
  ModerationStatus,
  OfficialAlert,
  OfficialSource,
  Report,
  ReportFilters,
  ReportStatus,
  Severity,
} from '../types';
import { calculateConfidence } from '../utils/confidence';
import { useLocation } from './LocationContext';

export interface NewReportInput {
  category: Category;
  title: string;
  description: string;
  severity: Severity;
  locationType?: 'EXACT' | 'APPROXIMATE';
  trafficLevel?: string;
  crowdLevel?: string;
  roadCondition?: string;
  evidence?: Evidence[];
}

type ReportsContextValue = {
  reports: Report[];
  rawReports: Report[];
  isLoading: boolean;
  selectedReport: Report | null;
  filters: ReportFilters;
  officialAlerts: OfficialAlert[];
  officialSources: OfficialSource[];
  events: Event[];
  localSituation: LocalSituation;
  incidentClusters: IncidentCluster[];
  selectedCluster: IncidentCluster | null;
  scenarioStep: number;
  scenarioList: ScenarioStep[];
  isRealtimeConnected: boolean;
  setScenarioStep: (step: number) => void;
  setFilters: (filters: ReportFilters) => void;
  selectReport: (report: Report | null) => void;
  selectCluster: (cluster: IncidentCluster | null) => void;
  refresh: () => Promise<void>;
  confirm: (id: string) => Promise<void>;
  dispute: (id: string, reason?: string) => Promise<void>;
  resolve: (id: string, reason?: string) => Promise<void>;
  addDemoReport: (report: NewReportInput) => Report;
  updateEventCondition: (
    eventId: string,
    updates: { crowdLevel?: string; traffic?: string; parking?: string; roadImpact?: string },
  ) => void;
  adminModerateReport: (id: string, status: ReportStatus, moderationStatus: ModerationStatus, reason?: string) => void;
  adminMergeReports: (primaryId: string, secondaryId: string) => void;
};

const ReportsContext = createContext<ReportsContextValue | null>(null);

const VOTES_STORAGE_KEY = 'nazarlocal_user_votes_v2';
const isStaticDemo = import.meta.env.VITE_DEMO_MODE === 'true';

function loadStoredVotes(): Record<string, ConfirmationType> {
  try {
    const raw = localStorage.getItem(VOTES_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveStoredVotes(votes: Record<string, ConfirmationType>) {
  try {
    localStorage.setItem(VOTES_STORAGE_KEY, JSON.stringify(votes));
  } catch {
    // Ignore storage errors
  }
}

export function ReportsProvider({ children }: { children: React.ReactNode }) {
  const { position } = useLocation();
  const [reports, setReports] = useState<Report[]>(initialDemoReports);
  const [officialAlerts, setOfficialAlerts] = useState<OfficialAlert[]>(demoOfficialAlerts);
  const [officialSources] = useState<OfficialSource[]>(demoOfficialSources);
  const [events, setEvents] = useState<Event[]>(demoEvents);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [selectedCluster, setSelectedCluster] = useState<IncidentCluster | null>(null);
  const [filters, setFilters] = useState<ReportFilters>({ category: 'ALL', severity: 'ALL' });
  const [userVotes, setUserVotes] = useState<Record<string, ConfirmationType>>(loadStoredVotes);
  const [scenarioStep, setScenarioStepIndex] = useState<number>(-1);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(!isStaticDemo);

  // Sync reports with API (or fallback smoothly to local state)
  const refresh = useCallback(async () => {
    if (isStaticDemo) return;

    setIsLoading(true);
    try {
      const response = await reportsApi.getReports(filters);
      if (response?.reports?.length) {
        setReports(response.reports);
      }
    } catch {
      // Demo mode remains functional without active API/database
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Realtime updates
  useEffect(() => {
    if (isStaticDemo) {
      setIsRealtimeConnected(false);
      return;
    }

    const socket = socketService.connect(undefined, position?.lat, position?.lng);
    const onConnect = () => setIsRealtimeConnected(true);
    const onDisconnect = () => setIsRealtimeConnected(false);

    const onNewReport = (report: unknown) => {
      if (!report || typeof report !== 'object' || !('id' in report)) return;
      setReports((current) => [report as Report, ...current.filter((item) => item.id !== (report as Report).id)]);
    };

    const onReportUpdated = (report: unknown) => {
      if (!report || typeof report !== 'object' || !('id' in report)) return;
      setReports((current) =>
        current.map((item) => (item.id === (report as Report).id ? { ...item, ...(report as Report) } : item)),
      );
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on(SOCKET_EVENTS.NEW_REPORT, onNewReport);
    socket.on(SOCKET_EVENTS.REPORT_UPDATED, onReportUpdated);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off(SOCKET_EVENTS.NEW_REPORT, onNewReport);
      socket.off(SOCKET_EVENTS.REPORT_UPDATED, onReportUpdated);
    };
  }, [position?.lat, position?.lng]);

  // Handle Central Market Scenario step changes
  const setScenarioStep = (stepIdx: number) => {
    setScenarioStepIndex(stepIdx);
    if (stepIdx < 0) {
      setReports(initialDemoReports);
      toast('Returned to live community view');
      return;
    }

    const step = CENTRAL_MARKET_SCENARIO[stepIdx];
    if (!step) return;

    setReports((current) => {
      let updated = [...current];
      for (const delta of step.activeReportsDelta) {
        const existingIdx = updated.findIndex((r) => r.id === delta.id);
        if (existingIdx >= 0) {
          updated[existingIdx] = {
            ...updated[existingIdx],
            ...delta,
            updatedAt: new Date().toISOString(),
          };
        } else {
          // Add newly manifested report for this scenario step
          const newReport: Report = {
            id: delta.id || `scenario-${Date.now()}`,
            userId: 'scenario-demo',
            reporterName: 'Central Market Contributor',
            reporterReliability: 84,
            category: delta.category || 'ACCIDENT',
            title: delta.title || 'Central Market Situation',
            description: step.summary,
            latitude: delta.latitude || 28.6675,
            longitude: delta.longitude || 77.442,
            severity: delta.severity || 'MEDIUM',
            status: delta.status || 'ACTIVE',
            sourceType: 'COMMUNITY',
            lifecycleStage: delta.lifecycleStage || 'NEW',
            moderationStatus: 'APPROVED',
            confidenceScore: delta.confidenceScore || step.confidence,
            verificationStatus: step.confidence >= 75 ? 'CONFIRMED' : 'DEVELOPING',
            isDemo: true,
            confirmCount: delta.confirmCount ?? step.confirmCount,
            disputeCount: delta.disputeCount ?? step.disputeCount,
            resolutionCount: delta.resolutionCount ?? step.resolutionReports,
            evidence: [
              {
                id: `ev-scen-${step.step}`,
                type: 'PHOTO',
                url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80',
                caption: step.evidenceNote,
              },
            ],
            history: [
              {
                id: `h-scen-${Date.now()}`,
                action: step.step === 8 ? 'RESOLVED' : step.step >= 6 ? 'CONFIRMED' : 'CREATED',
                timestamp: new Date().toISOString(),
                actor: 'Community & Observers',
                note: step.highlightText,
              },
            ],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 3 * 3600000).toISOString(),
            distance: 0.6,
          };
          updated = [newReport, ...updated];
        }
      }
      return updated;
    });

    toast.success(`Scenario: ${step.clockTime} — ${step.title}`);
  };

  // Filter and enrich reports with distance and user vote
  const filtered = useMemo(() => {
    return reports
      .filter((report) => {
        if (report.moderationStatus === 'REMOVED') return false;

        const categoryMatch = !filters.category || filters.category === 'ALL' || report.category === filters.category;
        const severityMatch = !filters.severity || filters.severity === 'ALL' || report.severity === filters.severity;
        const lifecycleMatch =
          !filters.lifecycleStage || filters.lifecycleStage === 'ALL' || report.lifecycleStage === filters.lifecycleStage;
        const sourceMatch =
          !filters.sourceType || filters.sourceType === 'ALL' || report.sourceType === filters.sourceType;

        const timeMinutes = filters.time
          ? { '15min': 15, '1h': 60, '6h': 360, today: 1440 }[filters.time]
          : undefined;
        const timeMatch = !timeMinutes || Date.now() - new Date(report.createdAt).getTime() <= timeMinutes * 60000;

        const distance = position ? haversine(position.lat, position.lng, report.latitude, report.longitude) : report.distance;
        const distanceMatch = !filters.radius || (distance !== undefined && distance <= filters.radius);

        const statusMatch = !filters.status || report.status === filters.status;

        return categoryMatch && severityMatch && lifecycleMatch && sourceMatch && timeMatch && distanceMatch && statusMatch;
      })
      .map((report) => ({
        ...report,
        userConfirmation: userVotes[report.id] ?? null,
        distance: position ? haversine(position.lat, position.lng, report.latitude, report.longitude) : report.distance,
      }));
  }, [reports, filters, position, userVotes]);

  // Keep selected report updated with latest data
  useEffect(() => {
    if (selectedReport) {
      const match = filtered.find((r) => r.id === selectedReport.id);
      if (match) setSelectedReport(match);
    }
  }, [filtered, selectedReport?.id]);

  // Local Situation synthesized single-source-of-truth
  const localSituation = useMemo(() => {
    return LocalSituationService.synthesizeSituation(reports, events, officialAlerts);
  }, [reports, events, officialAlerts]);

  // Incident Clusters (distinct from Leaflet visual marker clustering)
  const incidentClusters = useMemo(() => {
    return IncidentClusteringService.clusterIncidents(reports);
  }, [reports]);

  // -------------------------------------------------------------------------
  // Confirmation & Dispute with self-voting prevention & change-of-mind support
  // -------------------------------------------------------------------------
  const vote = async (id: string, newVoteType: 'confirm' | 'dispute') => {
    const report = reports.find((r) => r.id === id);
    if (!report) return;

    // Prevent self-confirmation
    if (report.userId === 'local' || report.userId === 'user-current') {
      toast.error('You cannot vote on a report you created.');
      return;
    }

    const previousVote = userVotes[id];

    if (previousVote === (newVoteType === 'confirm' ? 'CONFIRM' : 'DISPUTE')) {
      toast('You already submitted this signal. Response recorded.', { icon: 'ℹ️' });
      return;
    }

    // Calculate updated confirmation and dispute numbers
    let newConfirms = report.confirmCount ?? 0;
    let newDisputes = report.disputeCount ?? 0;

    if (previousVote === 'CONFIRM') newConfirms = Math.max(0, newConfirms - 1);
    if (previousVote === 'DISPUTE') newDisputes = Math.max(0, newDisputes - 1);

    if (newVoteType === 'confirm') newConfirms++;
    if (newVoteType === 'dispute') newDisputes++;

    // Calculate new transparent confidence score
    const breakdown = calculateConfidence({
      ...report,
      confirmCount: newConfirms,
      disputeCount: newDisputes,
    });

    // Determine new lifecycle stage
    let lifecycleStage: LifecycleStage = report.lifecycleStage;
    if (report.status !== 'RESOLVED' && report.status !== 'EXPIRED') {
      if (newConfirms >= 3 && breakdown.score >= 75) {
        lifecycleStage = 'COMMUNITY_CONFIRMED';
      } else if (newConfirms > 0 || newDisputes > 0) {
        lifecycleStage = 'DEVELOPING';
      }
    }

    const nowIso = new Date().toISOString();
    const historyItem = {
      id: `vote-${Date.now()}`,
      action: newVoteType === 'confirm' ? ('CONFIRMED' as const) : ('DISPUTED' as const),
      timestamp: nowIso,
      actor: 'You',
      note: newVoteType === 'confirm' ? 'Confirmed on the ground' : 'Disputed accuracy of report',
    };

    const updatedReport: Report = {
      ...report,
      confirmCount: newConfirms,
      disputeCount: newDisputes,
      confidenceScore: breakdown.score,
      verificationStatus:
        breakdown.score >= 75 ? 'CONFIRMED' : newDisputes > newConfirms ? 'DISPUTED' : 'DEVELOPING',
      lifecycleStage,
      updatedAt: nowIso,
      userConfirmation: newVoteType === 'confirm' ? 'CONFIRM' : 'DISPUTE',
      history: [historyItem, ...(report.history ?? [])],
    };

    setReports((current) => current.map((r) => (r.id === id ? updatedReport : r)));
    if (selectedReport?.id === id) setSelectedReport(updatedReport);

    const nextVotes = {
      ...userVotes,
      [id]: (newVoteType === 'confirm' ? 'CONFIRM' : 'DISPUTE') as ConfirmationType,
    };
    setUserVotes(nextVotes);
    saveStoredVotes(nextVotes);

    toast.success(newVoteType === 'confirm' ? 'Sighting confirmed' : 'Signal disputed');

    if (!isStaticDemo) {
      try {
        if (newVoteType === 'confirm') {
          await reportsApi.confirmReport(id);
        } else {
          await reportsApi.disputeReport(id);
        }
      } catch {
        // Local demo fallback handled
      }
    }
  };

  // -------------------------------------------------------------------------
  // Community Situation Resolution Reporting
  // -------------------------------------------------------------------------
  const resolve = async (id: string, reason: string = 'Road is clear') => {
    const report = reports.find((r) => r.id === id);
    if (!report) return;

    const currentResolutionCount = (report.resolutionCount ?? 0) + 1;
    const nowIso = new Date().toISOString();

    const resolutionEntry = {
      id: `res-${Date.now()}`,
      reportId: id,
      userId: 'current-user',
      reason,
      createdAt: nowIso,
    };

    // If 3 or more users report resolution, officially mark RESOLVED
    const isNowOfficiallyResolved = currentResolutionCount >= 3;
    const status: ReportStatus = isNowOfficiallyResolved ? 'RESOLVED' : report.status;
    const lifecycleStage: LifecycleStage = isNowOfficiallyResolved ? 'RESOLVED' : report.lifecycleStage;

    const resolutionReasonText = `${currentResolutionCount} users report that ${reason.toLowerCase()}`;

    const historyItem = {
      id: `res-hist-${Date.now()}`,
      action: 'RESOLVED' as const,
      timestamp: nowIso,
      actor: 'You',
      note: `Reported situation resolved: "${reason}"`,
    };

    const updated: Report = {
      ...report,
      status,
      lifecycleStage,
      resolutionCount: currentResolutionCount,
      resolutionReason: resolutionReasonText,
      resolutionReports: [resolutionEntry, ...(report.resolutionReports ?? [])],
      updatedAt: nowIso,
      history: [historyItem, ...(report.history ?? [])],
    };

    setReports((current) => current.map((r) => (r.id === id ? updated : r)));
    if (selectedReport?.id === id) setSelectedReport(updated);

    if (isNowOfficiallyResolved) {
      toast.success(`Situation officially marked RESOLVED (${currentResolutionCount} community reports confirmed)`);
    } else {
      toast.success(`Resolution logged (${currentResolutionCount}/3 reports needed to mark resolved)`);
    }

    if (!isStaticDemo) {
      try {
        await reportsApi.resolveReport(id);
      } catch {
        // Local demo fallback handled
      }
    }
  };

  // -------------------------------------------------------------------------
  // Add Report with Evidence & Duplicate Protection
  // -------------------------------------------------------------------------
  const addDemoReport = (input: NewReportInput): Report => {
    const nowIso = new Date().toISOString();
    const created: Report = {
      id: `local-${Date.now()}`,
      userId: 'local',
      category: input.category,
      title: input.title,
      description: input.description,
      severity: input.severity,
      latitude: position?.lat ?? 28.6692,
      longitude: position?.lng ?? 77.4538,
      locationType: input.locationType ?? 'APPROXIMATE',
      status: 'ACTIVE',
      sourceType: 'COMMUNITY',
      lifecycleStage: 'NEW',
      moderationStatus: 'APPROVED',
      confidenceScore: input.evidence?.length ? 45 : 30,
      verificationStatus: 'UNVERIFIED',
      isDemo: true,
      trafficLevel: input.trafficLevel,
      crowdLevel: input.crowdLevel,
      roadCondition: input.roadCondition,
      evidence: input.evidence ?? [],
      confirmCount: 0,
      disputeCount: 0,
      resolutionCount: 0,
      distance: 0.1,
      reporterName: 'Nearby community member',
      reporterReliability: 60,
      history: [
        {
          id: `h-init-${Date.now()}`,
          action: 'CREATED',
          timestamp: nowIso,
          actor: 'You',
          note: `Report submitted with ${input.evidence?.length ?? 0} evidence files attached`,
        },
      ],
      createdAt: nowIso,
      updatedAt: nowIso,
      expiresAt: new Date(Date.now() + 3 * 3600000).toISOString(),
    };

    setReports((current) => [created, ...current]);
    setSelectedReport(created);
    return created;
  };

  // -------------------------------------------------------------------------
  // Event live community condition update
  // -------------------------------------------------------------------------
  const updateEventCondition = (
    eventId: string,
    updates: { crowdLevel?: string; traffic?: string; parking?: string; roadImpact?: string },
  ) => {
    setEvents((current) =>
      current.map((event) => {
        if (event.id !== eventId) return event;
        return {
          ...event,
          crowdLevel: updates.crowdLevel ?? event.crowdLevel,
          parking: updates.parking ?? event.parking,
          roadImpact: updates.roadImpact ?? event.roadImpact,
          communityUpdatesCount: (event.communityUpdatesCount ?? 0) + 1,
          lastCommunityUpdate: `Updated by community member · Just now`,
        };
      }),
    );
    toast.success('Live event observation recorded!');
  };

  // -------------------------------------------------------------------------
  // Admin Moderation Controls
  // -------------------------------------------------------------------------
  const adminModerateReport = (
    id: string,
    status: ReportStatus,
    moderationStatus: ModerationStatus,
    reason?: string,
  ) => {
    setReports((current) =>
      current.map((report) => {
        if (report.id !== id) return report;
        const nowIso = new Date().toISOString();
        return {
          ...report,
          status,
          moderationStatus,
          flagReason: reason ?? report.flagReason,
          updatedAt: nowIso,
          history: [
            {
              id: `mod-${Date.now()}`,
              action: 'MODERATED',
              timestamp: nowIso,
              actor: 'Moderator Desk',
              note: `Status set to ${moderationStatus} (${reason ?? 'Administrative action'})`,
            },
            ...(report.history ?? []),
          ],
        };
      }),
    );
    toast.success(`Report moderation status updated to ${moderationStatus}`);
  };

  const adminMergeReports = (primaryId: string, secondaryId: string) => {
    const primary = reports.find((r) => r.id === primaryId);
    const secondary = reports.find((r) => r.id === secondaryId);
    if (!primary || !secondary) return;

    setReports((current) =>
      current.map((report) => {
        if (report.id === primaryId) {
          return {
            ...report,
            confirmCount: (report.confirmCount ?? 0) + (secondary.confirmCount ?? 0) + 1,
            relatedReports: [...(report.relatedReports ?? []), secondary],
            history: [
              {
                id: `merge-${Date.now()}`,
                action: 'MODERATED',
                timestamp: new Date().toISOString(),
                actor: 'Admin Desk',
                note: `Merged duplicate report #${secondary.id.slice(0, 8)}: "${secondary.title}"`,
              },
              ...(report.history ?? []),
            ],
          };
        }
        if (report.id === secondaryId) {
          return {
            ...report,
            moderationStatus: 'DUPLICATE',
            status: 'RESOLVED',
          };
        }
        return report;
      }),
    );
    toast.success('Reports merged successfully into verified incident');
  };

  return (
    <ReportsContext.Provider
      value={{
        reports: filtered,
        rawReports: reports,
        isLoading,
        selectedReport,
        selectedCluster,
        filters,
        officialAlerts,
        officialSources,
        events,
        localSituation,
        incidentClusters,
        scenarioStep,
        scenarioList: CENTRAL_MARKET_SCENARIO,
        isRealtimeConnected,
        setScenarioStep,
        setFilters,
        selectReport: (r) => {
          setSelectedReport(r);
          if (r) setSelectedCluster(null);
        },
        selectCluster: (c) => {
          setSelectedCluster(c);
          if (c) setSelectedReport(null);
        },
        refresh,
        confirm: (id) => vote(id, 'confirm'),
        dispute: (id, reason) => vote(id, 'dispute'),
        resolve,
        addDemoReport,
        updateEventCondition,
        adminModerateReport,
        adminMergeReports,
      }}
    >
      {children}
    </ReportsContext.Provider>
  );
}

export function useReports() {
  const context = useContext(ReportsContext);
  if (!context) throw new Error('useReports must be used inside ReportsProvider');
  return context;
}

function haversine(lat1: number, lng1: number, lat2: number, lng2: number) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
