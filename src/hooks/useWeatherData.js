/**
 * useWeatherData.js
 *
 * Custom React hook for fetching and managing weather data
 * Fetches weather from Open-Meteo API with 5-minute refresh interval
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchAllAirportsWeather } from '../utils/weatherApi';
import { WEATHER_CONFIG } from '../utils/constants';

/**
 * Hook for managing weather data state
 *
 * @returns {Object} Weather data state and control functions
 */
export const useWeatherData = () => {
  // Current weather data
  const [weather, setWeather] = useState(null);

  // Loading state
  const [isLoading, setIsLoading] = useState(true);

  // Error state
  const [error, setError] = useState(null);

  // Timer ref for cleanup
  const refreshTimer = useRef(null);

  /**
   * Fetches weather data from the API for all airports
   */
  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchAllAirportsWeather();
      setWeather(data);
      setIsLoading(false);
    } catch (err) {
      console.error('Error fetching weather data:', err);
      setError('Cuaca tidak tersedia');
      setIsLoading(false);
    }
  }, []);

  /**
   * Force refresh weather data
   */
  const refreshWeather = useCallback(() => {
    fetchData();
  }, [fetchData]);

  // Initial fetch and auto-refresh setup
  useEffect(() => {
    // Initial fetch
    fetchData();

    // Set up auto-refresh interval (5 minutes)
    refreshTimer.current = setInterval(() => {
      fetchData();
    }, WEATHER_CONFIG.refreshInterval);

    // Cleanup on unmount
    return () => {
      if (refreshTimer.current) {
        clearInterval(refreshTimer.current);
      }
    };
  }, [fetchData]);

  return {
    weather,
    isLoading,
    error,
    refreshWeather
  };
};

export default useWeatherData;
