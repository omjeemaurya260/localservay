import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  FileText,
  Filter,
  Flag,
  GitMerge,
  History,
  Shield,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useReports } from '../context/ReportsContext';
import type { ModerationStatus, Report, ReportStatus } from '../types';

export default function AdminPage() {
  const { rawReports, adminModerateReport, adminMergeReports } = useReports();
  const [activeTab, setActiveTab] = useState<'ALL' | ModerationStatus>('ALL');
  const [inspectingReport, setInspectingReport] = useState<Report | null>(null);
  const [mergeTargetId, setMergeTargetId] = useState<string>('');

  const stats = [
    { label: 'Active Reports', value: rawReports.filter((r) => r.status === 'ACTIVE').length, icon: Activity },
    {
      label: 'Critical Priority',
      value: rawReports.filter((r) => r.severity === 'CRITICAL' && r.status === 'ACTIVE').length,
      icon: AlertTriangle,
    },
    {
      label: 'Needs Moderation',
      value: rawReports.filter((r) => r.moderationStatus === 'PENDING' || r.disputeCount > 0).length,
      icon: Flag,
    },
    {
      label: 'Verified Official Alerts',
      value: rawReports.filter((r) => r.sourceType === 'OFFICIAL').length + 2,
      icon: Shield,
    },
  ];

  const filteredReports = rawReports.filter((r) => {
    if (activeTab === 'ALL') return true;
    return r.moderationStatus === activeTab;
  });

  const handleApprove = (id: string) => {
    adminModerateReport(id, 'ACTIVE', 'APPROVED', 'Moderator verified signal');
  };

  const handleFlagMisinfo = (id: string) => {
    adminModerateReport(id, 'ACTIVE', 'FLAGGED', 'Flagged as potential misinformation');
  };

  const handleRemove = (id: string) => {
    adminModerateReport(id, 'REMOVED', 'REMOVED', 'Removed for policy violation / spam');
  };

  const handleMarkDuplicate = (id: string) => {
    adminModerateReport(id, 'RESOLVED', 'DUPLICATE', 'Marked as duplicate of existing incident');
  };

  const handleMarkOfficial = (id: string) => {
    const report = rawReports.find((r) => r.id === id);
    if (!report) return;
    adminModerateReport(id, 'ACTIVE', 'APPROVED', 'Elevated to verified official source');
    report.sourceType = 'OFFICIAL';
    report.confidenceScore = 98;
    toast.success('Report elevated to Official Verified Source status');
  };

  const handleResolve = (id: string) => {
    adminModerateReport(id, 'RESOLVED', 'RESOLVED', 'Admin marked situation resolved');
  };

  const handleExpire = (id: string) => {
    adminModerateReport(id, 'EXPIRED', 'RESOLVED', 'Admin marked situation expired');
  };

  const handleExecuteMerge = (secondaryId: string) => {
    if (!mergeTargetId) {
      toast.error('Select an existing primary report to merge into');
      return;
    }
    adminMergeReports(mergeTargetId, secondaryId);
    setMergeTargetId('');
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div>
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#d97745]">Integrity & Verification</p>
        <h1 className="mt-2 text-3xl font-bold text-[#173b35]">Moderation & Situation Desk</h1>
        <p className="mt-2 text-sm text-slate-500">
          Review community reports, flag misinformation, merge duplicate incident clusters, and verify official
          advisories.
        </p>
      </div>

      {/* Stats row */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <Icon size={18} className="text-[#286052]" />
            <p className="mt-4 text-3xl font-bold text-[#173b35]">{value}</p>
            <p className="mt-1 text-xs font-semibold text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Main Moderation Queue Card */}
      <section className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between border-b border-slate-100 p-5 gap-3 bg-slate-50/50">
          <div>
            <h2 className="font-bold text-[#173b35]">Incident Moderation Queue</h2>
            <p className="text-xs text-slate-400">Manage lifecycle status and audit transparency</p>
          </div>

          <div className="flex flex-wrap gap-1 text-xs font-bold">
            {(['ALL', 'APPROVED', 'PENDING', 'FLAGGED', 'DUPLICATE', 'REMOVED', 'RESOLVED'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`rounded-xl px-3 py-1.5 transition ${
                  activeTab === tab
                    ? 'bg-[#173b35] text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Report List */}
        <div className="divide-y divide-slate-100">
          {filteredReports.map((report) => {
            const evidenceCount = report.evidence?.length ?? report.media?.length ?? 0;
            return (
              <div key={report.id} className="p-5 transition hover:bg-slate-50/60">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  {/* Info */}
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-bold text-slate-700">
                        {report.category}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 font-bold ${
                          report.moderationStatus === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : report.moderationStatus === 'FLAGGED'
                            ? 'bg-red-100 text-red-800'
                            : report.moderationStatus === 'REMOVED'
                            ? 'bg-slate-200 text-slate-700'
                            : report.moderationStatus === 'DUPLICATE'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {report.moderationStatus}
                      </span>
                      <span className="font-semibold text-slate-400">
                        Confidence {Math.round(report.confidenceScore)}%
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-500 font-medium">
                        {report.confirmCount ?? 0} confirmed · {report.disputeCount ?? 0} disputed
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900">{report.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{report.description}</p>

                    {report.flagReason && (
                      <p className="text-xs font-semibold text-red-600 bg-red-50 p-2 rounded-lg inline-block">
                        ⚠️ Reason: {report.flagReason}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-400">
                      <span>Reporter: {report.reporterName ?? 'Community User'}</span>
                      {evidenceCount > 0 && (
                        <span className="font-bold text-indigo-600 flex items-center gap-1">
                          <Camera size={12} /> {evidenceCount} photo{evidenceCount > 1 ? 's' : ''} attached
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions toolbar */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => setInspectingReport(report)}
                      className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Eye size={13} />
                      Inspect Audit & Evidence
                    </button>

                    <button
                      onClick={() => handleApprove(report.id)}
                      className="flex items-center gap-1 rounded-xl bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                    >
                      <CheckCircle2 size={13} />
                      Approve
                    </button>

                    <button
                      onClick={() => handleFlagMisinfo(report.id)}
                      className="flex items-center gap-1 rounded-xl bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100"
                    >
                      <Flag size={13} />
                      Flag Misinfo
                    </button>

                    <button
                      onClick={() => handleMarkOfficial(report.id)}
                      className="flex items-center gap-1 rounded-xl bg-blue-50 border border-blue-200 px-2.5 py-1.5 text-xs font-bold text-blue-800 hover:bg-blue-100"
                    >
                      <Shield size={13} />
                      Mark Official
                    </button>

                    <button
                      onClick={() => handleResolve(report.id)}
                      className="flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Resolve
                    </button>

                    <button
                      onClick={() => handleExpire(report.id)}
                      className="flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100"
                    >
                      Expire
                    </button>

                    <button
                      onClick={() => handleRemove(report.id)}
                      className="flex items-center gap-1 rounded-xl bg-red-50 border border-red-200 px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                    >
                      <Trash2 size={13} />
                      Remove Spam
                    </button>
                  </div>
                </div>

                {/* Merge Tool row */}
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2 text-xs">
                  <span className="text-slate-400 font-semibold flex items-center gap-1">
                    <GitMerge size={13} /> Merge duplicate into:
                  </span>
                  <select
                    value={mergeTargetId}
                    onChange={(e) => setMergeTargetId(e.target.value)}
                    className="rounded-lg border border-slate-200 p-1.5 text-xs text-slate-700"
                  >
                    <option value="">Select target report...</option>
                    {rawReports
                      .filter((r) => r.id !== report.id && r.status === 'ACTIVE')
                      .map((r) => (
                        <option key={r.id} value={r.id}>
                          #{r.id.slice(0, 6)} - {r.title}
                        </option>
                      ))}
                  </select>
                  <button
                    disabled={!mergeTargetId}
                    onClick={() => handleExecuteMerge(report.id)}
                    className="rounded-lg bg-slate-800 px-2.5 py-1 font-bold text-white disabled:opacity-40"
                  >
                    Merge
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Inspect Audit & Evidence Modal */}
      {inspectingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#d97745]">Moderator Inspector</span>
                <h3 className="text-xl font-bold text-[#173b35]">{inspectingReport.title}</h3>
              </div>
              <button
                onClick={() => setInspectingReport(null)}
                aria-label="Close inspector"
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            {/* Evidence Gallery */}
            <div className="mt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Attached Evidence Files ({inspectingReport.evidence?.length ?? 0})
              </h4>
              {inspectingReport.evidence && inspectingReport.evidence.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {inspectingReport.evidence.map((ev, idx) => (
                    <div key={idx} className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50">
                      <img src={ev.url} alt="Evidence" className="h-40 w-full object-cover" />
                      <div className="p-2 text-xs text-slate-600">
                        <p className="font-bold">{ev.type}</p>
                        {ev.caption && <p className="text-[11px] text-slate-500">{ev.caption}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs italic text-slate-400">No photographic evidence attached for this report.</p>
              )}
            </div>

            {/* Audit History Timeline */}
            <div className="mt-6 border-t border-slate-100 pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Complete Audit & Confirmation History
              </h4>
              <div className="space-y-2 text-xs">
                {inspectingReport.history && inspectingReport.history.length > 0 ? (
                  inspectingReport.history.map((h, i) => (
                    <div key={i} className="flex items-start justify-between rounded-xl bg-slate-50 p-2.5 border border-slate-100">
                      <div>
                        <span className="font-bold text-[#173b35]">{h.action}</span> by{' '}
                        <span className="text-slate-600 font-semibold">{h.actor}</span>
                        {h.note && <p className="mt-0.5 text-[11px] text-slate-500">{h.note}</p>}
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {new Date(h.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400">Initial creation recorded.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
