import type { Report } from '../types';

export interface ConfidenceBreakdown {
  score: number;
  confirmCount: number;
  disputeCount: number;
  evidenceCount: number;
  reportedMinutesAgo: number;
  reporterReliability: number;
  factors: {
    label: string;
    value: string;
    impact: string;
  }[];
  explanation: string;
}

export function calculateConfidence(report: Partial<Report>): ConfidenceBreakdown {
  const confirms = Math.max(0, report.confirmCount ?? 0);
  const disputes = Math.max(0, report.disputeCount ?? 0);
  const evidenceCount = Math.max(0, report.evidence?.length ?? report.media?.length ?? 0);
  const reporterReliability = report.reporterReliability ?? report.user?.reliabilityScore ?? 65;

  const createdAt = report.createdAt ? new Date(report.createdAt).getTime() : Date.now();
  const reportedMinutesAgo = Math.max(0, Math.round((Date.now() - createdAt) / 60000));

  if (report.sourceType === 'OFFICIAL') {
    return {
      score: 98,
      confirmCount: confirms,
      disputeCount: disputes,
      evidenceCount,
      reportedMinutesAgo,
      reporterReliability: 100,
      factors: [
        { label: 'Source Verification', value: 'Verified Official Authority', impact: '+98%' },
        { label: 'Time Elapsed', value: `${reportedMinutesAgo}m ago`, impact: 'Fresh' },
      ],
      explanation: 'Verified directly by an official public authority.',
    };
  }

  // Base calculation
  // Starting baseline: 30
  let score = 30;

  // Confirmations add positive weight (logarithmic diminishing returns)
  const confirmBonus = Math.min(45, confirms * 7);
  score += confirmBonus;

  // Disputes deduct heavily
  const disputePenalty = Math.min(40, disputes * 12);
  score -= disputePenalty;

  // Evidence files bonus (+6 per evidence up to +14)
  const evidenceBonus = Math.min(14, evidenceCount * 7);
  score += evidenceBonus;

  // Reporter reliability weighting (+/- up to 10)
  const reliabilityImpact = Math.round(((reporterReliability - 50) / 50) * 10);
  score += reliabilityImpact;

  // Freshness decay (older reports without recent confirmations lose confidence)
  let freshnessImpact = 0;
  if (reportedMinutesAgo > 30) {
    freshnessImpact = Math.min(20, Math.floor((reportedMinutesAgo - 30) / 15) * 3);
    score -= freshnessImpact;
  }

  // Clamp score between 10% and 96% for community reports
  score = Math.max(10, Math.min(96, Math.round(score)));

  // If disputes exceed confirmations, cap at 35%
  if (disputes > confirms && score > 35) {
    score = 35;
  }

  const factors = [
    { label: 'Confirmations', value: `${confirms} confirmed`, impact: `+${confirmBonus}%` },
    { label: 'Disputes', value: `${disputes} disputed`, impact: disputePenalty > 0 ? `-${disputePenalty}%` : 'None' },
    { label: 'Evidence files', value: `${evidenceCount} attached`, impact: evidenceBonus > 0 ? `+${evidenceBonus}%` : 'None' },
    { label: 'Report freshness', value: reportedMinutesAgo < 1 ? 'Just now' : `${reportedMinutesAgo} min ago`, impact: freshnessImpact > 0 ? `-${freshnessImpact}%` : 'Fresh' },
  ];

  if (reporterReliability >= 75) {
    factors.push({ label: 'Reporter reputation', value: 'High community score', impact: `+${reliabilityImpact}%` });
  }

  return {
    score,
    confirmCount: confirms,
    disputeCount: disputes,
    evidenceCount,
    reportedMinutesAgo,
    reporterReliability,
    factors,
    explanation: 'Confidence reflects available community signals and report freshness.',
  };
}
