/**
 * runways.js
 *
 * Runway data for Kansai region airports (KIX, ITM, UKB)
 * Source: OurAirports (https://ourairports.com/data/)
 *
 * Coordinates are threshold positions for each runway end
 * Width is used to calculate the runway polygon
 */

export const RUNWAYS = {
  // Kansai International Airport (RJBB/KIX)
  RJBB: {
    name: 'Kansai International Airport',
    iata: 'KIX',
    icao: 'RJBB',
    runways: [
      {
        id: '06L/24R',
        name1: '06L',
        name2: '24R',
        length_ft: 11811,
        width_ft: 197,
        surface: 'Asphalt',
        // Threshold coordinates
        threshold1: { lat: 34.427442, lon: 135.230167, heading: 60 },  // 06L
        threshold2: { lat: 34.442833, lon: 135.263500, heading: 240 }, // 24R
      },
      {
        id: '06R/24L',
        name1: '06R',
        name2: '24L',
        length_ft: 13123,
        width_ft: 197,
        surface: 'Asphalt',
        threshold1: { lat: 34.434167, lon: 135.222333, heading: 60 },  // 06R
        threshold2: { lat: 34.451500, lon: 135.259833, heading: 240 }, // 24L
      }
    ]
  },

  // Osaka International Airport - Itami (RJOO/ITM)
  RJOO: {
    name: 'Osaka International Airport',
    iata: 'ITM',
    icao: 'RJOO',
    runways: [
      {
        id: '14L/32R',
        name1: '32R',
        name2: '14L',
        length_ft: 5905,
        width_ft: 148,
        surface: 'Asphalt',
        threshold1: { lat: 34.793333, lon: 135.426667, heading: 323 }, // 32R
        threshold2: { lat: 34.779167, lon: 135.441667, heading: 143 }, // 14L
      },
      {
        id: '14R/32L',
        name1: '32L',
        name2: '14R',
        length_ft: 9843,
        width_ft: 197,
        surface: 'Asphalt',
        threshold1: { lat: 34.800833, lon: 135.420000, heading: 323 }, // 32L
        threshold2: { lat: 34.775000, lon: 135.449167, heading: 143 }, // 14R
      }
    ]
  },

  // Kobe Airport (RJBE/UKB)
  RJBE: {
    name: 'Kobe Airport',
    iata: 'UKB',
    icao: 'RJBE',
    runways: [
      {
        id: '09/27',
        name1: '09',
        name2: '27',
        length_ft: 8202,
        width_ft: 197,
        surface: 'Asphalt',
        threshold1: { lat: 34.632778, lon: 135.212500, heading: 91 },  // 09
        threshold2: { lat: 34.633056, lon: 135.238889, heading: 271 }, // 27
      }
    ]
  }
};

/**
 * Calculate runway polygon coordinates from threshold data
 * Creates a rectangle representing the runway surface
 *
 * @param {Object} runway - Runway data object
 * @returns {Array} Array of [lat, lon] coordinates forming the polygon
 */
export function calculateRunwayPolygon(runway) {
  const { threshold1, threshold2, width_ft } = runway;

  // Convert width from feet to approximate degrees
  // 1 degree latitude ≈ 111,139 meters
  // 1 foot ≈ 0.3048 meters
  const widthMeters = width_ft * 0.3048;
  const widthDegrees = widthMeters / 111139;

  // Calculate perpendicular offset for runway width
  // Heading is in degrees, convert to radians
  const heading1Rad = (threshold1.heading * Math.PI) / 180;
  const perpRad = heading1Rad + Math.PI / 2; // Perpendicular to runway

  // Half-width offsets
  const latOffset = (widthDegrees / 2) * Math.cos(perpRad);
  const lonOffset = (widthDegrees / 2) * Math.sin(perpRad) / Math.cos((threshold1.lat * Math.PI) / 180);

  // Create polygon corners
  return [
    [threshold1.lat + latOffset, threshold1.lon + lonOffset],
    [threshold1.lat - latOffset, threshold1.lon - lonOffset],
    [threshold2.lat - latOffset, threshold2.lon - lonOffset],
    [threshold2.lat + latOffset, threshold2.lon + lonOffset],
  ];
}

/**
 * Get center point of a runway
 *
 * @param {Object} runway - Runway data object
 * @returns {Object} { lat, lon } center coordinates
 */
export function getRunwayCenter(runway) {
  return {
    lat: (runway.threshold1.lat + runway.threshold2.lat) / 2,
    lon: (runway.threshold1.lon + runway.threshold2.lon) / 2
  };
}

/**
 * Check if a point (aircraft) is within a runway polygon
 * Uses ray casting algorithm
 *
 * @param {number} lat - Aircraft latitude
 * @param {number} lon - Aircraft longitude
 * @param {Array} polygon - Runway polygon coordinates
 * @returns {boolean} True if point is inside polygon
 */
export function isPointInRunway(lat, lon, polygon) {
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0], yi = polygon[i][1];
    const xj = polygon[j][0], yj = polygon[j][1];

    if (((yi > lon) !== (yj > lon)) &&
        (lat < (xj - xi) * (lon - yi) / (yj - yi) + xi)) {
      inside = !inside;
    }
  }

  return inside;
}

/**
 * Get all runways for an airport by ICAO code
 *
 * @param {string} icao - Airport ICAO code
 * @returns {Array} Array of runway objects
 */
export function getRunwaysForAirport(icao) {
  const airport = RUNWAYS[icao];
  return airport ? airport.runways : [];
}

/**
 * Get runway status based on aircraft positions
 *
 * @param {Object} runway - Runway data object
 * @param {Array} aircraft - Array of aircraft with lat, lon, onGround
 * @returns {Object} Status object with count and aircraft list
 */
export function getRunwayStatus(runway, aircraft) {
  const polygon = calculateRunwayPolygon(runway);
  const onRunway = [];

  aircraft.forEach(ac => {
    if (ac.onGround && ac.latitude && ac.longitude) {
      if (isPointInRunway(ac.latitude, ac.longitude, polygon)) {
        onRunway.push(ac);
      }
    }
  });

  let status = 'clear';
  if (onRunway.length === 1) {
    status = 'occupied';
  } else if (onRunway.length > 1) {
    status = 'multiple';
  }

  return {
    status,
    count: onRunway.length,
    aircraft: onRunway,
    polygon
  };
}

export default RUNWAYS;
