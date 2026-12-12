import { AlertTriangle, ArrowRight, Car, Compass, MapPin, Navigation, ShieldAlert, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useReports } from '../../context/ReportsContext';
import { LOCAL_LANDMARKS } from '../../services/geocodingService';
import { analyzeRouteCorridor } from '../../utils/routeAlerts';

interface RouteCorridorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectReport: (reportId: string) => void;
}

const ROUTE_PRESETS = [
  { fromKey: 'station road', toKey: 'shipra mall', label: 'Station Road → Shipra Mall' },
  { fromKey: 'central market', toKey: 'industrial area', label: 'Central Market → Industrial Area' },
  { fromKey: 'city park', toKey: 'station road', label: 'City Park → Station Road' },
  { fromKey: 'nh-24', toKey: 'central market', label: 'NH-24 Expressway → Central Market' },
];

export default function RouteCorridorModal({ isOpen, onClose, onSelectReport }: RouteCorridorModalProps) {
  const { reports } = useReports();
  const [fromKey, setFromKey] = useState('station road');
  const [toKey, setToKey] = useState('shipra mall');

  const fromLandmark = LOCAL_LANDMARKS[fromKey] ?? LOCAL_LANDMARKS['station road'];
  const toLandmark = LOCAL_LANDMARKS[toKey] ?? LOCAL_LANDMARKS['shipra mall'];

  const corridorAnalysis = useMemo(() => {
    return analyzeRouteCorridor(
      fromLandmark.label,
      [fromLandmark.lat, fromLandmark.lng],
      toLandmark.label,
      [toLandmark.lat, toLandmark.lng],
      reports,
    );
  }, [fromLandmark, toLandmark, reports]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#d97745]">
              <Compass size={14} />
              Route Intelligence
            </div>
            <h2 className="mt-1 text-2xl font-bold text-[#173b35]">Route Corridor Alerts</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close route alert dialog"
            className="grid h-9 w-9 place-items-center rounded-xl text-slate-400 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Route Selectors */}
        <div className="mt-4 rounded-2xl bg-slate-50 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Select Corridor (FROM → TO)</p>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-500">From:</label>
              <select
                value={fromKey}
                onChange={(e) => setFromKey(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-semibold text-slate-700 outline-none focus:border-[#286052]"
              >
                {Object.entries(LOCAL_LANDMARKS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500">To:</label>
              <select
                value={toKey}
                onChange={(e) => setToKey(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-semibold text-slate-700 outline-none focus:border-[#286052]"
              >
                {Object.entries(LOCAL_LANDMARKS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Presets */}
          <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
            {ROUTE_PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => {
                  setFromKey(p.fromKey);
                  setToKey(p.toKey);
                }}
                className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                  fromKey === p.fromKey && toKey === p.toKey
                    ? 'bg-[#173b35] text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Safety Disclaimer */}
        <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
          <ShieldAlert size={16} className="shrink-0 text-amber-700" />
          <span>{corridorAnalysis.summary.disclaimer}</span>
        </div>

        {/* Analysis Results */}
        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
              Active Alerts along this route ({corridorAnalysis.alerts.length})
            </h3>
            <span className="text-xs font-semibold text-slate-400">Within 900m corridor</span>
          </div>

          {/* Summary tally */}
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            {corridorAnalysis.summary.accidentCount > 0 && (
              <span className="flex items-center gap-1 rounded-lg bg-orange-50 px-2.5 py-1 text-orange-700 border border-orange-200">
                ⚠️ {corridorAnalysis.summary.accidentCount} accident
              </span>
            )}
            {corridorAnalysis.summary.trafficCount > 0 && (
              <span className="flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-amber-700 border border-amber-200">
                🚗 {corridorAnalysis.summary.trafficCount} traffic reports
              </span>
            )}
            {corridorAnalysis.summary.floodCount > 0 && (
              <span className="flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-blue-700 border border-blue-200">
                🌊 {corridorAnalysis.summary.floodCount} waterlogging report
              </span>
            )}
            {corridorAnalysis.summary.roadBlockCount > 0 && (
              <span className="flex items-center gap-1 rounded-lg bg-yellow-50 px-2.5 py-1 text-yellow-700 border border-yellow-200">
                🛣️ {corridorAnalysis.summary.roadBlockCount} road block
              </span>
            )}
            {corridorAnalysis.alerts.length === 0 && (
              <span className="rounded-lg bg-emerald-50 px-3 py-1 text-emerald-700">
                ✓ No major disruptions reported along this corridor right now.
              </span>
            )}
          </div>

          {/* Alert cards */}
          <div className="space-y-2">
            {corridorAnalysis.alerts.map(({ report, distanceFromRouteKm, timeMinutesAgo, confidenceScore, corridorLocation }) => (
              <div
                key={report.id}
                onClick={() => {
                  onSelectReport(report.id);
                  onClose();
                }}
                className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-3.5 transition hover:border-[#286052] hover:bg-[#f8fbf8]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-slate-800 text-sm">{report.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">{report.description}</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                    {report.severity}
                  </span>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span className="flex items-center gap-1 text-[#d97745] font-semibold">
                    <MapPin size={12} />
                    {corridorLocation} ({distanceFromRouteKm} km)
                  </span>
                  <span>Reported {timeMinutesAgo}m ago</span>
                  <span className="font-bold text-[#286052]">Confidence {confidenceScore}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
