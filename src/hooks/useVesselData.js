/**
 * useVesselData.js
 *
 * Custom React hook for fetching and managing vessel data
 * Handles API calls, error states, and trail history
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchVesselData, processVesselData } from '../utils/vesselApi';
import { API_CONFIG, TRAIL_CONFIG } from '../utils/constants';

/**
 * Main hook for managing vessel data state
 *
 * @param {Object} options - Hook options
 * @param {Function} options.onRefresh - Callback called on each data refresh
 * @param {Function} options.onNewVessel - Callback called when new vessel detected
 * @returns {Object} Vessel data state and control functions
 */
export const useVesselData = ({ onRefresh, onNewVessel } = {}) => {
  const [vessels, setVessels] = useState([]);
  const [isSampleData, setIsSampleData] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const trailHistory = useRef({});
  const refreshTimer = useRef(null);
  const [refreshCount, setRefreshCount] = useState(0);
  const knownVessels = useRef(new Set());

  const onRefreshRef = useRef(onRefresh);
  const onNewVesselRef = useRef(onNewVessel);
  onRefreshRef.current = onRefresh;
  onNewVesselRef.current = onNewVessel;

  const updateTrailHistory = useCallback((newVessels) => {
    const history = trailHistory.current;

    newVessels.forEach(vessel => {
      const { mmsi, latitude, longitude, speed, course } = vessel;
      if (latitude == null || longitude == null) return;

      if (!history[mmsi]) {
        history[mmsi] = [];
      }

      history[mmsi].push({
        lat: latitude,
        lng: longitude,
        speed,
        course,
        timestamp: Date.now()
      });

      if (history[mmsi].length > TRAIL_CONFIG.maxPositions) {
        history[mmsi] = history[mmsi].slice(-TRAIL_CONFIG.maxPositions);
      }
    });

    const currentMmsis = new Set(newVessels.map(v => v.mmsi));
    Object.keys(history).forEach(mmsi => {
      if (!currentMmsis.has(mmsi)) {
        const lastPos = history[mmsi][history[mmsi].length - 1];
        if (lastPos && Date.now() - lastPos.timestamp > 120000) {
          delete history[mmsi];
        }
      }
    });
  }, []);

  const fetchData = useCallback(async () => {
    try {
      setIsRefreshing(true);
      setError(null);

      const response = await fetchVesselData();
      const processed = processVesselData(response);

      setIsSampleData(!!response._source);

      updateTrailHistory(processed.vessels);

      const hadPriorKnowledge = knownVessels.current.size > 0;
      const newVesselCount = processed.vessels.filter(
        v => !knownVessels.current.has(v.mmsi)
      ).length;

      knownVessels.current = new Set(processed.vessels.map(v => v.mmsi));

      setVessels(processed.vessels);
      setLastUpdated(processed.time);
      setIsLoading(false);
      setRefreshCount(prev => prev + 1);

      if (onRefreshRef.current) {
        onRefreshRef.current();
      }
      if (onNewVesselRef.current && newVesselCount > 0 && hadPriorKnowledge) {
        onNewVesselRef.current(newVesselCount);
      }

    } catch (err) {
      console.error('Error fetching vessel data:', err);

      if (err.message === 'RATE_LIMITED') {
        setError('marine.loading.tooManyRequests');
      } else if (!navigator.onLine) {
        setError('marine.loading.connectionLost');
      } else {
        setError('marine.loading.offline');
      }

      setIsLoading(false);
    } finally {
      setIsRefreshing(false);
    }
  }, [updateTrailHistory]);

  const getTrailPositions = useCallback((mmsi) => {
    return trailHistory.current[mmsi] || [];
  }, []);

  const refreshData = useCallback(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    fetchData();

    refreshTimer.current = setInterval(() => {
      fetchData();
    }, API_CONFIG.refreshInterval);

    return () => {
      if (refreshTimer.current) {
        clearInterval(refreshTimer.current);
      }
    };
  }, [fetchData]);

  return {
    vessels,
    lastUpdated,
    isLoading,
    isRefreshing,
    isSampleData,
    error,
    refreshData,
    refreshCount,
    getTrailPositions
  };
};

export default useVesselData;
