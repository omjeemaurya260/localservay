import {
  Bell,
  Camera,
  Check,
  CheckCircle2,
  Clock3,
  ExternalLink,
  MapPin,
  Shield,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { useReports } from '../context/ReportsContext';
import { LIFECYCLE_CONFIG, SOURCE_CONFIG } from '../types';
import { getFreshness } from '../utils/freshness';

export default function AlertsPage() {
  const { reports, officialAlerts, confirm } = useReports();
  const [read, setRead] = useState<string[]>([]);

  const toggleRead = (id: string) => {
    setRead((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-16">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#d97745]">Verified & Community Feeds</p>
        <h1 className="mt-2 text-3xl font-bold text-[#173b35]">Local Alerts</h1>
        <p className="mt-2 text-sm text-slate-500">
          Official advisories from public authorities and verified community alerts around your saved area.
        </p>
      </div>

      {/* Safety Notice */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs font-semibold text-amber-900 leading-relaxed">
        <ShieldAlert size={16} className="mr-2 inline text-amber-700" />
        LocalVision helps people understand local situations. It does not replace emergency services, official
        authorities, navigation systems, or professional advice.
      </div>

      {/* SECTION 1: OFFICIAL ALERTS FROM VERIFIED SOURCES */}
      <section className="space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-md bg-blue-100 text-blue-700">
              <Shield size={14} />
            </span>
            <h2 className="text-sm font-bold uppercase tracking-wider text-blue-900">
              Official Advisories from Verified Public Authorities
            </h2>
          </div>
          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700 border border-blue-200">
            {officialAlerts.length} Active
          </span>
        </div>

        <div className="space-y-3">
          {officialAlerts.map((alert) => (
            <article
              key={alert.id}
              className="rounded-3xl border-2 border-blue-200 bg-gradient-to-br from-blue-50/50 via-white to-white p-5 shadow-sm transition"
            >
              <div className="flex items-start gap-3.5">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-blue-600 text-white font-bold text-lg shadow-sm">
                  ✓
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2 py-0.5 text-[11px] font-bold text-white shadow-2xs">
                        ✓ VERIFIED OFFICIAL SOURCE
                      </span>
                      <span className="text-xs font-bold text-blue-900">{alert.sourceName}</span>
                      <span className="text-[11px] text-slate-400">({alert.organization})</span>
                    </div>

                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
                      Issued {new Date(alert.issuedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <h3 className="mt-2 text-base font-bold text-slate-900">{alert.title}</h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">{alert.description}</p>

                  {alert.actionAdvice && (
                    <div className="mt-3 rounded-xl bg-blue-50/80 p-2.5 text-xs font-semibold text-blue-800 border border-blue-100">
                      📢 Advisory Action: {alert.actionAdvice}
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-1 text-blue-700 font-semibold">
                      <MapPin size={12} />
                      Radius: ~{alert.radiusKm} km monitored zone
                    </span>
                    <span>Verified public transmission</span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SECTION 2: COMMUNITY REPORTS */}
      <section className="space-y-3 pt-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-md bg-emerald-100 text-emerald-700">
              👥
            </span>
            <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-900">
              Community Eyewitness Signals
            </h2>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
            {reports.length} Signals
          </span>
        </div>

        <div className="space-y-3">
          {reports.map((report) => {
            const isRead = read.includes(report.id);
            const freshness = getFreshness(report.category, report.updatedAt, report.createdAt);
            const evidenceCount = report.evidence?.length ?? report.media?.length ?? 0;
            const lifecycle = LIFECYCLE_CONFIG[report.lifecycleStage ?? 'DEVELOPING'];

            return (
              <article
                key={report.id}
                className={`rounded-3xl border bg-white p-5 transition shadow-2xs ${
                  isRead ? 'border-slate-200 opacity-75' : 'border-[#b4d5c2] shadow-sm'
                }`}
              >
                <div className="flex gap-4">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#e6efe9] text-2xl">
                    {report.category === 'FIRE'
                      ? '🔥'
                      : report.category === 'FLOOD'
                      ? '🌊'
                      : report.category === 'ACCIDENT'
                      ? '💥'
                      : '🚨'}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200">
                          👥 Community Report
                        </span>
                        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${lifecycle.color} ${lifecycle.bgColor}`}>
                          {lifecycle.label}
                        </span>
                        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${freshness.badgeBg}`}>
                          {freshness.badgeLabel}
                        </span>
                      </div>

                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <Clock3 size={13} />
                        {report.distance ? `${report.distance.toFixed(1)} km away` : 'Nearby'} · {freshness.updatedAgo}
                      </span>
                    </div>

                    <h3 className="mt-2 font-bold text-base text-[#173b35]">{report.title}</h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">{report.description}</p>

                    {/* Metadata & Confidence */}
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500">
                      <span className="font-bold text-[#286052]">
                        Community Confidence: {Math.round(report.confidenceScore)}%
                      </span>
                      <span>{report.confirmCount ?? 0} confirmed</span>
                      <span>{report.disputeCount ?? 0} disputed</span>
                      {evidenceCount > 0 && (
                        <span className="flex items-center gap-1 text-indigo-700 font-bold">
                          <Camera size={13} /> {evidenceCount} evidence photo{evidenceCount > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        onClick={() => confirm(report.id)}
                        className="flex items-center gap-1.5 rounded-xl bg-[#173b35] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#286052]"
                      >
                        <Check size={14} />
                        Confirm sighting
                      </button>

                      <button
                        onClick={() => toggleRead(report.id)}
                        className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                      >
                        <Bell size={14} />
                        {isRead ? 'Mark unread' : 'Mark read'}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
