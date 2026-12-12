import {
  AlertTriangle,
  ArrowUpRight,
  Camera,
  Check,
  Clock3,
  Compass,
  HelpCircle,
  Layers,
  LocateFixed,
  MapPin,
  Plus,
  Search,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'react-hot-toast';
import type { LatLngExpression } from 'leaflet';
import LiveMap from '../components/map/LiveMap';
import ReportCreationModal from '../components/reports/ReportCreationModal';
import ReportDetailDrawer from '../components/reports/ReportDetailDrawer';
import CentralMarketScenarioBar from '../components/ui/CentralMarketScenarioBar';
import RouteCorridorModal from '../components/ui/RouteCorridorModal';
import TrustCenterModal from '../components/ui/TrustCenterModal';
import { useLocation } from '../context/LocationContext';
import { useReports } from '../context/ReportsContext';
import { geocodingService } from '../services/geocodingService';
import {
  LIFECYCLE_CONFIG,
  SOURCE_CONFIG,
  type Category,
  type LifecycleStage,
  type Report,
  type ReportFilters,
  type Severity,
  type SourceType,
} from '../types';
import { getFreshness } from '../utils/freshness';

const categoryFilters: { value: Category | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'All activity' },
  { value: 'ACCIDENT', label: 'Accident' },
  { value: 'TRAFFIC', label: 'Traffic' },
  { value: 'ROAD_BLOCK', label: 'Road Block' },
  { value: 'FLOOD', label: 'Waterlogging' },
  { value: 'FIRE', label: 'Fire & Smoke' },
  { value: 'EMERGENCY', label: 'Emergency' },
  { value: 'MEDICAL', label: 'Medical' },
  { value: 'FESTIVAL', label: 'Festival' },
  { value: 'EVENT', label: 'Event' },
  { value: 'CROWD', label: 'Crowd' },
  { value: 'WEATHER', label: 'Weather' },
  { value: 'INFRASTRUCTURE', label: 'Infrastructure' },
  { value: 'SAFETY', label: 'Safety' },
];

export default function MapDashboard() {
  const { position, requestLocation, error: locationError } = useLocation();
  const {
    reports,
    selectedReport,
    selectReport,
    filters,
    setFilters,
    localSituation,
    incidentClusters,
    selectedCluster,
    selectCluster,
    isRealtimeConnected,
  } = useReports();

  const [query, setQuery] = useState('');
  const [center, setCenter] = useState<[number, number]>([28.6692, 77.4538]);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showRouteModal, setShowRouteModal] = useState(false);
  const [showTrustModal, setShowTrustModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [clusterMode, setClusterMode] = useState(false);

  // Search using GeocodingService with safe error message
  const handleSearch = async () => {
    if (!query.trim()) return;
    try {
      const results = await geocodingService.searchLocation(query);
      if (results.length > 0) {
        setCenter([results[0].lat, results[0].lng]);
        toast.success(`Centered on ${results[0].label}`);
      } else {
        toast('Location not found in local index. Try Station Road, Shipra Mall, Central Market, or City Park', {
          icon: '⌕',
        });
      }
    } catch {
      toast.error('Location search is temporarily unavailable.');
    }
  };

  const useMyLocation = () => {
    requestLocation();
    if (position) {
      setCenter([position.lat, position.lng]);
      toast.success('Map centered on your location');
    } else {
      toast('Location access was denied. You can still explore the map manually.', { icon: '📍' });
    }
  };

  // Text search filter
  const visibleReports = useMemo(() => {
    return reports.filter((report) =>
      `${report.title} ${report.description} ${report.category}`.toLowerCase().includes(query.toLowerCase()),
    );
  }, [reports, query]);

  const setFilter = (change: Partial<ReportFilters>) => setFilters({ ...filters, ...change });

  return (
    <div className="space-y-6 pb-16">
      {/* Top Notification if Realtime is disconnected */}
      {!isRealtimeConnected && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-800">
          <WifiOff size={16} className="text-amber-600" />
          <span>Live updates temporarily unavailable. Showing latest available information.</span>
        </div>
      )}

      {/* Header */}
      <header className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-[#d97745]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#d97745]" />
            Live Hyperlocal Situation Picture
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[#173b35] sm:text-4xl">What’s happening near you?</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">
            Street-level reports, community signals, and local events around Ghaziabad. Information is approximate and
            time-sensitive.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowTrustModal(true)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <Shield size={16} className="text-[#286052]" />
            <span className="hidden sm:inline">Trust Center</span>
          </button>

          <button
            onClick={() => setShowRouteModal(true)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <Compass size={16} className="text-[#d97745]" />
            <span>Route Alerts</span>
          </button>

          <button
            onClick={() => setShowReportModal(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#173b35] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#173b35]/15 transition hover:bg-[#286052]"
          >
            <Plus size={18} />
            Report situation
          </button>
        </div>
      </header>

      {/* Central Market Scenario Player Bar */}
      <CentralMarketScenarioBar />

      {/* Area Activity & Unified Local Situation Service Banner */}
      <section className="rounded-2xl border border-[#cfe1d5] bg-gradient-to-br from-[#f8fbf8] to-[#edf4f0] p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#cfe1d5]/60 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs font-bold uppercase tracking-[.16em] text-[#d97745]">LOCAL SITUATION</p>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  localSituation.overallActivity === 'Very High'
                    ? 'bg-red-100 text-red-800'
                    : localSituation.overallActivity === 'High'
                    ? 'bg-orange-100 text-orange-800'
                    : localSituation.overallActivity === 'Moderate'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                AREA ACTIVITY: {localSituation.overallActivity.toUpperCase()}
              </span>
            </div>
            <h2 className="mt-1 text-lg font-bold text-[#173b35]">{localSituation.headline}</h2>
          </div>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Clock3 size={14} />
            Updated just now
          </span>
        </div>

        {/* Highlights */}
        <div className="mt-3.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4 text-xs font-semibold text-slate-700">
          {localSituation.highlights.map((h, i) => (
            <div key={i} className="flex items-center gap-2 rounded-xl bg-white/80 p-2.5 border border-white shadow-2xs">
              <span>{h}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Stats summary row */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Active Emergencies" value={localSituation.emergencyCount} tone="red" emoji="🚨" />
        <Stat label="Traffic & Road Issues" value={localSituation.trafficCount} tone="amber" emoji="🚗" />
        <Stat label="Events & Gatherings" value={localSituation.eventCount} tone="violet" emoji="🎉" />
        <Stat label="Flooding & Infra" value={localSituation.roadCount} tone="blue" emoji="🌊" />
      </section>

      {/* Main 3-column Layout */}
      <div className="grid gap-5 xl:grid-cols-[260px_minmax(0,1fr)_360px]">
        {/* Left Column: Filters */}
        <aside
          className={`${
            showFilters ? 'fixed inset-x-0 bottom-0 z-40 rounded-t-3xl shadow-2xl' : 'hidden'
          } order-2 space-y-4 bg-white p-4 xl:static xl:order-1 xl:block xl:rounded-2xl xl:border xl:border-slate-200 xl:shadow-none`}
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold text-[#173b35]">Filter activity</h2>
            <button onClick={() => setShowFilters(false)} className="xl:hidden">
              <X size={18} />
            </button>
            <SlidersHorizontal size={16} className="hidden text-slate-400 xl:block" />
          </div>

          {/* Incident Cluster Toggle */}
          <div className="rounded-xl bg-[#f5f7f4] p-3 text-xs">
            <div className="flex items-center justify-between font-bold text-slate-700">
              <span className="flex items-center gap-1.5">
                <Layers size={14} className="text-[#286052]" />
                Incident Clusters
              </span>
              <button
                onClick={() => setClusterMode(!clusterMode)}
                className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                  clusterMode ? 'bg-[#173b35] text-white' : 'bg-white text-slate-600 border border-slate-200'
                }`}
              >
                {clusterMode ? 'ON' : 'OFF'}
              </button>
            </div>
            <p className="mt-1 text-[10px] text-slate-500">
              Groups related real-world reports (e.g. accident + traffic queue)
            </p>
          </div>

          {/* Categories */}
          <div className="grid max-h-[40vh] gap-1 overflow-y-auto xl:max-h-none">
            {categoryFilters.map((filter) => (
              <button
                key={filter.value}
                onClick={() => setFilter({ category: filter.value })}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold ${
                  filters.category === filter.value
                    ? 'bg-[#e6efe9] text-[#286052]'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>{filter.label}</span>
                <span className="text-xs text-slate-400">
                  {filter.value === 'ALL'
                    ? reports.length
                    : reports.filter((report) => report.category === filter.value).length}
                </span>
              </button>
            ))}
          </div>

          {/* Severity */}
          <div className="border-t border-slate-100 pt-3">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Severity</p>
            <div className="flex flex-wrap gap-1.5">
              {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const).map((sev) => (
                <button
                  key={sev}
                  onClick={() => setFilter({ severity: sev })}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                    filters.severity === sev
                      ? 'border-[#173b35] bg-[#173b35] text-white'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {sev === 'ALL' ? 'Any' : sev[0] + sev.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Lifecycle Filter */}
          <div className="border-t border-slate-100 pt-3">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Lifecycle Stage</p>
            <div className="flex flex-wrap gap-1.5">
              {(['ALL', 'NEW', 'DEVELOPING', 'COMMUNITY_CONFIRMED', 'RESOLVED'] as const).map((stage) => (
                <button
                  key={stage}
                  onClick={() => setFilter({ lifecycleStage: stage === 'ALL' ? undefined : stage })}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                    (filters.lifecycleStage ?? 'ALL') === stage
                      ? 'border-[#173b35] bg-[#173b35] text-white'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {stage === 'ALL' ? 'All Stages' : stage === 'COMMUNITY_CONFIRMED' ? 'Confirmed' : stage[0] + stage.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Freshness */}
          <div className="border-t border-slate-100 pt-3">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Freshness
              <select
                value={filters.time ?? ''}
                onChange={(event) =>
                  setFilter({ time: (event.target.value || undefined) as ReportFilters['time'] })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 p-2 text-xs font-medium text-slate-700"
              >
                <option value="">Any time</option>
                <option value="15min">Last 15 minutes</option>
                <option value="1h">Last hour</option>
                <option value="6h">Last 6 hours</option>
                <option value="today">Today</option>
              </select>
            </label>
          </div>

          {/* Radius */}
          <div className="border-t border-slate-100 pt-3">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Distance
              <select
                value={filters.radius ?? ''}
                onChange={(event) =>
                  setFilter({ radius: event.target.value ? Number(event.target.value) : undefined })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 p-2 text-xs font-medium text-slate-700"
              >
                <option value="">Any distance</option>
                <option value="0.5">500 m</option>
                <option value="1">1 km</option>
                <option value="3">3 km</option>
                <option value="5">5 km</option>
                <option value="10">10 km</option>
              </select>
            </label>
          </div>
        </aside>

        {/* Center: Search & Leaflet Map */}
        <section className="order-1 space-y-4 xl:order-2">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3.5 text-slate-400" size={17} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && handleSearch()}
                placeholder="Search a street, landmark, or situation (e.g. Station Road, Shipra Mall)"
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none ring-[#dbe9df] transition focus:ring-4"
              />
            </div>
            <button
              onClick={handleSearch}
              aria-label="Search map"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#173b35] text-white hover:bg-[#286052]"
            >
              <Search size={17} />
            </button>
            <button
              onClick={useMyLocation}
              aria-label="Use my location"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            >
              <LocateFixed size={17} />
            </button>
            <button
              onClick={() => setShowFilters(true)}
              aria-label="Open map filters"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 xl:hidden"
            >
              <SlidersHorizontal size={17} />
            </button>
          </div>

          {locationError && (
            <p className="text-xs font-medium text-amber-700">
              Location access was denied. You can still explore the map manually.
            </p>
          )}

          {/* Map Container */}
          <div className="relative min-h-[540px] overflow-hidden rounded-2xl border border-slate-200 bg-[#dbe6d8] shadow-sm">
            <LiveMap reports={visibleReports} center={center as LatLngExpression} onSelect={selectReport} />

            {/* Bottom Floating Status Bar */}
            <div className="pointer-events-none absolute bottom-4 left-4 z-[1000] flex items-center gap-2 rounded-xl border border-white/80 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-700 shadow-md">
              <span className="h-2 w-2 rounded-full bg-[#d97745]" />
              <span>{visibleReports.length} active situations</span>
              <span className="text-slate-300">|</span>
              <span className="text-[11px] text-slate-500">OpenStreetMap Live</span>
            </div>
          </div>
        </section>

        {/* Right Column: Live Feed & Detail Drawer */}
        <aside className="order-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#d97745]">Live Feed</p>
              <h2 className="mt-0.5 font-bold text-[#173b35]">
                {selectedReport ? 'Report Detail' : clusterMode ? 'Incident Clusters' : 'Nearby Signals'}
              </h2>
            </div>
            <button
              onClick={() => {
                selectReport(null);
                selectCluster(null);
                setFilters({ category: 'ALL', severity: 'ALL' });
              }}
              className="text-xs font-bold text-[#286052] hover:underline"
            >
              Reset view
            </button>
          </div>

          {/* If a report is selected, show ReportDetailDrawer */}
          {selectedReport ? (
            <ReportDetailDrawer report={selectedReport} onClose={() => selectReport(null)} />
          ) : clusterMode ? (
            /* Incident Clusters View */
            <div className="space-y-3">
              <div className="rounded-xl bg-[#f0f6f2] p-2.5 text-xs text-[#173b35]">
                <p className="font-bold">Grouped Situations ({incidentClusters.length})</p>
                <p className="text-[11px] text-slate-500">
                  Synthesized from correlated community reports in the same corridor.
                </p>
              </div>

              {incidentClusters.map((cluster) => (
                <div
                  key={cluster.id}
                  onClick={() => selectReport(cluster.reports[0])}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white p-3.5 transition hover:border-[#286052] hover:bg-[#f8fbf8]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-[#173b35]">{cluster.title}</p>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      {cluster.reports.length} reports
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{cluster.summary}</p>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Radius: ~{cluster.radiusMeters}m</span>
                    <span className="font-bold text-[#286052]">View incident cluster →</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Regular Feed View */
            <div className="space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
              {visibleReports.map((report) => {
                const fresh = getFreshness(report.category, report.updatedAt, report.createdAt);
                const sourceConf = SOURCE_CONFIG[report.sourceType ?? 'COMMUNITY'];
                const evidenceCount = report.evidence?.length ?? report.media?.length ?? 0;

                return (
                  <button
                    key={report.id}
                    onClick={() => selectReport(report)}
                    className="w-full rounded-2xl border border-slate-100 p-3.5 text-left transition hover:border-[#b4d5c2] hover:bg-[#f8fbf8] hover:shadow-xs"
                  >
                    <div className="flex items-start gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-lg">
                        {categoryIcon(report.category)}
                      </span>

                      <div className="min-w-0 flex-1">
                        {/* Source & Freshness badges */}
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                          <span className={`rounded px-1.5 py-0.5 ${sourceConf.bgColor} ${sourceConf.color}`}>
                            {sourceConf.badge}
                          </span>
                          <span className={`rounded px-1.5 py-0.5 ${fresh.badgeBg}`}>{fresh.badgeLabel}</span>
                          {evidenceCount > 0 && (
                            <span className="flex items-center gap-0.5 text-slate-500">
                              <Camera size={11} /> {evidenceCount}
                            </span>
                          )}
                        </div>

                        <p className="mt-1.5 truncate text-sm font-bold text-slate-800">{report.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">{report.description}</p>

                        <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-slate-500">
                          <span>
                            {report.distance ? `${report.distance.toFixed(1)} km away` : 'Nearby'} · {fresh.updatedAgo}
                          </span>
                          <span className="flex items-center gap-1 text-[#286052] font-bold">
                            <Users size={12} />
                            {report.confirmCount ?? 0} confirmed
                            <ArrowUpRight size={12} />
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}

              <button
                onClick={() => setShowReportModal(true)}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                <Plus size={15} />
                Report another local situation
              </button>
            </div>
          )}
        </aside>
      </div>

      {/* Modals */}
      <ReportCreationModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        onSelectExistingReport={(id) => {
          const match = reports.find((r) => r.id === id);
          if (match) selectReport(match);
        }}
      />

      <RouteCorridorModal
        isOpen={showRouteModal}
        onClose={() => setShowRouteModal(false)}
        onSelectReport={(id) => {
          const match = reports.find((r) => r.id === id);
          if (match) selectReport(match);
        }}
      />

      <TrustCenterModal isOpen={showTrustModal} onClose={() => setShowTrustModal(false)} />
    </div>
  );
}

function categoryIcon(category: string) {
  return (
    ({
      EMERGENCY: '🚨',
      ACCIDENT: '💥',
      TRAFFIC: '🚗',
      ROAD_BLOCK: '🛣️',
      FLOOD: '🌊',
      FIRE: '🔥',
      MEDICAL: '🏥',
      FESTIVAL: '🎉',
      EVENT: '📅',
      CROWD: '👥',
      WEATHER: '🌦️',
      INFRASTRUCTURE: '🏗️',
      SAFETY: '⚠️',
    } as Record<string, string>)[category] ?? '📍'
  );
}

function Stat({ label, value, tone, emoji }: { label: string; value: number; tone: string; emoji: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
      <div className="flex items-center justify-between">
        <span className="text-xl">{emoji}</span>
        <div className={`h-2 w-7 rounded-full bg-${tone}-500`} />
      </div>
      <p className="mt-2 text-2xl font-bold text-[#173b35]">{value}</p>
      <p className="mt-0.5 text-xs font-semibold text-slate-500">{label}</p>
    </div>
  );
}
