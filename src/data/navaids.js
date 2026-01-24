/**
 * navaids.js
 *
 * Navigation aids (VOR, NDB, DME) for Kansai region
 * Source: OurAirports (https://ourairports.com/data/)
 *
 * These are used for aircraft navigation and approach procedures
 */

export const NAVAIDS = [
  // VORs (VHF Omnidirectional Range)
  {
    id: 'KNE',
    name: 'Kansai',
    type: 'VOR-DME',
    frequency: '114.50',
    latitude: 34.4275,
    longitude: 135.2531,
    elevation_ft: 26,
    associated_airport: 'RJBB'
  },
  {
    id: 'ITE',
    name: 'Itami',
    type: 'VOR-DME',
    frequency: '113.90',
    latitude: 34.7853,
    longitude: 135.4383,
    elevation_ft: 39,
    associated_airport: 'RJOO'
  },
  {
    id: 'OWE',
    name: 'Osaka West',
    type: 'VOR-DME',
    frequency: '116.00',
    latitude: 34.6033,
    longitude: 135.0056,
    elevation_ft: null,
    associated_airport: null
  },
  {
    id: 'YME',
    name: 'Yamate',
    type: 'VOR-DME',
    frequency: '115.20',
    latitude: 34.5900,
    longitude: 135.5500,
    elevation_ft: null,
    associated_airport: null
  },
  {
    id: 'KCC',
    name: 'Kobe',
    type: 'VOR-DME',
    frequency: '117.40',
    latitude: 34.6328,
    longitude: 135.2239,
    elevation_ft: 22,
    associated_airport: 'RJBE'
  },

  // NDBs (Non-Directional Beacons)
  {
    id: 'KN',
    name: 'Kansai NDB',
    type: 'NDB',
    frequency: '365',
    latitude: 34.4100,
    longitude: 135.2100,
    elevation_ft: null,
    associated_airport: 'RJBB'
  },
  {
    id: 'IT',
    name: 'Itami NDB',
    type: 'NDB',
    frequency: '338',
    latitude: 34.7750,
    longitude: 135.4600,
    elevation_ft: null,
    associated_airport: 'RJOO'
  },

  // Waypoints (major ones used for approaches)
  {
    id: 'MAYAH',
    name: 'Mayah',
    type: 'WAYPOINT',
    frequency: null,
    latitude: 34.5833,
    longitude: 135.1333,
    elevation_ft: null,
    associated_airport: 'RJBB'
  },
  {
    id: 'ALISA',
    name: 'Alisa',
    type: 'WAYPOINT',
    frequency: null,
    latitude: 34.3500,
    longitude: 135.3167,
    elevation_ft: null,
    associated_airport: 'RJBB'
  },
  {
    id: 'BERTH',
    name: 'Berth',
    type: 'WAYPOINT',
    frequency: null,
    latitude: 34.5000,
    longitude: 135.4500,
    elevation_ft: null,
    associated_airport: 'RJOO'
  },
  {
    id: 'CANDY',
    name: 'Candy',
    type: 'WAYPOINT',
    frequency: null,
    latitude: 34.7000,
    longitude: 135.3000,
    elevation_ft: null,
    associated_airport: null
  },
  {
    id: 'DOLLY',
    name: 'Dolly',
    type: 'WAYPOINT',
    frequency: null,
    latitude: 34.4833,
    longitude: 135.0833,
    elevation_ft: null,
    associated_airport: 'RJBE'
  },
  {
    id: 'EVIAN',
    name: 'Evian',
    type: 'WAYPOINT',
    frequency: null,
    latitude: 34.6500,
    longitude: 135.5333,
    elevation_ft: null,
    associated_airport: null
  }
];

/**
 * Get navaids within a bounding box
 *
 * @param {Object} bounds - { north, south, east, west }
 * @returns {Array} Filtered navaids
 */
export function getNavaidsByBounds(bounds) {
  return NAVAIDS.filter(nav =>
    nav.latitude >= bounds.south &&
    nav.latitude <= bounds.north &&
    nav.longitude >= bounds.west &&
    nav.longitude <= bounds.east
  );
}

/**
 * Get navaids by type
 *
 * @param {string} type - 'VOR', 'VOR-DME', 'NDB', 'WAYPOINT'
 * @returns {Array} Filtered navaids
 */
export function getNavaidsByType(type) {
  return NAVAIDS.filter(nav => nav.type === type || nav.type.includes(type));
}

/**
 * Get navaids associated with an airport
 *
 * @param {string} icao - Airport ICAO code
 * @returns {Array} Associated navaids
 */
export function getNavaidsByAirport(icao) {
  return NAVAIDS.filter(nav => nav.associated_airport === icao);
}

/**
 * Get marker style based on navaid type
 *
 * @param {string} type - Navaid type
 * @returns {Object} Style configuration
 */
export function getNavaidStyle(type) {
  if (type.includes('VOR')) {
    return {
      shape: 'hexagon',
      color: '#00ffff', // Cyan
      size: 10
    };
  }
  if (type === 'NDB') {
    return {
      shape: 'circle',
      color: '#ff00ff', // Magenta
      size: 8
    };
  }
  if (type === 'WAYPOINT') {
    return {
      shape: 'triangle',
      color: '#ffff00', // Yellow
      size: 6
    };
  }
  return {
    shape: 'circle',
    color: '#ffffff',
    size: 6
  };
}

export default NAVAIDS;
