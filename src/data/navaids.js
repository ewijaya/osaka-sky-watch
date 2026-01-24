/**
 * navaids.js
 *
 * Navigation aids (VOR, NDB, DME) for Kansai region
 * Source: OurAirports (https://ourairports.com/data/) - Downloaded 2026-01-24
 *
 * These are used for aircraft navigation and approach procedures
 * Coordinates are actual positions from OurAirports navaids.csv
 */

export const NAVAIDS = [
  // VOR-DME stations (VHF Omnidirectional Range with Distance Measuring Equipment)
  {
    id: 'KNE',
    name: 'Kansai',
    type: 'VOR-DME',
    frequency: '111.80',
    latitude: 34.43009948730469,
    longitude: 135.2519989013672,
    elevation_ft: 42,
    associated_airport: 'RJBB'
  },
  {
    id: 'KCE',
    name: 'Kobe',
    type: 'VOR-DME',
    frequency: '111.25',
    latitude: 34.63100051879883,
    longitude: 135.22799682617188,
    elevation_ft: 44,
    associated_airport: 'RJBE'
  },
  {
    id: 'OWE',
    name: 'Osaka',
    type: 'VOR-DME',
    frequency: '113.90',
    latitude: 34.7760009765625,
    longitude: 135.45199584960938,
    elevation_ft: 76,
    associated_airport: 'RJOO'
  },
  {
    id: 'CUE',
    name: 'Otsu',
    type: 'VOR-DME',
    frequency: '117.10',
    latitude: 35.016998291015625,
    longitude: 135.8260040283203,
    elevation_ft: 1576,
    associated_airport: null
  },
  {
    id: 'SIE',
    name: 'Shigi',
    type: 'VOR-DME',
    frequency: '111.60',
    latitude: 34.62839889526367,
    longitude: 135.66200256347656,
    elevation_ft: 1494,
    associated_airport: 'RJBB'
  },
  {
    id: 'SKE',
    name: 'Shinoda',
    type: 'VOR-DME',
    frequency: '112.30',
    latitude: 34.49190139770508,
    longitude: 135.447998046875,
    elevation_ft: 244,
    associated_airport: 'RJBB'
  },
  {
    id: 'TME',
    name: 'Tomo',
    type: 'VOR-DME',
    frequency: '116.40',
    latitude: 34.280399322509766,
    longitude: 135.00599670410156,
    elevation_ft: 425,
    associated_airport: 'RJBB'
  },
  {
    id: 'YOE',
    name: 'Yao',
    type: 'VOR-DME',
    frequency: '114.60',
    latitude: 34.5984992980957,
    longitude: 135.593994140625,
    elevation_ft: 101,
    associated_airport: 'RJOY'
  },

  // NDBs (Non-Directional Beacons)
  {
    id: 'KN',
    name: 'Kansai',
    type: 'NDB',
    frequency: '346',
    latitude: 34.49509811401367,
    longitude: 135.34500122070312,
    elevation_ft: null,
    associated_airport: 'RJBB'
  },
  {
    id: 'OW',
    name: 'Itami',
    type: 'NDB',
    frequency: '211',
    latitude: 34.80550003051758,
    longitude: 135.4040069580078,
    elevation_ft: null,
    associated_airport: 'RJOO'
  },
  {
    id: 'RK',
    name: 'Osaka',
    type: 'NDB',
    frequency: '340',
    latitude: 34.686500549316406,
    longitude: 135.55099487304688,
    elevation_ft: null,
    associated_airport: 'RJOO'
  },
  {
    id: 'SK',
    name: 'Shinoda',
    type: 'NDB',
    frequency: '219',
    latitude: 34.49129867553711,
    longitude: 135.44400024414062,
    elevation_ft: null,
    associated_airport: 'RJOY'
  },
  {
    id: 'CU',
    name: 'Otsu',
    type: 'NDB',
    frequency: '368',
    latitude: 35.05030059814453,
    longitude: 135.87100219726562,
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
