import { CheckCircle2, Clock, History } from 'lucide-react';
import type { Report } from '../../types';

interface WhatHappenedHereTimelineProps {
  report: Report;
  relatedReports?: Report[];
}

interface TimelineEntry {
  timeFormatted: string;
  emoji: string;
  title: string;
  subtitle?: string;
  type: 'creation' | 'confirmation' | 'dispute' | 'resolution' | 'related' | 'moderation';
}

function formatClockTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  } catch {
    return '18:00';
  }
}

export default function WhatHappenedHereTimeline({ report, relatedReports = [] }: WhatHappenedHereTimelineProps) {
  // Synthesize chronology from report history, creation, confirmations, updates, and related reports
  const entries: TimelineEntry[] = [];

  // Base creation event
  entries.push({
    timeFormatted: formatClockTime(report.createdAt),
    emoji: report.category === 'ACCIDENT' ? '💥' : report.category === 'FLOOD' ? '🌊' : report.category === 'FIRE' ? '🔥' : '🚨',
    title: `${report.title} reported`,
    subtitle: `Initial observation by ${report.reporterName ?? 'nearby community member'}`,
    type: 'creation',
  });

  // Recorded audit history events
  if (report.history && report.history.length > 0) {
    for (const h of report.history) {
      if (h.action === 'CREATED') continue; // already added above
      let emoji = 'ℹ️';
      let type: TimelineEntry['type'] = 'confirmation';

      if (h.action === 'CONFIRMED') {
        emoji = '👥';
        type = 'confirmation';
      } else if (h.action === 'DISPUTED') {
        emoji = '⚠️';
        type = 'dispute';
      } else if (h.action === 'RESOLVED') {
        emoji = '✅';
        type = 'resolution';
      } else if (h.action === 'MODERATED') {
        emoji = '🛡️';
        type = 'moderation';
      }

      entries.push({
        timeFormatted: formatClockTime(h.timestamp),
        emoji,
        title: h.note || `${h.action.toLowerCase()} by ${h.actor}`,
        subtitle: `Signal recorded from ${h.actor}`,
        type,
      });
    }
  } else {
    // If report has confirmations but no explicit history array, synthesize logical timeline steps
    if ((report.confirmCount ?? 0) > 0) {
      const createdTime = new Date(report.createdAt).getTime();
      const updatedTime = new Date(report.updatedAt).getTime();
      const midTime = new Date(createdTime + (updatedTime - createdTime) * 0.4).toISOString();

      entries.push({
        timeFormatted: formatClockTime(midTime),
        emoji: '👥',
        title: `${report.confirmCount} community members confirmed`,
        subtitle: 'Corroborating eyewitness signals received',
        type: 'confirmation',
      });
    }

    if (report.roadCondition && report.roadCondition !== 'Normal') {
      const createdTime = new Date(report.createdAt).getTime();
      const updatedTime = new Date(report.updatedAt).getTime();
      const stepTime = new Date(createdTime + (updatedTime - createdTime) * 0.7).toISOString();

      entries.push({
        timeFormatted: formatClockTime(stepTime),
        emoji: '🛣️',
        title: `Road condition: ${report.roadCondition}`,
        subtitle: report.trafficLevel ? `Traffic level: ${report.trafficLevel}` : undefined,
        type: 'related',
      });
    }
  }

  // Related reports nearby (if any)
  for (const rel of relatedReports) {
    entries.push({
      timeFormatted: formatClockTime(rel.createdAt),
      emoji: rel.category === 'TRAFFIC' ? '🚗' : '⚠️',
      title: rel.title,
      subtitle: `Related ${rel.category.toLowerCase()} report in same corridor`,
      type: 'related',
    });
  }

  // Resolution status
  if (report.status === 'RESOLVED' || (report.resolutionCount ?? 0) > 0) {
    entries.push({
      timeFormatted: formatClockTime(report.updatedAt),
      emoji: '✅',
      title: report.resolutionReason || `${report.resolutionCount} users report situation resolved`,
      subtitle: report.status === 'RESOLVED' ? 'Officially resolved by community consensus' : 'Pending final clearance confirmation',
      type: 'resolution',
    });
  }

  return (
    <div className="mt-4 rounded-2xl border border-[#cfe1d5] bg-[#f8fbf8] p-4 text-xs">
      <div className="flex items-center justify-between border-b border-[#cfe1d5]/60 pb-2.5">
        <div className="flex items-center gap-1.5 font-bold text-[#173b35]">
          <History size={15} className="text-[#d97745]" />
          <span>WHAT&apos;S HAPPENING HERE?</span>
        </div>
        <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-400">
          <Clock size={12} />
          Chronological sequence
        </span>
      </div>

      <div className="mt-3 relative pl-4 space-y-3 before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#cfe1d5]">
        {entries.map((item, idx) => (
          <div key={idx} className="relative flex items-start gap-2.5">
            {/* Timeline dot */}
            <span className="absolute -left-4 mt-0.5 grid h-4 w-4 place-items-center rounded-full bg-white border border-[#286052] text-[10px]">
              {item.type === 'resolution' ? <CheckCircle2 size={10} className="text-emerald-600" /> : <span className="h-1.5 w-1.5 rounded-full bg-[#173b35]" />}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-bold text-slate-500">{item.timeFormatted}</span>
                <span className="text-sm">{item.emoji}</span>
                <span className="font-bold text-slate-800">{item.title}</span>
              </div>
              {item.subtitle && (
                <p className="mt-0.5 text-[11px] text-slate-500 pl-11">{item.subtitle}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
