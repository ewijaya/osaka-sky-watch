/**
 * api.js
 *
 * OpenSky Network API integration
 * Supports both Basic Auth (username/password) and OAuth2 (client_id/client_secret)
 *
 * OpenSky API Documentation: https://openskynetwork.github.io/opensky-api/
 */

import { KIX_BOUNDS, API_CONFIG } from './constants';

// Token cache for OAuth2
let tokenCache = {
  accessToken: null,
  expiresAt: 0
};

/**
 * Gets authentication header - tries Basic Auth first, then OAuth2
 *
 * @returns {Promise<string|null>} Auth header value or null if no credentials
 */
export const getAuthHeader = async () => {
  // Try Basic Auth first (username/password)
  const username = import.meta.env.VITE_OPENSKY_USERNAME;
  const password = import.meta.env.VITE_OPENSKY_PASSWORD;

  if (username && password) {
    const credentials = btoa(`${username}:${password}`);
    return `Basic ${credentials}`;
  }

  // Try OAuth2 (client_id/client_secret)
  const clientId = import.meta.env.VITE_OPENSKY_CLIENT_ID;
  const clientSecret = import.meta.env.VITE_OPENSKY_CLIENT_SECRET;

  if (clientId && clientSecret) {
    // Check if we have a valid cached token
    const now = Date.now();
    if (tokenCache.accessToken && now < tokenCache.expiresAt) {
      return `Bearer ${tokenCache.accessToken}`;
    }

    try {
      const tokenUrl = 'https://opensky-network.org/auth/token';
      const response = await fetch(tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: clientId,
          client_secret: clientSecret,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const expiresIn = data.expires_in || 1800;
        tokenCache = {
          accessToken: data.access_token,
          expiresAt: now + (expiresIn - (API_CONFIG.tokenExpiryBuffer || 60)) * 1000
        };
        return `Bearer ${tokenCache.accessToken}`;
      }
    } catch (error) {
      console.error('OAuth2 token fetch failed:', error);
    }
  }

  console.log('No OpenSky credentials found, using anonymous access');
  return null;
};

/**
 * Fetches flight data from OpenSky Network API
 * Returns aircraft within the KIX bounding box
 *
 * @returns {Promise<Object>} API response with time and states array
 * @throws {Error} On network failure or API error
 */
export const fetchFlightData = async () => {
  // Get auth header (Basic or Bearer, or null for anonymous)
  const authHeader = await getAuthHeader();

  // Build URL with bounding box parameters
  const url = new URL('https://opensky-network.org/api/states/all');
  url.searchParams.append('lamin', KIX_BOUNDS.lamin);
  url.searchParams.append('lamax', KIX_BOUNDS.lamax);
  url.searchParams.append('lomin', KIX_BOUNDS.lomin);
  url.searchParams.append('lomax', KIX_BOUNDS.lomax);

  // Build headers
  const headers = {};
  if (authHeader) {
    headers['Authorization'] = authHeader;
  }

  const response = await fetch(url.toString(), { headers });

  // Handle rate limiting
  if (response.status === 429) {
    const error = new Error('RATE_LIMITED');
    error.status = 429;
    throw error;
  }

  // Handle authentication errors
  if (response.status === 401 || response.status === 403) {
    // Clear cached token
    tokenCache = { accessToken: null, expiresAt: 0 };
    console.warn('Authentication failed, falling back to anonymous access');

    // Retry without auth
    const retryResponse = await fetch(url.toString());
    if (!retryResponse.ok) {
      throw new Error(`API Error: ${retryResponse.status}`);
    }
    return retryResponse.json();
  }

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json();
};

/**
 * Parses raw OpenSky API state array into structured object
 *
 * State array indices (from OpenSky API docs):
 * [0]  icao24         - Unique ICAO 24-bit address (hex string)
 * [1]  callsign       - Callsign (8 chars, may have trailing spaces)
 * [2]  origin_country - Country of registration
 * [3]  time_position  - Unix timestamp of last position update
 * [4]  last_contact   - Unix timestamp of last contact
 * [5]  longitude      - WGS-84 longitude in degrees
 * [6]  latitude       - WGS-84 latitude in degrees
 * [7]  baro_altitude  - Barometric altitude in meters
 * [8]  on_ground      - Boolean, true if on ground
 * [9]  velocity       - Ground speed in m/s
 * [10] true_track     - Heading in degrees (0 = North)
 * [11] vertical_rate  - Vertical rate in m/s
 * [12] sensors        - Array of sensor IDs
 * [13] geo_altitude   - Geometric altitude in meters
 * [14] squawk         - Transponder code (string)
 * [15] spi            - Special position indicator
 * [16] position_source - Source of position (0=ADS-B, 1=ASTERIX, 2=MLAT)
 *
 * @param {Array} state - Raw state array from API
 * @returns {Object} Structured flight object
 */
export const parseFlightState = (state) => {
  return {
    icao24: state[0],
    callsign: state[1] ? state[1].trim() : null,
    originCountry: state[2],
    timePosition: state[3],
    lastContact: state[4],
    longitude: state[5],
    latitude: state[6],
    baroAltitude: state[7],
    onGround: state[8],
    velocity: state[9],
    trueTrack: state[10],
    verticalRate: state[11],
    sensors: state[12],
    geoAltitude: state[13],
    squawk: state[14],
    spi: state[15],
    positionSource: state[16]
  };
};

/**
 * Processes raw API response into usable flight data
 * Filters out invalid entries (missing position data)
 *
 * @param {Object} response - Raw API response with time and states
 * @returns {Object} Processed response with parsed flights
 */
export const processFlightData = (response) => {
  if (!response || !response.states) {
    return {
      time: response?.time || Math.floor(Date.now() / 1000),
      flights: []
    };
  }

  // Parse each state and filter out invalid ones
  const flights = response.states
    .map(parseFlightState)
    .filter(flight => {
      // Must have valid position data
      if (flight.latitude === null || flight.longitude === null) {
        return false;
      }
      return true;
    });

  return {
    time: response.time,
    flights
  };
};

/**
 * Determines if a flight is arriving or departing from KIX
 * Based on heading and position relative to the airport
 *
 * This is a simplified heuristic since OpenSky doesn't provide
 * origin/destination directly (that requires FlightAware/Flightradar24)
 *
 * @param {Object} flight - Parsed flight object
 * @returns {string} 'arriving', 'departing', or 'transiting'
 */
export const determineFlightDirection = (flight) => {
  // KIX runways are oriented roughly 06/24 (60° and 240°)
  // Arrivals typically come from various directions and align with runway
  // Departures head away from runway
  const heading = flight.trueTrack;
  const altitude = flight.baroAltitude;
  const verticalRate = flight.verticalRate;

  // On ground = could be either (parked, taxiing)
  if (flight.onGround) {
    return 'ground';
  }

  // Low altitude and descending = likely arriving
  if (altitude !== null && altitude < 3000 && verticalRate < -1) {
    return 'arriving';
  }

  // Low altitude and climbing = likely departing
  if (altitude !== null && altitude < 3000 && verticalRate > 1) {
    return 'departing';
  }

  // Higher altitude = transiting or en-route
  return 'transiting';
};
