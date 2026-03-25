/**
 * vesselApi.js
 *
 * API client for vessel data
 * Fetches marine vessel data from the serverless proxy
 */

/**
 * Fetches vessel data via the serverless proxy
 */
export const fetchVesselData = async () => {
  const response = await fetch('/api/vessels');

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
 * AIS Navigation Status codes
 */
const NAV_STATUS = {
  0: 'underway',      // Under way using engine
  1: 'anchored',      // At anchor
  2: 'notCommand',     // Not under command
  3: 'restricted',     // Restricted manoeuvrability
  4: 'constrained',    // Constrained by draught
  5: 'moored',        // Moored
  6: 'aground',       // Aground
  7: 'fishing',       // Engaged in fishing
  8: 'sailing',       // Under way sailing
  14: 'sar',          // AIS-SART (active)
  15: 'undefined'     // Not defined
};

/**
 * Parses vessel state array into structured object
 *
 * State array indices:
 * [0]  mmsi          - Maritime Mobile Service Identity
 * [1]  name          - Vessel name
 * [2]  callsign      - Radio call sign
 * [3]  vesselType    - Type (cargo, tanker, container, etc.)
 * [4]  flag          - Flag country code
 * [5]  timestamp     - Unix timestamp
 * [6]  longitude     - WGS-84 longitude
 * [7]  latitude      - WGS-84 latitude
 * [8]  speed         - Speed over ground in knots
 * [9]  course        - Course over ground in degrees
 * [10] heading       - True heading in degrees
 * [11] navStatus     - AIS navigation status code
 * [12] length        - Vessel length in meters
 * [13] width         - Vessel width (beam) in meters
 * [14] draft         - Draft in meters
 * [15] destination   - Destination port code
 */
export const parseVesselState = (state) => {
  return {
    mmsi: state[0],
    name: state[1] ? state[1].trim() : null,
    callsign: state[2],
    vesselType: state[3],
    flag: state[4],
    timestamp: state[5],
    longitude: state[6],
    latitude: state[7],
    speed: state[8],
    course: state[9],
    heading: state[10],
    navStatus: state[11],
    navStatusText: NAV_STATUS[state[11]] || 'unknown',
    length: state[12],
    width: state[13],
    draft: state[14],
    destination: state[15]
  };
};

/**
 * Processes raw API response into usable vessel data
 */
export const processVesselData = (response) => {
  if (!response || !response.states) {
    return {
      time: response?.time || Math.floor(Date.now() / 1000),
      vessels: []
    };
  }

  const vessels = response.states
    .map(parseVesselState)
    .filter(vessel => vessel.latitude != null && vessel.longitude != null);

  return {
    time: response.time,
    vessels
  };
};

/**
 * Gets vessel status for display
 */
export const getVesselStatus = (navStatus, speed) => {
  if (navStatus === 1) return 'anchored';
  if (navStatus === 5) return 'moored';
  if (navStatus === 7) return 'fishing';
  if (navStatus === 8) return 'sailing';
  if (speed < 0.5) return 'stopped';
  if (speed < 3) return 'slow';
  return 'underway';
};
