/**
 * Vercel Serverless Function - Flight Data Proxy
 *
 * Fetches flight data from adsb.fi or adsb.lol with Skywayz enrichment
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

const radiusPath = `lat/${KANSAI_CENTER.lat}/lon/${KANSAI_CENTER.lon}/dist/${SEARCH_RADIUS}`;
const feeds = [
  { name: 'adsb.fi', url: `https://opendata.adsb.fi/api/v3/${radiusPath}` },
  { name: 'adsb.lol', url: `https://api.adsb.lol/v2/${radiusPath}` }
];
const headers = {
  'User-Agent': 'OsakaSkyWatch/2.0 (+https://osaka-sky-watch.vercel.app/)',
  'Accept': 'application/json'
};

/**
 * Fetch enrichment data from Skywayz API
 * Returns a Map of hexident -> aircraft metadata for quick lookup
 */
async function fetchSkywayzData() {
  const url = `https://suite.skywayz.id/_api/avgs_map.pl?xtrafeed=1&lat_min=${SKYWAYZ_BOUNDS.lat_min}&lon_min=${SKYWAYZ_BOUNDS.lon_min}&lat_max=${SKYWAYZ_BOUNDS.lat_max}&lon_max=${SKYWAYZ_BOUNDS.lon_max}`;

  try {
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(1500) });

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

    return enrichmentMap;
  } catch (error) {
    console.log('Skywayz API unavailable:', error.message);
    return new Map();
  }
}

// Both sources use the same ADS-B fields. Preserve observation times so that
// repeated positions are distinguishable from new reports.
function convertSnapshot(data, enrichmentMap) {
  if (!Array.isArray(data.ac) || !Number.isFinite(data.now) ||
      Math.abs(Date.now() - data.now) > 60000) {
    throw new Error('Invalid or outdated flight snapshot');
  }

  const time = Math.floor(data.now / 1000);
  const states = data.ac.filter(a =>
    a.hex && Number.isFinite(a.lat) && Number.isFinite(a.lon)
  ).map(aircraft => {
    const enrichment = enrichmentMap.get(aircraft.hex.toUpperCase()) || {};
    const positionTime = Math.floor(data.now / 1000 - (aircraft.seen_pos ?? aircraft.seen ?? 0));
    const lastContact = Math.floor(data.now / 1000 - (aircraft.seen ?? 0));
    const ground = aircraft.alt_baro === 'ground';

    // Keep the OpenSky state array and metric units used by the frontend.
    return [
      aircraft.hex.toLowerCase(),
      aircraft.flight?.trim() || aircraft.r || '',
      'Unknown',
      positionTime,
      lastContact,
      aircraft.lon,
      aircraft.lat,
      ground ? 0 : (Number.isFinite(aircraft.alt_baro) ? aircraft.alt_baro * 0.3048 : null),
      ground,
      Number.isFinite(aircraft.gs) ? aircraft.gs * 0.514444 : null,
      aircraft.track ?? aircraft.true_heading ?? null,
      Number.isFinite(aircraft.baro_rate) ? aircraft.baro_rate * 0.00508 : null,
      null,
      Number.isFinite(aircraft.alt_geom) ? aircraft.alt_geom * 0.3048 : null,
      aircraft.squawk || null,
      Boolean(aircraft.spi),
      0,
      enrichment.registration || aircraft.r || null,
      enrichment.airlineName || aircraft.ownOp || null,
      enrichment.airlineIcao || null,
      enrichment.aircraftType || aircraft.t || null,
      enrichment.aircraftDesc || aircraft.desc || null
    ];
  });

  return { time, states };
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

  const enrichment = fetchSkywayzData();
  for (const feed of feeds) {
    if (feed.retryAt > Date.now()) continue;
    try {
      const response = await fetch(feed.url, { headers, signal: AbortSignal.timeout(3000) });
      if (response.status === 429) {
        const seconds = Number(response.headers.get('Retry-After')) || 60;
        feed.retryAt = Date.now() + seconds * 1000;
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const snapshot = convertSnapshot(await response.json(), await enrichment);

      // Share one snapshot across visitors, but refresh it before the next poll.
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=2, must-revalidate');
      return res.status(200).json({ ...snapshot, source: feed.name });
    } catch (error) {
      console.warn(`${feed.name} unavailable:`, error.message);
    }
  }

  res.setHeader('Cache-Control', 'no-store');
  return res.status(503).json({ error: 'Flight data unavailable' });
}
