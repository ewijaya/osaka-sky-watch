/**
 * weatherApi.js
 *
 * Weather API utilities for fetching Open-Meteo data
 * Uses the free Open-Meteo API (no API key required)
 * Data sourced from Japan Meteorological Agency
 */

import { AIRPORTS } from './constants';

// Open-Meteo API endpoint
const OPEN_METEO_BASE_URL = 'https://api.open-meteo.com/v1/forecast';

// Weather code to Indonesian description mapping
// Based on WMO Weather interpretation codes
const WEATHER_CODES = {
  0: 'Cerah',
  1: 'Cerah Sebagian',
  2: 'Berawan Sebagian',
  3: 'Berawan',
  45: 'Berkabut',
  48: 'Berkabut Tebal',
  51: 'Gerimis Ringan',
  53: 'Gerimis Sedang',
  55: 'Gerimis Lebat',
  56: 'Gerimis Beku Ringan',
  57: 'Gerimis Beku Lebat',
  61: 'Hujan Ringan',
  63: 'Hujan Sedang',
  65: 'Hujan Lebat',
  66: 'Hujan Beku Ringan',
  67: 'Hujan Beku Lebat',
  71: 'Salju Ringan',
  73: 'Salju Sedang',
  75: 'Salju Lebat',
  77: 'Butiran Salju',
  80: 'Hujan Lokal Ringan',
  81: 'Hujan Lokal Sedang',
  82: 'Hujan Lokal Lebat',
  85: 'Hujan Salju Ringan',
  86: 'Hujan Salju Lebat',
  95: 'Badai Petir',
  96: 'Badai Petir + Hujan Es Ringan',
  99: 'Badai Petir + Hujan Es Lebat'
};

// Wind direction to Indonesian compass direction
const WIND_DIRECTIONS = {
  N: 'Utara',
  NNE: 'Utara-Timur Laut',
  NE: 'Timur Laut',
  ENE: 'Timur-Timur Laut',
  E: 'Timur',
  ESE: 'Timur-Tenggara',
  SE: 'Tenggara',
  SSE: 'Selatan-Tenggara',
  S: 'Selatan',
  SSW: 'Selatan-Barat Daya',
  SW: 'Barat Daya',
  WSW: 'Barat-Barat Daya',
  W: 'Barat',
  WNW: 'Barat-Barat Laut',
  NW: 'Barat Laut',
  NNW: 'Utara-Barat Laut'
};

/**
 * Converts wind direction in degrees to compass direction
 * @param {number} degrees - Wind direction in degrees
 * @returns {string} Compass direction code
 */
function degreesToCompass(degrees) {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
                      'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(degrees / 22.5) % 16;
  return directions[index];
}

/**
 * Fetches current weather data from Open-Meteo API for a single airport
 * @param {Object} airport - Airport object with latitude, longitude, timezone, iata
 * @returns {Promise<Object>} Weather data object
 */
export async function fetchWeatherForAirport(airport) {
  const params = new URLSearchParams({
    latitude: airport.latitude,
    longitude: airport.longitude,
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'weather_code',
      'wind_speed_10m',
      'wind_direction_10m',
      'visibility'
    ].join(','),
    timezone: airport.timezone,
    forecast_days: 1
  });

  const response = await fetch(`${OPEN_METEO_BASE_URL}?${params}`);

  if (!response.ok) {
    throw new Error(`Weather API error: ${response.status}`);
  }

  const data = await response.json();
  return {
    ...processWeatherData(data),
    airportCode: airport.iata,
    airportName: airport.name
  };
}

/**
 * Fetches current weather data for all airports
 * @returns {Promise<Object[]>} Array of weather data objects for each airport
 */
export async function fetchAllAirportsWeather() {
  const weatherPromises = AIRPORTS.map(airport => fetchWeatherForAirport(airport));
  return Promise.all(weatherPromises);
}

/**
 * Legacy function - fetches weather for KIX only
 * @returns {Promise<Object>} Weather data object
 * @deprecated Use fetchAllAirportsWeather instead
 */
export async function fetchWeatherData() {
  return fetchWeatherForAirport(AIRPORTS[0]);
}

/**
 * Processes raw API response into display-ready format
 * @param {Object} data - Raw API response
 * @returns {Object} Processed weather data
 */
function processWeatherData(data) {
  const current = data.current;

  // Convert visibility from meters to kilometers
  const visibilityKm = current.visibility ? Math.round(current.visibility / 1000) : null;

  // Get compass direction
  const compassCode = degreesToCompass(current.wind_direction_10m);
  const compassDirection = WIND_DIRECTIONS[compassCode] || compassCode;

  // Get weather description
  const weatherDescription = WEATHER_CODES[current.weather_code] || 'Tidak Diketahui';

  return {
    temperature: Math.round(current.temperature_2m),
    humidity: current.relative_humidity_2m,
    weatherCode: current.weather_code,
    weatherDescription,
    windSpeed: Math.round(current.wind_speed_10m),
    windDirection: current.wind_direction_10m,
    windDirectionText: compassDirection,
    windArrow: getWindArrow(current.wind_direction_10m),
    visibility: visibilityKm,
    timestamp: new Date().getTime()
  };
}

/**
 * Gets arrow character for wind direction
 * Arrow points in the direction the wind is going TO (not FROM)
 * @param {number} degrees - Wind direction in degrees (direction wind is coming FROM)
 * @returns {string} Arrow character
 */
function getWindArrow(degrees) {
  // Wind direction is where wind comes FROM, so we add 180 to show where it's going
  const toDirection = (degrees + 180) % 360;
  const arrows = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
  const index = Math.round(toDirection / 45) % 8;
  return arrows[index];
}
