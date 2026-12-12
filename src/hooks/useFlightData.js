/**
 * useFlightData.js
 *
 * Custom React hook for fetching and managing flight data
 * Handles API calls, error states, and trail history
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchFlightData, processFlightData } from '../utils/api';
import { API_CONFIG, TRAIL_CONFIG } from '../utils/constants';

/**
 * Main hook for managing flight data state
 *
 * @param {Object} options - Hook options
 * @param {Function} options.onRefresh - Callback called on each data refresh
 * @param {Function} options.onNewAircraft - Callback called when new aircraft detected, receives count
 * @returns {Object} Flight data state and control functions
 */
export const useFlightData = ({ onRefresh, onNewAircraft } = {}) => {
  // Current flight data
  const [flights, setFlights] = useState([]);

  const [source, setSource] = useState(null);
  const requestPending = useRef(false);

  // Timestamp of last successful update
  const [lastUpdated, setLastUpdated] = useState(null);

  // Loading state for initial load and refreshes
  const [isLoading, setIsLoading] = useState(true);

  // Error state with message
  const [error, setError] = useState(null);

  // Whether auto-refresh is active
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Flight trail history (stores past positions for each aircraft)
  const trailHistory = useRef({});

  // Timer ref for cleanup
  const refreshTimer = useRef(null);

  // Count of refresh cycles
  const [refreshCount, setRefreshCount] = useState(0);

  // Track known aircraft for new detection
  const knownAircraft = useRef(new Set());

  // Refs for callbacks to avoid dependency issues
  const onRefreshRef = useRef(onRefresh);
  const onNewAircraftRef = useRef(onNewAircraft);
  onRefreshRef.current = onRefresh;
  onNewAircraftRef.current = onNewAircraft;

  /**
   * Updates trail history for all current flights
   * Stores last N positions for each aircraft (keyed by icao24)
   * Enhanced to include altitude, velocity, and track for detailed history display
   */
  const updateTrailHistory = useCallback((newFlights) => {
    const history = trailHistory.current;

    newFlights.forEach(flight => {
      const { icao24, latitude, longitude, baroAltitude, velocity, trueTrack } = flight;

      // Skip if no valid position
      if (latitude === null || longitude === null) return;

      // Initialize array for new aircraft
      if (!history[icao24]) {
        history[icao24] = [];
      }

      const timestamp = flight.timePosition * 1000;
      if (timestamp <= history[icao24].at(-1)?.timestamp) return;

      // Add new position with enhanced data
      history[icao24].push({
        lat: latitude,
        lng: longitude,
        altitude: baroAltitude,
        velocity: velocity,
        track: trueTrack,
        timestamp
      });

      // Trim to max positions
      if (history[icao24].length > TRAIL_CONFIG.maxPositions) {
        history[icao24] = history[icao24].slice(-TRAIL_CONFIG.maxPositions);
      }
    });

    // Clean up old aircraft not in current data
    const currentIcaos = new Set(newFlights.map(f => f.icao24));
    Object.keys(history).forEach(icao => {
      if (!currentIcaos.has(icao)) {
        // Remove after 60 seconds of not being seen
        const lastPos = history[icao][history[icao].length - 1];
        if (lastPos && Date.now() - lastPos.timestamp > 60000) {
          delete history[icao];
        }
      }
    });
  }, []);

  /**
   * Fetches flight data from the API
   */
  const fetchData = useCallback(async () => {
    if (requestPending.current || document.hidden) return;
    requestPending.current = true;
    try {
      setIsRefreshing(true);

      const response = await fetchFlightData();
      const processed = processFlightData(response);

      setError(null);
      setSource(response.source);

      // Update trail history before setting new flights
      updateTrailHistory(processed.flights);

      // Detect new aircraft (before updating known set)
      const hadPriorKnowledge = knownAircraft.current.size > 0;
      const newAircraftCount = processed.flights.filter(
        f => !knownAircraft.current.has(f.icao24)
      ).length;

      // Update known aircraft set
      knownAircraft.current = new Set(processed.flights.map(f => f.icao24));

      setFlights(processed.flights);
      setLastUpdated(processed.time);
      setIsLoading(false);
      setRefreshCount(prev => prev + 1);

      // Call callbacks via refs to avoid stale closures
      if (onRefreshRef.current) {
        onRefreshRef.current();
      }
      if (onNewAircraftRef.current && newAircraftCount > 0 && hadPriorKnowledge) {
        // Only trigger when we have prior knowledge of aircraft (not initial load)
        onNewAircraftRef.current(newAircraftCount);
      }

    } catch (err) {
      console.error('Error fetching flight data:', err);

      // Set appropriate error key for translation
      if (err.message === 'RATE_LIMITED') {
        setError('loading.tooManyRequests');
      } else if (!navigator.onLine) {
        setError('loading.connectionLost');
      } else {
        setError('loading.offline');
      }

      // Don't clear existing data on error - show last known state
      setIsLoading(false);

    } finally {
      requestPending.current = false;
      setIsRefreshing(false);
    }
  }, [updateTrailHistory]);

  /**
   * Gets trail positions for a specific aircraft
   */
  const getTrailPositions = useCallback((icao24) => {
    return trailHistory.current[icao24] || [];
  }, []);

  /**
   * Force refresh data (called by refresh button)
   */
  const refreshData = useCallback(() => {
    fetchData();
  }, [fetchData]);

  // Initial fetch and auto-refresh setup
  useEffect(() => {
    fetchData();
    document.addEventListener('visibilitychange', fetchData);

    // Set up auto-refresh interval
    refreshTimer.current = setInterval(() => {
      fetchData();
    }, API_CONFIG.refreshInterval);

    // Cleanup on unmount
    return () => {
      document.removeEventListener('visibilitychange', fetchData);
      if (refreshTimer.current) {
        clearInterval(refreshTimer.current);
      }
    };
  }, [fetchData]);

  return {
    flights,
    lastUpdated,
    isLoading,
    isRefreshing,
    source,
    error,
    refreshData,
    refreshCount,
    getTrailPositions
  };
};

export default useFlightData;
