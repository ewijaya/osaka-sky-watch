/**
 * Vercel Serverless Function - Vessel Data Proxy
 *
 * Provides marine vessel data for Osaka Bay area
 * Uses simulated AIS data representing realistic Osaka Bay traffic
 * Can be extended to fetch from real AIS data sources (e.g., AISStream.io)
 */

// Osaka Bay center (between Port of Osaka and Port of Kobe)
const OSAKA_BAY_CENTER = { lat: 34.60, lon: 135.15 };

// Vessel types matching AIS ship type codes
const VESSEL_TYPES = {
  CARGO: 'cargo',
  TANKER: 'tanker',
  CONTAINER: 'container',
  PASSENGER: 'passenger',
  FISHING: 'fishing',
  TUG: 'tug',
  SAILING: 'sailing',
  BULK: 'bulk'
};

/**
 * Generate realistic sample vessel data for Osaka Bay
 * Simulates actual vessel traffic patterns in the area
 */
function generateVesselData() {
  const now = Math.floor(Date.now() / 1000);

  // Add slight random variation to positions each call
  const jitter = () => (Math.random() - 0.5) * 0.005;

  const vessels = [
    // Large container ships near KIX island / Sakai-Senboku
    {
      mmsi: '431000001',
      name: 'SAKURA MARU',
      callsign: 'JD3456',
      vesselType: VESSEL_TYPES.CONTAINER,
      lat: 34.42 + jitter(),
      lon: 135.20 + jitter(),
      speed: 8.5,
      course: 45,
      heading: 48,
      length: 294,
      width: 32,
      draft: 12.5,
      destination: 'JPOSA',
      flag: 'JP',
      status: 0 // Under way using engine
    },
    // Tanker heading into Sakai-Senboku port
    {
      mmsi: '431000002',
      name: 'OSAKA SPIRIT',
      callsign: 'JG7890',
      vesselType: VESSEL_TYPES.TANKER,
      lat: 34.48 + jitter(),
      lon: 135.15 + jitter(),
      speed: 6.2,
      course: 350,
      heading: 352,
      length: 183,
      width: 27,
      draft: 9.8,
      destination: 'JPSKB',
      flag: 'JP',
      status: 0
    },
    // Cargo ship approaching Kobe
    {
      mmsi: '352000001',
      name: 'PACIFIC VOYAGER',
      callsign: 'HP1234',
      vesselType: VESSEL_TYPES.CARGO,
      lat: 34.62 + jitter(),
      lon: 135.08 + jitter(),
      speed: 11.3,
      course: 30,
      heading: 32,
      length: 189,
      width: 28,
      draft: 8.5,
      destination: 'JPUKB',
      flag: 'PA',
      status: 0
    },
    // Passenger ferry (Kobe-Awaji route area)
    {
      mmsi: '431000003',
      name: 'JUMBO FERRY II',
      callsign: 'JF5678',
      vesselType: VESSEL_TYPES.PASSENGER,
      lat: 34.58 + jitter(),
      lon: 135.22 + jitter(),
      speed: 14.8,
      course: 200,
      heading: 198,
      length: 130,
      width: 22,
      draft: 5.2,
      destination: 'JPOSA',
      flag: 'JP',
      status: 0
    },
    // Bulk carrier at anchor in Osaka Bay
    {
      mmsi: '538000001',
      name: 'GOLDEN HARVEST',
      callsign: 'V7A001',
      vesselType: VESSEL_TYPES.BULK,
      lat: 34.55 + jitter() * 0.2,
      lon: 135.18 + jitter() * 0.2,
      speed: 0.0,
      course: 180,
      heading: 175,
      length: 225,
      width: 32,
      draft: 14.2,
      destination: 'JPOSA',
      flag: 'MH',
      status: 1 // At anchor
    },
    // Fishing boat near Awaji Island
    {
      mmsi: '431000004',
      name: 'HAYABUSA MARU',
      callsign: 'JQ2345',
      vesselType: VESSEL_TYPES.FISHING,
      lat: 34.50 + jitter(),
      lon: 135.02 + jitter(),
      speed: 3.2,
      course: 120,
      heading: 115,
      length: 24,
      width: 6,
      draft: 2.8,
      destination: '',
      flag: 'JP',
      status: 7 // Engaged in fishing
    },
    // Tugboat in Osaka Port
    {
      mmsi: '431000005',
      name: 'NANIWA TUG 3',
      callsign: 'JT0001',
      vesselType: VESSEL_TYPES.TUG,
      lat: 34.65 + jitter(),
      lon: 135.42 + jitter(),
      speed: 5.1,
      course: 270,
      heading: 268,
      length: 35,
      width: 10,
      draft: 4.0,
      destination: 'JPOSA',
      flag: 'JP',
      status: 0
    },
    // Sailboat in the bay
    {
      mmsi: '431000006',
      name: 'KAZE NO UTA',
      callsign: 'JS9876',
      vesselType: VESSEL_TYPES.SAILING,
      lat: 34.56 + jitter(),
      lon: 135.12 + jitter(),
      speed: 4.5,
      course: 90,
      heading: 85,
      length: 12,
      width: 4,
      draft: 1.8,
      destination: '',
      flag: 'JP',
      status: 8 // Under way sailing
    },
    // Large tanker transiting Osaka Bay
    {
      mmsi: '636000001',
      name: 'ARABIAN SEA',
      callsign: 'D5AB01',
      vesselType: VESSEL_TYPES.TANKER,
      lat: 34.45 + jitter(),
      lon: 135.05 + jitter(),
      speed: 12.1,
      course: 60,
      heading: 62,
      length: 330,
      width: 60,
      draft: 20.5,
      destination: 'JPSKB',
      flag: 'LR',
      status: 0
    },
    // Container ship departing Kobe
    {
      mmsi: '477000001',
      name: 'EVER FORTUNE',
      callsign: 'VRBC1',
      vesselType: VESSEL_TYPES.CONTAINER,
      lat: 34.64 + jitter(),
      lon: 135.18 + jitter(),
      speed: 10.2,
      course: 210,
      heading: 212,
      length: 334,
      width: 42,
      draft: 14.0,
      destination: 'SGSIN',
      flag: 'HK',
      status: 0
    },
    // Cargo ship moored at Osaka Port
    {
      mmsi: '441000001',
      name: 'BUSAN EXPRESS',
      callsign: 'HL5001',
      vesselType: VESSEL_TYPES.CARGO,
      lat: 34.66 + jitter() * 0.1,
      lon: 135.40 + jitter() * 0.1,
      speed: 0.0,
      course: 0,
      heading: 90,
      length: 148,
      width: 23,
      draft: 7.5,
      destination: 'JPOSA',
      flag: 'KR',
      status: 5 // Moored
    },
    // Passenger ship (cruise) near Tempozan
    {
      mmsi: '311000001',
      name: 'DIAMOND PRINCESS',
      callsign: 'C6QG9',
      vesselType: VESSEL_TYPES.PASSENGER,
      lat: 34.655 + jitter() * 0.1,
      lon: 135.43 + jitter() * 0.1,
      speed: 0.0,
      course: 0,
      heading: 270,
      length: 290,
      width: 37,
      draft: 8.5,
      destination: 'JPOSA',
      flag: 'BS',
      status: 5 // Moored
    },
    // Fishing boat returning to port
    {
      mmsi: '431000007',
      name: 'TAIYO MARU',
      callsign: 'JQ6789',
      vesselType: VESSEL_TYPES.FISHING,
      lat: 34.52 + jitter(),
      lon: 135.28 + jitter(),
      speed: 7.8,
      course: 10,
      heading: 12,
      length: 28,
      width: 7,
      draft: 3.0,
      destination: 'JPOSA',
      flag: 'JP',
      status: 0
    },
    // Bulk carrier entering from south
    {
      mmsi: '256000001',
      name: 'MEDITERRANEAN SUN',
      callsign: '9HA001',
      vesselType: VESSEL_TYPES.BULK,
      lat: 34.38 + jitter(),
      lon: 135.10 + jitter(),
      speed: 9.5,
      course: 35,
      heading: 37,
      length: 199,
      width: 32,
      draft: 11.0,
      destination: 'JPUKB',
      flag: 'MT',
      status: 0
    }
  ];

  // Convert to state array format (similar to flight data)
  const states = vessels.map(v => [
    v.mmsi,           // [0] MMSI
    v.name,           // [1] Vessel name
    v.callsign,       // [2] Call sign
    v.vesselType,     // [3] Vessel type
    v.flag,           // [4] Flag country code
    now,              // [5] Timestamp
    v.lon,            // [6] Longitude
    v.lat,            // [7] Latitude
    v.speed,          // [8] Speed over ground (knots)
    v.course,         // [9] Course over ground (degrees)
    v.heading,        // [10] True heading (degrees)
    v.status,         // [11] Navigation status
    v.length,         // [12] Length (meters)
    v.width,          // [13] Width (meters)
    v.draft,          // [14] Draft (meters)
    v.destination     // [15] Destination port code
  ]);

  return {
    time: now,
    states,
    _source: 'sample'
  };
}

export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Return vessel data
  const data = generateVesselData();
  return res.status(200).json(data);
}
