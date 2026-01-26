/**
 * Vercel Serverless Function - Flight Data Proxy
 *
 * Fetches flight data from Airplanes.live (primary) with Skywayz enrichment
 * This runs server-side, avoiding CORS issues
 */

// Kansai region center (between KIX, ITM, and UKB airports)
const KANSAI_CENTER = { lat: 34.55, lon: 135.30 };
const SEARCH_RADIUS = 50; // nautical miles

// Skywayz API bounding box for Kansai region
const SKYWAYZ_BOUNDS = {
  lat_min: 34.03211976741971,
  lon_min: 134.08371575979572,
  lat_max: 34.97031891886021,
  lon_max: 136.28098138479572
};

// Sample flight data for Kansai region (used as last resort fallback)
const SAMPLE_DATA = {
  time: Math.floor(Date.now() / 1000),
  states: [
    ["86d5e8", "ANA123  ", "Japan", Date.now()/1000, Date.now()/1000, 135.24, 34.43, 2500, false, 180, 60, -8, null, 2600, "1234", false, 0],
    ["86a1b2", "JAL456  ", "Japan", Date.now()/1000, Date.now()/1000, 135.30, 34.38, 1800, false, 220, 240, 12, null, 1900, "2345", false, 0],
    ["86c3d4", "APJ789  ", "Japan", Date.now()/1000, Date.now()/1000, 135.18, 34.52, 3200, false, 165, 180, -5, null, 3300, "3456", false, 0],
    ["71be02", "KAL001  ", "Republic of Korea", Date.now()/1000, Date.now()/1000, 135.35, 34.60, 4500, false, 200, 210, -10, null, 4600, "4567", false, 0],
    ["780a5c", "CPA888  ", "Hong Kong", Date.now()/1000, Date.now()/1000, 135.10, 34.70, 10000, false, 450, 90, 0, null, 10100, "5678", false, 0],
    ["76ce88", "SIA619  ", "Singapore", Date.now()/1000, Date.now()/1000, 134.95, 34.55, 11000, false, 480, 45, 2, null, 11100, "6789", false, 0],
    ["781234", "CES302  ", "China", Date.now()/1000, Date.now()/1000, 135.40, 34.48, 2800, false, 175, 270, -7, null, 2900, "7890", false, 0],
    ["899012", "EVA195  ", "Taiwan", Date.now()/1000, Date.now()/1000, 135.22, 34.35, 2200, false, 250, 120, 15, null, 2300, "0123", false, 0],
    ["885e44", "THA623  ", "Thailand", Date.now()/1000, Date.now()/1000, 135.50, 34.80, 9500, false, 460, 30, 0, null, 9600, "1357", false, 0],
    ["86f7e9", "JJP101  ", "Japan", Date.now()/1000, Date.now()/1000, 135.28, 34.40, 800, false, 140, 60, -12, null, 850, "2468", false, 0],
    ["86abcd", "ANA999  ", "Japan", Date.now()/1000, Date.now()/1000, 135.2440, 34.4347, 0, true, 0, 0, 0, null, 0, "7700", false, 0],
    ["780def", "CQH8888 ", "China", Date.now()/1000, Date.now()/1000, 135.42, 34.78, 1500, false, 160, 225, -10, null, 1550, "3579", false, 0],
  ]
};

/**
 * Fetch enrichment data from Skywayz API
 * Returns a Map of hexident -> aircraft metadata for quick lookup
 */
async function fetchSkywayzData() {
  const url = `https://suite.skywayz.id/_api/avgs_map.pl?xtrafeed=1&lat_min=${SKYWAYZ_BOUNDS.lat_min}&lon_min=${SKYWAYZ_BOUNDS.lon_min}&lat_max=${SKYWAYZ_BOUNDS.lat_max}&lon_max=${SKYWAYZ_BOUNDS.lon_max}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 second timeout

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json'
      },
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      console.log('Skywayz API returned status:', response.status);
      return new Map();
    }

    const data = await response.json();

    // Create lookup map by hexident (ICAO address)
    const enrichmentMap = new Map();
    if (Array.isArray(data)) {
      data.forEach(aircraft => {
        if (aircraft.hexident) {
          enrichmentMap.set(aircraft.hexident.toUpperCase(), {
            registration: aircraft.rego || null,
            airlineName: aircraft.aoc || null,
            airlineIcao: aircraft.icao !== '-' ? aircraft.icao : null,
            aircraftType: aircraft.acmodel || null,
            aircraftDesc: aircraft.acdetail || null
          });
        }
      });
    }

    console.log('Skywayz enrichment loaded:', enrichmentMap.size, 'aircraft');
    return enrichmentMap;
  } catch (error) {
    console.log('Skywayz API unavailable:', error.message);
    return new Map();
  }
}

/**
 * Convert Airplanes.live format to OpenSky format
 * This allows the frontend to use the same parsing logic
 *
 * @param {Object} data - Airplanes.live response
 * @param {Map} enrichmentMap - Optional Skywayz enrichment data
 */
function convertAirplanesLiveToOpenSky(data, enrichmentMap = new Map()) {
  if (!data.ac || !Array.isArray(data.ac)) {
    return { time: Math.floor(Date.now() / 1000), states: [] };
  }

  const states = data.ac.map(aircraft => {
    const hex = (aircraft.hex || '').toUpperCase();
    const enrichment = enrichmentMap.get(hex) || {};

    // Map Airplanes.live fields to OpenSky state array format
    // OpenSky: [icao24, callsign, origin_country, time_position, last_contact,
    //           longitude, latitude, baro_altitude, on_ground, velocity,
    //           true_track, vertical_rate, sensors, geo_altitude, squawk, spi, position_source,
    //           registration, airlineName, airlineIcao, aircraftType, aircraftDesc]
    return [
      aircraft.hex || '',                           // [0] icao24
      aircraft.flight || aircraft.r || '',          // [1] callsign (flight or registration)
      aircraft.dbFlags ? 'Unknown' : 'Unknown',     // [2] origin_country (not provided)
      Math.floor(Date.now() / 1000),                // [3] time_position
      Math.floor(Date.now() / 1000),                // [4] last_contact
      aircraft.lon,                                  // [5] longitude
      aircraft.lat,                                  // [6] latitude
      aircraft.alt_baro === 'ground' ? 0 : (aircraft.alt_baro * 0.3048) || null, // [7] baro_altitude (ft to m)
      aircraft.alt_baro === 'ground',               // [8] on_ground
      (aircraft.gs * 0.514444) || null,             // [9] velocity (knots to m/s)
      aircraft.track || null,                       // [10] true_track
      (aircraft.baro_rate * 0.00508) || null,       // [11] vertical_rate (ft/min to m/s)
      null,                                          // [12] sensors
      aircraft.alt_geom ? (aircraft.alt_geom * 0.3048) : null, // [13] geo_altitude (ft to m)
      aircraft.squawk || null,                      // [14] squawk
      false,                                         // [15] spi
      0,                                             // [16] position_source
      // Extended fields from Skywayz enrichment
      enrichment.registration || aircraft.r || null, // [17] registration
      enrichment.airlineName || null,                // [18] airline name
      enrichment.airlineIcao || null,                // [19] airline ICAO code
      enrichment.aircraftType || aircraft.t || null, // [20] aircraft type code
      enrichment.aircraftDesc || null                // [21] aircraft description
    ];
  }).filter(state => state[5] != null && state[6] != null); // Filter out entries without position

  return {
    time: Math.floor(Date.now() / 1000),
    states
  };
}

export default async function handler(req, res) {
  // Set CORS headers for the response
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Only allow GET
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // ===========================================
  // Fetch from both Airplanes.live and Skywayz in parallel
  // Airplanes.live = primary flight data
  // Skywayz = enrichment (airline, aircraft type, registration)
  // ===========================================
  const airplanesUrl = `https://api.airplanes.live/v2/point/${KANSAI_CENTER.lat}/${KANSAI_CENTER.lon}/${SEARCH_RADIUS}`;
  const MAX_RETRIES = 2;

  // Start Skywayz fetch in parallel (non-blocking enrichment)
  const skywayzPromise = fetchSkywayzData();

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`Fetching from Airplanes.live (attempt ${attempt}/${MAX_RETRIES})...`);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000); // 12 second timeout

      const response = await fetch(airplanesUrl, {
        headers: { 'User-Agent': 'OsakaSkyWatch/1.0' },
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();

        // Wait for Skywayz enrichment (with timeout fallback)
        let enrichmentMap = new Map();
        try {
          enrichmentMap = await Promise.race([
            skywayzPromise,
            new Promise(resolve => setTimeout(() => resolve(new Map()), 3000)) // 3s max wait
          ]);
        } catch (e) {
          console.log('Skywayz enrichment skipped:', e.message);
        }

        const converted = convertAirplanesLiveToOpenSky(data, enrichmentMap);
        console.log('Airplanes.live success, flights:', converted.states?.length || 0, 'enriched:', enrichmentMap.size);
        return res.status(200).json(converted);
      }

      console.log('Airplanes.live failed with status:', response.status);
    } catch (error) {
      console.error(`Airplanes.live attempt ${attempt} error:`, error.name, error.message);

      // If not the last attempt, wait briefly before retrying
      if (attempt < MAX_RETRIES) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  }

  // ===========================================
  // Fallback: return sample data
  // ===========================================
  console.log('API unavailable, returning sample data');

  const now = Math.floor(Date.now() / 1000);
  const sampleWithCurrentTime = {
    time: now,
    states: SAMPLE_DATA.states.map(state => {
      const newState = [...state];
      newState[3] = now;
      newState[4] = now;
      return newState;
    }),
    _sample: true
  };

  return res.status(200).json(sampleWithCurrentTime);
}
