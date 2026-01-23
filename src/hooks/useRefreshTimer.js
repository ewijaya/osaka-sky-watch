/**
 * useRefreshTimer.js
 *
 * Custom hook for managing the refresh countdown timer
 * Shows visual countdown between API refreshes
 */

import { useState, useEffect, useRef } from 'react';
import { API_CONFIG } from '../utils/constants';

/**
 * Hook for tracking time until next refresh
 *
 * @param {number} refreshCount - Counter that increments on each refresh
 * @returns {Object} Timer state
 */
export const useRefreshTimer = (refreshCount) => {
  // Seconds remaining until next refresh
  const [secondsRemaining, setSecondsRemaining] = useState(
    API_CONFIG.refreshInterval / 1000
  );

  // Progress as percentage (0-100)
  const [progress, setProgress] = useState(100);

  // Timer reference for cleanup
  const intervalRef = useRef(null);

  // Total interval in seconds
  const totalSeconds = API_CONFIG.refreshInterval / 1000;

  // Reset timer when refresh happens
  useEffect(() => {
    setSecondsRemaining(totalSeconds);
    setProgress(100);
  }, [refreshCount, totalSeconds]);

  // Countdown effect
  useEffect(() => {
    // Clear any existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    // Start new countdown
    intervalRef.current = setInterval(() => {
      setSecondsRemaining(prev => {
        const next = prev - 1;
        if (next <= 0) {
          return totalSeconds; // Will be reset by refreshCount change
        }
        return next;
      });

      setProgress(prev => {
        const decrement = 100 / totalSeconds;
        const next = prev - decrement;
        if (next <= 0) {
          return 100; // Will be reset by refreshCount change
        }
        return next;
      });
    }, 1000);

    // Cleanup
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [totalSeconds]);

  return {
    secondsRemaining,
    progress,
    totalSeconds
  };
};

export default useRefreshTimer;
