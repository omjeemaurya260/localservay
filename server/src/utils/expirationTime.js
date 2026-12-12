/**
 * expirationTime.js
 * Report expiration time calculator for LocalVision.
 * Returns a future Date based on the report category.
 */

'use strict';

/**
 * Category → expiration duration in hours.
 * @type {Record<string, number>}
 */
const CATEGORY_EXPIRY_HOURS = {
  // Traffic & Road
  ACCIDENT: 3,
  TRAFFIC: 1,
  ROAD_BLOCK: 8,
  CONSTRUCTION: 8,

  // Gatherings & Events
  CROWD: 4,
  FESTIVAL: 4,
  EVENT: 4,
  RELIGIOUS_GATHERING: 4,
  POLITICAL_GATHERING: 4,

  // Natural / Infrastructure
  FLOOD: 6,
  FIRE: 2,
  POWER_OUTAGE: 6,
  WATER_SUPPLY: 6,

  // Emergency
  EMERGENCY: 2,
  MEDICAL: 2,
  MISSING_PERSON: 48,

  // Default fallback
  DEFAULT: 3,
};

/**
 * getExpirationTime
 * Returns a Date representing when a report of the given category should expire.
 *
 * @param {string} category - One of the recognised category strings
 * @returns {Date} Expiration date/time
 *
 * @example
 * getExpirationTime('FLOOD');   // ~6 hours from now
 * getExpirationTime('TRAFFIC'); // ~1 hour from now
 * getExpirationTime('UNKNOWN'); // ~3 hours from now (DEFAULT)
 */
function getExpirationTime(category) {
  const hours =
    CATEGORY_EXPIRY_HOURS[category] !== undefined
      ? CATEGORY_EXPIRY_HOURS[category]
      : CATEGORY_EXPIRY_HOURS['DEFAULT'];

  const expiresAt = new Date();
  expiresAt.setTime(expiresAt.getTime() + hours * 60 * 60 * 1000);
  return expiresAt;
}

module.exports = { getExpirationTime, CATEGORY_EXPIRY_HOURS };
