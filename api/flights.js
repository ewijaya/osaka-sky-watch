/**
 * Vercel Serverless Function - Flight Data Proxy
 *
 * Fetches flight data from Airplanes.live (primary) or OpenSky (fallback)
 * This runs server-side, avoiding CORS issues
 */

// Kansai region center (between KIX, ITM, and UKB airports)
const KANSAI_CENTER = { lat: 34.55, lon: 135.30 };
const SEARCH_RADIUS = 50; // nautical miles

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
 * Convert Airplanes.live format to OpenSky format
 * This allows the frontend to use the same parsing logic
 */
function convertAirplanesLiveToOpenSky(data) {
  if (!data.ac || !Array.isArray(data.ac)) {
    return { time: Math.floor(Date.now() / 1000), states: [] };
  }

  const states = data.ac.map(aircraft => {
    // Map Airplanes.live fields to OpenSky state array format
    // OpenSky: [icao24, callsign, origin_country, time_position, last_contact,
    //           longitude, latitude, baro_altitude, on_ground, velocity,
    //           true_track, vertical_rate, sensors, geo_altitude, squawk, spi, position_source]
    return [
      aircraft.hex || '',                           // icao24
      aircraft.flight || aircraft.r || '',          // callsign (flight or registration)
      aircraft.dbFlags ? 'Unknown' : 'Unknown',     // origin_country (not provided)
      Math.floor(Date.now() / 1000),                // time_position
      Math.floor(Date.now() / 1000),                // last_contact
      aircraft.lon,                                  // longitude
      aircraft.lat,                                  // latitude
      aircraft.alt_baro === 'ground' ? 0 : (aircraft.alt_baro * 0.3048) || null, // baro_altitude (ft to m)
      aircraft.alt_baro === 'ground',               // on_ground
      (aircraft.gs * 0.514444) || null,             // velocity (knots to m/s)
      aircraft.track || null,                       // true_track
      (aircraft.baro_rate * 0.00508) || null,       // vertical_rate (ft/min to m/s)
      null,                                          // sensors
      aircraft.alt_geom ? (aircraft.alt_geom * 0.3048) : null, // geo_altitude (ft to m)
      aircraft.squawk || null,                      // squawk
      false,                                         // spi
      0                                              // position_source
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
  // Try Airplanes.live first (free, no auth, works with cloud IPs)
  // ===========================================
  try {
    const airplanesUrl = `https://api.airplanes.live/v2/point/${KANSAI_CENTER.lat}/${KANSAI_CENTER.lon}/${SEARCH_RADIUS}`;

    console.log('Fetching from Airplanes.live...');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(airplanesUrl, {
      headers: { 'User-Agent': 'OsakaSkyWatch/1.0' },
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      const converted = convertAirplanesLiveToOpenSky(data);
      console.log('Airplanes.live success, flights:', converted.states?.length || 0);
      return res.status(200).json(converted);
    }

    console.log('Airplanes.live failed with status:', response.status);
  } catch (airplanesError) {
    console.error('Airplanes.live error:', airplanesError.name, airplanesError.message);
  }

  // ===========================================
  // Fallback to OpenSky
  // ===========================================
  try {
    const params = new URLSearchParams({
      lamin: '34.2',
      lamax: '34.95',
      lomin: '134.9',
      lomax: '135.7'
    });
    const openskyUrl = `https://opensky-network.org/api/states/all?${params}`;

    console.log('Falling back to OpenSky API...');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(openskyUrl, {
      headers: { 'User-Agent': 'OsakaSkyWatch/1.0' },
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      console.log('OpenSky success, flights:', data.states?.length || 0);
      return res.status(200).json(data);
    }

    if (response.status === 429) {
      console.log('OpenSky rate limited');
    } else {
      console.log('OpenSky failed with status:', response.status);
    }
  } catch (openskyError) {
    console.error('OpenSky error:', openskyError.name, openskyError.message);
  }

  // ===========================================
  // Last resort: return sample data
  // ===========================================
  console.log('All APIs failed, returning sample data');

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
