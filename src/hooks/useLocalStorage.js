/**
 * useLocalStorage.js
 *
 * Custom hook for persisting state in localStorage
 * Used to remember user preferences like selected airline filter
 */

import { useState, useEffect } from 'react';

/**
 * Hook that syncs state with localStorage
 *
 * @param {string} key - localStorage key to use
 * @param {any} initialValue - Default value if nothing stored
 * @returns {Array} [storedValue, setValue] - Like useState
 */
export const useLocalStorage = (key, initialValue) => {
  // Initialize state from localStorage or use initial value
  const [storedValue, setStoredValue] = useState(() => {
    try {
      // Check if window is defined (SSR safety)
      if (typeof window === 'undefined') {
        return initialValue;
      }

      // Get from localStorage
      const item = window.localStorage.getItem(key);

      // Parse stored JSON or return initial value
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      // On error, return initial value
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Update localStorage when state changes
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(storedValue));
      }
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
};

export default useLocalStorage;
