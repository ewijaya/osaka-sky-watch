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

// WMO Weather interpretation codes - keys for i18n translation lookup
// Descriptions are in locale files under weatherCodes.*
const WEATHER_CODE_KEYS = {
  0: 'clear',
  1: 'partlyClear',
  2: 'partlyCloudy',
  3: 'cloudy',
  45: 'foggy',
  48: 'heavyFog',
  51: 'lightDrizzle',
  53: 'drizzle',
  55: 'heavyDrizzle',
  56: 'lightFreezingDrizzle',
  57: 'heavyFreezingDrizzle',
  61: 'lightRain',
  63: 'rain',
  65: 'heavyRain',
  66: 'lightFreezingRain',
  67: 'heavyFreezingRain',
  71: 'lightSnow',
  73: 'snow',
  75: 'heavySnow',
  77: 'snowGrains',
  80: 'lightShowers',
  81: 'showers',
  82: 'heavyShowers',
  85: 'lightSnowShowers',
  86: 'heavySnowShowers',
  95: 'thunderstorm',
  96: 'thunderstormLightHail',
  99: 'thunderstormHeavyHail'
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

  // Get compass direction code (for i18n translation)
  const compassCode = degreesToCompass(current.wind_direction_10m);

  // Get weather code key (for i18n translation)
  const weatherCodeKey = WEATHER_CODE_KEYS[current.weather_code] || 'unknown';

  return {
    temperature: Math.round(current.temperature_2m),
    humidity: current.relative_humidity_2m,
    weatherCode: current.weather_code,
    weatherCodeKey,
    compassCode,
    windSpeed: Math.round(current.wind_speed_10m),
    windDirection: current.wind_direction_10m,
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
