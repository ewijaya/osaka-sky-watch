/**
 * api.js
 *
 * OpenSky Network API integration via serverless proxy
 * The proxy handles authentication server-side to avoid CORS issues
 *
 * OpenSky API Documentation: https://openskynetwork.github.io/opensky-api/
 */

/**
 * Fetches flight data via the serverless proxy
 * The proxy handles authentication and returns data from OpenSky API
 *
 * @returns {Promise<Object>} API response with time and states array
 * @throws {Error} On network failure or API error
 */
export const fetchFlightData = async () => {
  const response = await fetch('/api/flights');

  // Handle rate limiting
  if (response.status === 429) {
    const error = new Error('RATE_LIMITED');
    error.status = 429;
    throw error;
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `API Error: ${response.status}`);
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
 * Extended fields (from Skywayz enrichment):
 * [17] registration   - Aircraft registration (e.g., "JA220A")
 * [18] airlineName    - Full airline name (e.g., "All Nippon Airways")
 * [19] airlineIcao    - Airline ICAO code (e.g., "ANA")
 * [20] aircraftType   - Aircraft type code (e.g., "A20N")
 * [21] aircraftDesc   - Aircraft description (e.g., "Airbus A320 271NSL")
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
    positionSource: state[16],
    // Extended fields from Skywayz enrichment
    registration: state[17] || null,
    airlineName: state[18] || null,
    airlineIcao: state[19] || null,
    aircraftType: state[20] || null,
    aircraftDesc: state[21] || null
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
