/**
 * confidenceScore.js
 * Deterministic confidence scoring engine for LocalVision reports.
 *
 * Score bands:
 *   0-30   → Low confidence
 *   31-60  → Moderate confidence
 *   61-85  → High confidence
 *   86-100 → Very high confidence
 */

'use strict';

const CONFIRMATION_POINTS_PER = 5;
const CONFIRMATION_MAX = 40;
const DISPUTE_PENALTY = 10;
const MEDIA_BONUS = 15;
const RELIABILITY_MAX = 10;
const AGE_PENALTY_THRESHOLD_MS = 2 * 60 * 60 * 1000; // 2 hours in ms
const AGE_PENALTY_POINTS = 5;
const BASE_SCORE = 20;

/**
 * calculateConfidenceScore
 * Calculates a 0–100 confidence score for a given report.
 *
 * @param {Object} report                  - Prisma report object
 * @param {Array}  [report.media]          - Attached media items
 * @param {Object} [report.user]           - Reporter user object
 * @param {number} [report.user.reliabilityScore] - 0–100 reliability value
 * @param {Date}   [report.createdAt]      - Report creation timestamp
 * @param {number} confirmations           - Number of confirmations received
 * @param {number} disputes                - Number of disputes received
 * @returns {number} Score clamped between 0 and 100 (float)
 */
function calculateConfidenceScore(report, confirmations = 0, disputes = 0) {
  let score = BASE_SCORE;

  // --- Confirmations: +5 per confirmation, capped at 40 ---
  const confirmationBonus = Math.min(confirmations * CONFIRMATION_POINTS_PER, CONFIRMATION_MAX);
  score += confirmationBonus;

  // --- Disputes: -10 per dispute, minimum 0 ---
  const disputePenalty = disputes * DISPUTE_PENALTY;
  score -= disputePenalty;
  if (score < 0) score = 0;

  // --- Media bonus: +15 if report has at least one media attachment ---
  const media = Array.isArray(report.media) ? report.media : [];
  if (media.length > 0) {
    score += MEDIA_BONUS;
  }

  // --- Reporter reliability: 0–10 pts based on user.reliabilityScore (0–100) ---
  const reliabilityScore =
    report.user && typeof report.user.reliabilityScore === 'number'
      ? report.user.reliabilityScore
      : 0;
  // Map 0-100 reliability → 0-10 bonus points
  const reliabilityBonus = Math.min((reliabilityScore / 100) * RELIABILITY_MAX, RELIABILITY_MAX);
  score += reliabilityBonus;

  // --- Age penalty: subtract 5 pts for reports older than 2 hours ---
  if (report.createdAt) {
    const ageMs = Date.now() - new Date(report.createdAt).getTime();
    if (ageMs > AGE_PENALTY_THRESHOLD_MS) {
      score -= AGE_PENALTY_POINTS;
    }
  }

  // --- Clamp to [0, 100] ---
  score = Math.max(0, Math.min(100, score));

  return parseFloat(score.toFixed(2));
}

module.exports = { calculateConfidenceScore };
