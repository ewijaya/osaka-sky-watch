/**
 * constants.js
 *
 * Application-wide constants for Osaka Sky Watch
 * Contains KIX airport coordinates, bounding box, and configuration values
 */

// Osaka region airports
// Array of airports to display on the map
export const AIRPORTS = [
  {
    name: 'Kansai International Airport',
    iata: 'KIX',
    icao: 'RJBB',
    latitude: 34.4347,
    longitude: 135.2440,
    elevation: 26, // feet
    timezone: 'Asia/Tokyo'
  },
  {
    name: 'Osaka International Airport (Itami)',
    iata: 'ITM',
    icao: 'RJOO',
    latitude: 34.7855,
    longitude: 135.4385,
    elevation: 39, // feet
    timezone: 'Asia/Tokyo'
  },
  {
    name: 'Kobe Airport',
    iata: 'UKB',
    icao: 'RJBE',
    latitude: 34.6328,
    longitude: 135.2239,
    elevation: 22, // feet
    timezone: 'Asia/Tokyo'
  }
];

// Legacy export for backward compatibility
export const KIX_AIRPORT = AIRPORTS[0];

// Bounding box for OpenSky API queries
// Expanded to cover both KIX and Itami airports
export const KIX_BOUNDS = {
  lamin: 34.2,   // South latitude (below KIX)
  lamax: 34.95,  // North latitude (above Itami)
  lomin: 134.9,  // West longitude (towards Kobe)
  lomax: 135.7   // East longitude (towards Nara)
};

// Default map settings
// Center point between KIX and Itami for balanced view
export const MAP_CONFIG = {
  defaultZoom: 10,      // Shows both airports
  minZoom: 8,           // Prevents zooming out too far
  maxZoom: 14,          // Maximum zoom level
  center: [34.61, 135.34]  // Centered between KIX and ITM
};

// API configuration
export const API_CONFIG = {
  refreshInterval: 5000,   // 5 seconds between position updates
  staleDataThreshold: 60,  // Seconds before data is considered stale
  retryDelay: 30000,       // 30 seconds retry on error
  rateLimitDelay: 60000,   // 60 seconds retry on rate limit
  tokenExpiryBuffer: 60    // Refresh token 60 seconds before expiry
};

// Weather API configuration
export const WEATHER_CONFIG = {
  refreshInterval: 300000  // 5 minutes between weather updates
};

// Trail configuration for flight paths
export const TRAIL_CONFIG = {
  maxPositions: 20,    // Number of positions to store per aircraft (enhanced for track history)
  fadeOpacity: 0.3     // Starting opacity for trail fade
};

// Radar theme color palette
// Inspired by classic ATC radar displays from the 1980s-90s
export const RADAR_COLORS = {
  background: '#0a0f0a',      // Near black with green tint
  panel: '#0d120d',           // Slightly lighter for panels
  primary: '#00ff00',         // Classic radar green
  secondary: '#00cc00',       // Slightly darker green
  dim: '#008800',             // Inactive/secondary text
  grid: '#003300',            // Subtle grid lines
  highlight: '#33ff33',       // Hover states
  warning: '#ffaa00',         // Amber alerts
  stale: '#666666'            // Stale/old data
};

// Altitude-based color palette for aircraft
// Creates an elegant gradient from low to high altitude
export const ALTITUDE_COLORS = {
  ground: '#9ca3af',          // Gray - on ground
  veryLow: '#4ade80',         // Green - < 5,000 ft
  low: '#22d3ee',             // Cyan - 5,000 - 15,000 ft
  medium: '#60a5fa',          // Blue - 15,000 - 25,000 ft
  high: '#a78bfa',            // Purple - 25,000 - 35,000 ft
  veryHigh: '#f472b6'         // Pink - > 35,000 ft
};

/**
 * Get color based on altitude
 * @param {number} altitudeMeters - Altitude in meters
 * @param {boolean} onGround - Whether aircraft is on ground
 * @returns {string} Hex color code
 */
export const getAltitudeColor = (altitudeMeters, onGround) => {
  if (onGround) return ALTITUDE_COLORS.ground;

  // Convert meters to feet
  const altitudeFeet = altitudeMeters * 3.28084;

  if (altitudeFeet < 5000) return ALTITUDE_COLORS.veryLow;
  if (altitudeFeet < 15000) return ALTITUDE_COLORS.low;
  if (altitudeFeet < 25000) return ALTITUDE_COLORS.medium;
  if (altitudeFeet < 35000) return ALTITUDE_COLORS.high;
  return ALTITUDE_COLORS.veryHigh;
};

// Indonesian translations for UI text
// See PRD Appendix C for complete reference
export const TRANSLATIONS = {
  scanningAirspace: 'Memindai ruang udara...',
  noAircraftDetected: 'Tidak ada pesawat terdeteksi',
  updating: 'Memperbarui...',
  radarOffline: 'Radar offline, mohon tunggu...',
  connectionLost: 'Koneksi terputus, memeriksa ulang...',
  tooManyRequests: 'Terlalu banyak permintaan, istirahat sebentar...',
  anonymousModeActive: 'Mode anonim aktif',
  builtWithClaude: 'Dibuat dengan bantuan Claude AI',
  allAirlines: 'Semua Maskapai',
  arrivals: 'Kedatangan',
  departures: 'Keberangkatan',
  altitude: 'Ketinggian',
  speed: 'Kecepatan',
  heading: 'Arah',
  about: 'Tentang',
  updateIn: 'Pembaruan dalam',
  seconds: 'detik',
  aircraft: 'pesawat',
  flights: 'Penerbangan',
  // Weather translations
  weatherTitle: 'CUACA KIX',
  weatherLoading: 'Memuat cuaca...',
  wind: 'Angin',
  visibility: 'Jarak Pandang',
  humidity: 'Kelembaban',
  // Sound translations
  soundMute: 'Matikan suara',
  soundUnmute: 'Nyalakan suara'
};

// Banner message for Alex
export const BANNER_MESSAGE = 'Hai Alex, ini baru awal. Mau coba bareng?';

// App version
export const APP_VERSION = '2.0.0';
