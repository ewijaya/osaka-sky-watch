/**
 * Vercel Serverless Function - Flight Data Proxy
 *
 * Proxies requests to OpenSky Network API with authentication
 * This runs server-side, avoiding CORS issues
 */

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

    // Try Basic Auth first (username/password)
    const username = process.env.VITE_OPENSKY_USERNAME;
    const password = process.env.VITE_OPENSKY_PASSWORD;

    if (username && password) {
      const credentials = Buffer.from(`${username}:${password}`).toString('base64');
      headers['Authorization'] = `Basic ${credentials}`;
      console.log('Using Basic Auth for user:', username);
    } else {
      // Try OAuth2 (client_id/client_secret)
      const clientId = process.env.VITE_OPENSKY_CLIENT_ID;
      const clientSecret = process.env.VITE_OPENSKY_CLIENT_SECRET;

      if (clientId && clientSecret) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 5000);

          const tokenResponse = await fetch('https://opensky-network.org/auth/token', {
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
            signal: controller.signal
          });
          clearTimeout(timeoutId);

          if (tokenResponse.ok) {
            const tokenData = await tokenResponse.json();
            headers['Authorization'] = `Bearer ${tokenData.access_token}`;
            console.log('Using OAuth2 Bearer token');
          }
        } catch (tokenError) {
          console.error('OAuth2 token fetch failed:', tokenError.message);
        }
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

    // Handle timeout specifically
    if (error.name === 'AbortError') {
      return res.status(504).json({
        error: 'TIMEOUT',
        message: 'OpenSky API request timed out'
      });
    }

    return res.status(500).json({
      error: 'PROXY_ERROR',
      message: error.message
    });
  }
}
