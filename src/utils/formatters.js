/**
 * formatters.js
 *
 * Utility functions for converting units and formatting data
 * OpenSky API returns metric units; aviation uses feet and knots
 */

/**
 * Converts meters to feet
 * Aviation uses feet for altitude (e.g., "Flight level 350" = 35,000 ft)
 *
 * @param {number|null} meters - Altitude in meters from OpenSky API
 * @returns {string} Formatted altitude in feet with thousand separators, or 'N/A'
 */
export const metersToFeet = (meters) => {
  // Handle null/undefined values from API
  if (meters === null || meters === undefined) return 'N/A';

  // Conversion factor: 1 meter = 3.28084 feet
  const feet = Math.round(meters * 3.28084);

  // Format with thousand separators for readability
  return feet.toLocaleString();
};

/**
 * Converts meters per second to knots
 * Aviation uses knots for airspeed (1 knot = 1 nautical mile per hour)
 *
 * @param {number|null} ms - Speed in meters/second from OpenSky API
 * @returns {string|number} Speed in knots, or 'N/A'
 */
export const msToKnots = (ms) => {
  if (ms === null || ms === undefined) return 'N/A';

  // Conversion factor: 1 m/s = 1.94384 knots
  return Math.round(ms * 1.94384);
};

/**
 * Converts vertical rate from m/s to feet per minute
 * Positive = climbing, negative = descending
 *
 * @param {number|null} ms - Vertical rate in m/s from OpenSky API
 * @returns {string} Formatted rate with +/- prefix and thousand separators
 */
export const msToFtMin = (ms) => {
  if (ms === null || ms === undefined) return 'N/A';

  // Conversion: 1 m/s = 196.85 ft/min
  const ftMin = Math.round(ms * 196.85);

  // Add + prefix for positive values to indicate climbing
  const prefix = ftMin > 0 ? '+' : '';

  return `${prefix}${ftMin.toLocaleString()}`;
};

/**
 * Formats heading in degrees
 * Aviation headings are 0-360 degrees, with 0/360 being North
 *
 * @param {number|null} degrees - True track from OpenSky API (0-360)
 * @returns {string} Formatted heading with degree symbol
 */
export const formatHeading = (degrees) => {
  if (degrees === null || degrees === undefined) return 'N/A';

  // Round to nearest whole degree
  return `${Math.round(degrees)}°`;
};

/**
 * Formats a Unix timestamp to Japan Standard Time (JST)
 * JST is UTC+9, used at KIX airport
 *
 * @param {number|null} unixTimestamp - Unix timestamp in seconds
 * @returns {string} Formatted time string (e.g., "14:32:05 JST")
 */
export const formatJSTTime = (unixTimestamp) => {
  if (!unixTimestamp) return 'N/A';

  // Convert Unix timestamp (seconds) to milliseconds for Date constructor
  const date = new Date(unixTimestamp * 1000);

  // Format in Japanese locale with Tokyo timezone
  return date.toLocaleTimeString('ja-JP', {
    timeZone: 'Asia/Tokyo',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }) + ' JST';
};

/**
 * Formats a Unix timestamp to full date-time in JST
 *
 * @param {number|null} unixTimestamp - Unix timestamp in seconds
 * @returns {string} Full date-time string in JST
 */
export const formatJSTDateTime = (unixTimestamp) => {
  if (!unixTimestamp) return 'N/A';

  const date = new Date(unixTimestamp * 1000);

  return date.toLocaleString('ja-JP', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }) + ' JST';
};

/**
 * Gets the current time in JST
 *
 * @returns {string} Current time in JST format
 */
export const getCurrentJSTTime = () => {
  const now = new Date();

  return now.toLocaleTimeString('ja-JP', {
    timeZone: 'Asia/Tokyo',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }) + ' JST';
};

/**
 * Determines flight status based on altitude and vertical rate
 *
 * @param {boolean} onGround - Whether the aircraft is on the ground
 * @param {number|null} verticalRate - Vertical rate in m/s
 * @param {number|null} altitude - Barometric altitude in meters
 * @returns {string} Flight status: 'ground', 'climbing', 'descending', or 'cruising'
 */
export const getFlightStatus = (onGround, verticalRate, altitude) => {
  if (onGround) return 'ground';

  // If we have vertical rate data
  if (verticalRate !== null && verticalRate !== undefined) {
    // Threshold of about 100 ft/min in m/s
    if (verticalRate > 0.5) return 'climbing';
    if (verticalRate < -0.5) return 'descending';
  }

  return 'cruising';
};

/**
 * Checks if position data is stale (older than threshold)
 *
 * @param {number} lastContact - Unix timestamp of last contact
 * @param {number} threshold - Seconds before data is considered stale (default 60)
 * @returns {boolean} True if data is stale
 */
export const isDataStale = (lastContact, threshold = 60) => {
  if (!lastContact) return true;

  const now = Math.floor(Date.now() / 1000);
  return (now - lastContact) > threshold;
};

/**
 * Converts vertical rate from m/s to feet per minute (fpm)
 * Alias for msToFtMin with simpler output
 *
 * @param {number|null} ms - Vertical rate in m/s
 * @returns {string} Rate in fpm with +/- prefix
 */
export const msToFpm = (ms) => {
  if (ms === null || ms === undefined) return 'N/A';

  const fpm = Math.round(ms * 196.85);
  const prefix = fpm > 0 ? '+' : '';
  return `${prefix}${fpm.toLocaleString()}`;
};

/**
 * Formats a coordinate (latitude or longitude) for display
 *
 * @param {number|null} coord - Coordinate value
 * @param {string} type - 'lat' or 'lon' to determine direction indicator
 * @returns {string} Formatted coordinate with direction
 */
export const formatCoordinate = (coord, type = 'lat') => {
  if (coord === null || coord === undefined) return 'N/A';

  const absCoord = Math.abs(coord);
  const degrees = Math.floor(absCoord);
  const minutes = ((absCoord - degrees) * 60).toFixed(3);

  let direction;
  if (type === 'lat') {
    direction = coord >= 0 ? 'N' : 'S';
  } else {
    direction = coord >= 0 ? 'E' : 'W';
  }

  return `${degrees}°${minutes}'${direction}`;
};
