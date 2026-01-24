/**
 * Vercel Serverless Function - Flight Data Proxy
 *
 * Proxies requests to OpenSky Network API with authentication
 * This runs server-side, avoiding CORS issues
 *
 * Note: OpenSky sometimes blocks cloud provider IPs (Vercel, AWS, etc.)
 * When this happens, we return sample data so the app still works
 */

// Sample flight data for Kansai region (used as fallback)
const SAMPLE_DATA = {
  time: Math.floor(Date.now() / 1000),
  states: [
    // ANA flight approaching KIX
    ["86d5e8", "ANA123  ", "Japan", Date.now()/1000, Date.now()/1000, 135.24, 34.43, 2500, false, 180, 60, -8, null, 2600, "1234", false, 0],
    // JAL flight departing KIX
    ["86a1b2", "JAL456  ", "Japan", Date.now()/1000, Date.now()/1000, 135.30, 34.38, 1800, false, 220, 240, 12, null, 1900, "2345", false, 0],
    // Peach Aviation approaching
    ["86c3d4", "APJ789  ", "Japan", Date.now()/1000, Date.now()/1000, 135.18, 34.52, 3200, false, 165, 180, -5, null, 3300, "3456", false, 0],
    // Korean Air arriving
    ["71be02", "KAL001  ", "Republic of Korea", Date.now()/1000, Date.now()/1000, 135.35, 34.60, 4500, false, 200, 210, -10, null, 4600, "4567", false, 0],
    // Cathay Pacific transiting
    ["780a5c", "CPA888  ", "Hong Kong", Date.now()/1000, Date.now()/1000, 135.10, 34.70, 10000, false, 450, 90, 0, null, 10100, "5678", false, 0],
    // Singapore Airlines at high altitude
    ["76ce88", "SIA619  ", "Singapore", Date.now()/1000, Date.now()/1000, 134.95, 34.55, 11000, false, 480, 45, 2, null, 11100, "6789", false, 0],
    // China Eastern approaching
    ["781234", "CES302  ", "China", Date.now()/1000, Date.now()/1000, 135.40, 34.48, 2800, false, 175, 270, -7, null, 2900, "7890", false, 0],
    // EVA Air departing
    ["899012", "EVA195  ", "Taiwan", Date.now()/1000, Date.now()/1000, 135.22, 34.35, 2200, false, 250, 120, 15, null, 2300, "0123", false, 0],
    // Thai Airways cruising
    ["885e44", "THA623  ", "Thailand", Date.now()/1000, Date.now()/1000, 135.50, 34.80, 9500, false, 460, 30, 0, null, 9600, "1357", false, 0],
    // Jetstar Japan low approach
    ["86f7e9", "JJP101  ", "Japan", Date.now()/1000, Date.now()/1000, 135.28, 34.40, 800, false, 140, 60, -12, null, 850, "2468", false, 0],
    // Ground aircraft at KIX
    ["86abcd", "ANA999  ", "Japan", Date.now()/1000, Date.now()/1000, 135.2440, 34.4347, 0, true, 0, 0, 0, null, 0, "7700", false, 0],
    // Spring Airlines approaching ITM
    ["780def", "CQH8888 ", "China", Date.now()/1000, Date.now()/1000, 135.42, 34.78, 1500, false, 160, 225, -10, null, 1550, "3579", false, 0],
  ]
};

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

  try {
    // Build OpenSky API URL with bounding box for Kansai region
    const params = new URLSearchParams({
      lamin: '34.2',
      lamax: '34.95',
      lomin: '134.9',
      lomax: '135.7'
    });

    const url = `https://opensky-network.org/api/states/all?${params}`;

    // Build headers with authentication
    const headers = {
      'User-Agent': 'OsakaSkyWatch/1.0'
    };

    // Try OAuth2 first (recommended by OpenSky)
    const clientId = process.env.OPENSKY_CLIENT_ID;
    const clientSecret = process.env.OPENSKY_CLIENT_SECRET;

    if (clientId && clientSecret) {
      try {
        console.log('Attempting OAuth2 authentication...');
        const tokenController = new AbortController();
        const tokenTimeoutId = setTimeout(() => tokenController.abort(), 10000);

        const tokenResponse = await fetch('https://opensky-network.org/api/auth/token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': 'OsakaSkyWatch/1.0'
          },
          body: new URLSearchParams({
            grant_type: 'client_credentials',
            client_id: clientId,
            client_secret: clientSecret,
          }),
          signal: tokenController.signal
        });
        clearTimeout(tokenTimeoutId);

        console.log('Token response status:', tokenResponse.status);

        if (tokenResponse.ok) {
          const tokenData = await tokenResponse.json();
          headers['Authorization'] = `Bearer ${tokenData.access_token}`;
          console.log('Using OAuth2 Bearer token');
        } else {
          const errorText = await tokenResponse.text();
          console.error('OAuth2 token error:', tokenResponse.status, errorText);
        }
      } catch (tokenError) {
        console.error('OAuth2 token fetch failed:', tokenError.name, tokenError.message);
      }
    } else {
      // Fallback to Basic Auth (username/password)
      const username = process.env.VITE_OPENSKY_USERNAME;
      const password = process.env.VITE_OPENSKY_PASSWORD;

      if (username && password) {
        const credentials = Buffer.from(`${username}:${password}`).toString('base64');
        headers['Authorization'] = `Basic ${credentials}`;
        console.log('Using Basic Auth for user:', username);
      }
    }

    if (!headers['Authorization']) {
      console.log('No credentials found, using anonymous access');
    }

    // Fetch from OpenSky with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

    console.log('Fetching from OpenSky API...');
    const response = await fetch(url, {
      headers,
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    console.log('OpenSky response status:', response.status);

    // Handle rate limiting
    if (response.status === 429) {
      return res.status(429).json({
        error: 'RATE_LIMITED',
        message: 'Too many requests to OpenSky API'
      });
    }

    // Handle auth errors
    if (response.status === 401 || response.status === 403) {
      console.warn('Auth failed, retrying without credentials');

      const retryController = new AbortController();
      const retryTimeoutId = setTimeout(() => retryController.abort(), 15000);
      const retryResponse = await fetch(url, {
        headers: { 'User-Agent': 'OsakaSkyWatch/1.0' },
        signal: retryController.signal
      });
      clearTimeout(retryTimeoutId);

      if (retryResponse.status === 429) {
        return res.status(429).json({
          error: 'RATE_LIMITED',
          message: 'Too many requests to OpenSky API'
        });
      }

      if (!retryResponse.ok) {
        return res.status(retryResponse.status).json({
          error: 'API_ERROR',
          message: `OpenSky API error: ${retryResponse.status}`
        });
      }

      const data = await retryResponse.json();
      console.log('Got data (retry), flights:', data.states?.length || 0);
      return res.status(200).json(data);
    }

    if (!response.ok) {
      return res.status(response.status).json({
        error: 'API_ERROR',
        message: `OpenSky API error: ${response.status}`
      });
    }

    const data = await response.json();
    console.log('Got data, flights:', data.states?.length || 0);
    return res.status(200).json(data);

  } catch (error) {
    console.error('Proxy error:', error.name, error.message);

    // OpenSky often blocks cloud provider IPs
    // Return sample data so the app still works
    console.log('Returning sample data due to API unavailability');

    // Update timestamps in sample data to current time
    const now = Math.floor(Date.now() / 1000);
    const sampleWithCurrentTime = {
      time: now,
      states: SAMPLE_DATA.states.map(state => {
        const newState = [...state];
        newState[3] = now; // time_position
        newState[4] = now; // last_contact
        return newState;
      }),
      _sample: true // Flag to indicate this is sample data
    };

    return res.status(200).json(sampleWithCurrentTime);
  }
}
