import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  HelpCircle,
  Layers,
  MapPin,
  Navigation,
  Share2,
  Shield,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useReports } from '../../context/ReportsContext';
import { LIFECYCLE_CONFIG, SOURCE_CONFIG, type Report } from '../../types';
import { calculateConfidence } from '../../utils/confidence';
import { getFreshness } from '../../utils/freshness';
import ResolutionModal from './ResolutionModal';
import WhatHappenedHereTimeline from './WhatHappenedHereTimeline';

interface ReportDetailDrawerProps {
  report: Report;
  onClose: () => void;
}

export default function ReportDetailDrawer({ report, onClose }: ReportDetailDrawerProps) {
  const { confirm, dispute, resolve } = useReports();
  const [showResolutionModal, setShowResolutionModal] = useState(false);
  const [activeEvidenceUrl, setActiveEvidenceUrl] = useState<string | null>(null);
  const [showConfidenceExplainer, setShowConfidenceExplainer] = useState(false);

  const freshness = getFreshness(report.category, report.updatedAt, report.createdAt, report.expiresAt);
  const confidence = calculateConfidence(report);
  const sourceConfig = SOURCE_CONFIG[report.sourceType ?? 'COMMUNITY'];
  const lifecycleConfig = LIFECYCLE_CONFIG[report.lifecycleStage ?? 'DEVELOPING'];

  const isUserAuthor = report.userId === 'local' || report.userId === 'user-current';
  const userVote = report.userConfirmation;

  const handleShare = async () => {
    const text = `${report.title} · ${confidence.score}% community confidence on LocalVision`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        toast.success('Alert details copied to clipboard');
      } else {
        toast('Link copied', { icon: '📋' });
      }
    } catch {
      toast('Share unavailable in this environment');
    }
  };

  return (
    <div className="space-y-4 animate-fade-in text-slate-800">
      {/* Header & Source Identifier */}
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="space-y-1">
          {/* Source Type Badge */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold ${sourceConfig.bgColor} ${sourceConfig.color} border ${sourceConfig.borderColor}`}
            >
              <span>{sourceConfig.emoji}</span>
              <span>{sourceConfig.badge}</span>
            </span>

            {report.isDemo && (
              <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200">
                DEMO DATA
              </span>
            )}
          </div>

          <h3 className="text-xl font-bold leading-snug text-[#173b35]">{report.title}</h3>
          <p className="text-xs text-slate-500">
            {report.category} · Severity: <strong className="text-slate-700">{report.severity}</strong>
          </p>
        </div>

        <button
          onClick={onClose}
          aria-label="Close report details"
          className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={18} />
        </button>
      </div>

      {/* Incident Lifecycle Stage Stepper */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-600">INCIDENT LIFECYCLE</span>
          <span className={`flex items-center gap-1 font-bold ${lifecycleConfig.color}`}>
            <span className={`h-2 w-2 rounded-full ${lifecycleConfig.dot}`} />
            {lifecycleConfig.label}
          </span>
        </div>

        {/* 5-step progress track */}
        <div className="mt-2.5 grid grid-cols-5 gap-1 text-center text-[10px] font-bold">
          {(['NEW', 'DEVELOPING', 'COMMUNITY_CONFIRMED', 'RESOLVED', 'EXPIRED'] as const).map((stage, idx) => {
            const currentIdx = LIFECYCLE_CONFIG[report.lifecycleStage ?? 'DEVELOPING'].step - 1;
            const isCompleted = idx <= currentIdx;
            const isCurrent = idx === currentIdx;

            return (
              <div key={stage} className="flex flex-col items-center">
                <div
                  className={`h-1.5 w-full rounded-full transition-all ${
                    isCurrent ? 'bg-[#173b35]' : isCompleted ? 'bg-[#4f9b79]' : 'bg-slate-200'
                  }`}
                />
                <span className={`mt-1 truncate ${isCurrent ? 'text-[#173b35] font-extrabold' : 'text-slate-400'}`}>
                  {stage === 'COMMUNITY_CONFIRMED' ? 'Confirmed' : stage[0] + stage.slice(1).toLowerCase()}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Description */}
      <p className="text-sm leading-relaxed text-slate-600">{report.description}</p>

      {/* Evidence Section */}
      {report.evidence && report.evidence.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-700 flex items-center gap-1.5">
              <Camera size={14} className="text-[#286052]" />
              Evidence: 📷 {report.evidence.length} photo{report.evidence.length > 1 ? 's' : ''}
            </span>
            <span className="text-[11px] text-slate-400">Click to expand</span>
          </div>

          <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1">
            {report.evidence.map((ev, idx) => (
              <div
                key={idx}
                onClick={() => setActiveEvidenceUrl(ev.url)}
                className="group relative h-20 w-28 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
              >
                <img src={ev.url} alt="Report evidence" className="h-full w-full object-cover transition group-hover:scale-105" />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
                  <Eye size={16} />
                </div>
              </div>
            ))}
          </div>
          {report.evidence[0]?.caption && (
            <p className="mt-1.5 text-[11px] text-slate-500 italic line-clamp-1">{report.evidence[0].caption}</p>
          )}
        </div>
      )}

      {/* Freshness & Metadata Bar */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl bg-slate-50 p-2.5">
          <p className="text-[11px] font-semibold text-slate-400">Freshness</p>
          <p className={`mt-0.5 font-bold ${freshness.badgeText}`}>{freshness.badgeLabel}</p>
          <p className="text-[10px] text-slate-400">Updated {freshness.updatedAgo}</p>
        </div>

        <div className="rounded-xl bg-slate-50 p-2.5">
          <p className="text-[11px] font-semibold text-slate-400">Reported</p>
          <p className="mt-0.5 font-bold text-slate-700">{freshness.reportedAgo}</p>
          <p className="text-[10px] text-slate-400">
            {report.distance ? `${report.distance.toFixed(1)} km away` : 'Nearby'}
          </p>
        </div>
      </div>

      {/* Reporter Privacy / Transparency info */}
      <div className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-500 flex items-center justify-between">
        <span>
          👤 Reported by:{' '}
          <strong className="text-slate-700">{report.reporterName ?? 'A nearby community member'}</strong>
        </span>
        {report.reporterReliability && (
          <span className="font-semibold text-slate-400">Reliability {report.reporterReliability}%</span>
        )}
      </div>

      {/* Transparent Community Confidence Breakdown */}
      <div className="rounded-2xl border border-[#cfe1d5] bg-[#f8fbf8] p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">COMMUNITY CONFIDENCE</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-[#286052]">{confidence.score}%</span>
              <span className="text-xs font-semibold text-slate-500">
                ({report.confirmCount ?? 0} confirmed · {report.disputeCount ?? 0} disputed)
              </span>
            </div>
          </div>
          <button
            onClick={() => setShowConfidenceExplainer(!showConfidenceExplainer)}
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
          >
            <HelpCircle size={13} />
            {showConfidenceExplainer ? 'Hide Breakdown' : 'How Calculated'}
          </button>
        </div>

        {/* Confidence bar */}
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-[#4f9b79] transition-all duration-500"
            style={{ width: `${confidence.score}%` }}
          />
        </div>

        {/* Calculation breakdown */}
        <div className="mt-3 border-t border-[#cfe1d5]/60 pt-2.5 text-xs text-slate-600">
          <p className="font-bold text-[#173b35]">Based on:</p>
          <ul className="mt-1 space-y-0.5 text-[11px] text-slate-500">
            <li>• {report.confirmCount ?? 0} community confirmations</li>
            <li>• {report.disputeCount ?? 0} disputes</li>
            <li>• {report.evidence?.length ?? 0} evidence files attached</li>
            <li>• Reported {freshness.reportedAgo}</li>
          </ul>

          {showConfidenceExplainer && (
            <div className="mt-2.5 rounded-xl bg-white p-2.5 text-[11px] text-slate-600 border border-slate-200 animate-fade-in space-y-1">
              <p className="font-bold text-slate-700">Detailed Signal Weighting:</p>
              {confidence.factors.map((f, i) => (
                <div key={i} className="flex justify-between">
                  <span>{f.label} ({f.value}):</span>
                  <span className="font-mono font-bold text-[#286052]">{f.impact}</span>
                </div>
              ))}
            </div>
          )}

          <p className="mt-2 text-[10px] italic text-slate-400">
            &quot;{confidence.explanation}&quot;
          </p>
        </div>
      </div>

      {/* Resolution Reports Status (if any community resolution reports exist) */}
      {(report.resolutionCount ?? 0) > 0 && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs">
          <div className="flex items-center gap-2 font-bold text-emerald-800">
            <CheckCircle2 size={16} className="text-emerald-700" />
            <span>Resolution reports: {report.resolutionCount}</span>
          </div>
          <p className="mt-1 text-slate-700 font-medium">
            &quot;{report.resolutionReason || `${report.resolutionCount} users report that the situation has cleared.`}&quot;
          </p>
        </div>
      )}

      {/* Action Buttons: Confirm, Dispute, Resolution, Share */}
      <div className="space-y-2 pt-1">
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => confirm(report.id)}
            disabled={isUserAuthor}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition shadow-sm ${
              userVote === 'CONFIRM'
                ? 'bg-[#173b35] text-white ring-2 ring-[#286052]'
                : 'bg-[#e6efe9] text-[#286052] hover:bg-[#d8e7dc] disabled:opacity-50'
            }`}
          >
            <ThumbsUp size={14} />
            {userVote === 'CONFIRM' ? 'Confirmed by you' : 'Confirm'}
          </button>

          <button
            onClick={() => dispute(report.id)}
            disabled={isUserAuthor}
            className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
              userVote === 'DISPUTE'
                ? 'border-red-600 bg-red-50 text-red-700'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50'
            }`}
          >
            <ThumbsDown size={14} />
            {userVote === 'DISPUTE' ? 'Disputed by you' : 'Dispute'}
          </button>
        </div>

        {isUserAuthor && (
          <p className="text-center text-[10px] text-slate-400">
            You reported this situation. Self-confirmation is disabled.
          </p>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() =>
              toast('Navigation advisory: Community reports provide contextual awareness; they do not guarantee safety.')
            }
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            <Navigation size={14} />
            Navigate
          </button>

          <button
            onClick={handleShare}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            <Share2 size={14} />
            Share Alert
          </button>
        </div>

        {/* Situation Resolved action button */}
        {report.status !== 'RESOLVED' && (
          <button
            onClick={() => setShowResolutionModal(true)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50/60 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100/70"
          >
            <CheckCircle2 size={15} />
            SITUATION RESOLVED? (Report clear)
          </button>
        )}
      </div>

      {/* "WHAT HAPPENED HERE?" Chronological local timeline */}
      <WhatHappenedHereTimeline report={report} relatedReports={report.relatedReports} />

      {/* Disclaimer */}
      <p className="text-[10px] leading-relaxed text-slate-400 pt-1">
        LocalVision signals reflect real-time community contributions and available data. For life-threatening emergencies,
        always call 112 or local emergency services.
      </p>

      {/* Resolution reporting modal */}
      {showResolutionModal && (
        <ResolutionModal
          report={report}
          isOpen={showResolutionModal}
          onClose={() => setShowResolutionModal(false)}
          onConfirmResolution={(reason) => resolve(report.id, reason)}
        />
      )}

      {/* Full image preview modal */}
      {activeEvidenceUrl && (
        <div
          onClick={() => setActiveEvidenceUrl(null)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="relative max-h-[85vh] max-w-2xl overflow-hidden rounded-2xl bg-white p-2">
            <img src={activeEvidenceUrl} alt="Evidence full" className="max-h-[75vh] w-full object-contain rounded-xl" />
            <button
              onClick={() => setActiveEvidenceUrl(null)}
              className="absolute top-4 right-4 grid h-8 w-8 place-items-center rounded-full bg-black/70 text-white"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
