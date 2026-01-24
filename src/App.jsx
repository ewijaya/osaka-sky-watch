/**
 * App.jsx
 *
 * Main application component for Osaka Sky Watch
 * Orchestrates all child components and manages global state
 */

import { useState, useMemo, useCallback } from 'react';
import Header from './components/Header/Header';
import Sidebar from './components/Sidebar/Sidebar';
import FlightMap from './components/Map/FlightMap';
import AboutModal from './components/Modal/AboutModal';
import LoadingSpinner from './components/common/LoadingSpinner';
import ErrorMessage from './components/common/ErrorMessage';
import WeatherPanel from './components/Weather/WeatherPanel';
import { useFlightData } from './hooks/useFlightData';
import { useWeatherData } from './hooks/useWeatherData';
import { useSound } from './hooks/useSound';
import { useLocalStorage } from './hooks/useLocalStorage';
import './styles/globals.css';

/**
 * Main application styles
 */
const styles = {
  app: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    width: '100vw',
    overflow: 'hidden',
    backgroundColor: 'var(--bg-darkest)'
  },

  main: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
    position: 'relative'
  },

  mapContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    position: 'relative'
  },

  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'var(--bg-darkest)',
    zIndex: 100
  },

  errorOverlay: {
    position: 'absolute',
    bottom: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    zIndex: 100
  }
};

/**
 * Main App component
 */
function App() {
  // ==========================================
  // State Management
  // ==========================================

  // About modal visibility
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  // Selected flight (by ICAO24)
  const [selectedFlight, setSelectedFlight] = useState(null);

  // Airline filter (persisted to localStorage)
  const [selectedAirline, setSelectedAirline] = useLocalStorage('selectedAirline', 'all');

  // Mobile menu state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // ==========================================
  // Sound Hook
  // ==========================================

  const {
    isMuted,
    toggleMute,
    playSweep,
    playMultiplePings
  } = useSound();

  // ==========================================
  // Flight Data Hook
  // ==========================================

  const {
    flights,
    lastUpdated,
    isLoading,
    isRefreshing,
    error,
    refreshData,
    refreshCount,
    getTrailPositions
  } = useFlightData({
    onRefresh: playSweep,
    onNewAircraft: playMultiplePings
  });

  // ==========================================
  // Weather Data Hook
  // ==========================================

  const {
    weather,
    isLoading: weatherLoading,
    error: weatherError
  } = useWeatherData();

  // ==========================================
  // Computed Values
  // ==========================================

  // Filter flights by selected airline
  const filteredFlights = useMemo(() => {
    if (selectedAirline === 'all') {
      return flights;
    }

    return flights.filter(flight => {
      const callsign = flight.callsign || '';
      return callsign.toUpperCase().startsWith(selectedAirline);
    });
  }, [flights, selectedAirline]);

  // ==========================================
  // Event Handlers
  // ==========================================

  // Open About modal
  const handleAboutOpen = useCallback(() => {
    setIsAboutOpen(true);
  }, []);

  // Close About modal
  const handleAboutClose = useCallback(() => {
    setIsAboutOpen(false);
  }, []);

  // Handle flight selection (from sidebar or map)
  const handleFlightSelect = useCallback((icao24) => {
    setSelectedFlight(prev => prev === icao24 ? null : icao24);
  }, []);

  // Handle airline filter change
  const handleAirlineChange = useCallback((airline) => {
    setSelectedAirline(airline);
    // Clear selection if selected flight is filtered out
    setSelectedFlight(null);
  }, [setSelectedAirline]);

  // Toggle mobile menu
  const handleMobileMenuToggle = useCallback(() => {
    setIsMobileMenuOpen(prev => !prev);
  }, []);

  // ==========================================
  // Render
  // ==========================================

  return (
    <div style={styles.app}>
      {/* CRT scanline overlay effect */}
      <div className="crt-overlay" />

      {/* Header with controls */}
      <Header
        flightCount={flights.length}
        filteredCount={filteredFlights.length}
        lastUpdated={lastUpdated}
        isRefreshing={isRefreshing}
        refreshCount={refreshCount}
        onAboutClick={handleAboutOpen}
        onMenuClick={handleMobileMenuToggle}
        isMobileMenuOpen={isMobileMenuOpen}
        isMuted={isMuted}
        onSoundToggle={toggleMute}
      />

      {/* Main content area */}
      <main style={styles.main}>
        {/* Sidebar with flight list */}
        <Sidebar
          flights={flights}
          filteredFlights={filteredFlights}
          selectedAirline={selectedAirline}
          onAirlineChange={handleAirlineChange}
          selectedFlight={selectedFlight}
          onFlightSelect={handleFlightSelect}
        />

        {/* Map container */}
        <div style={styles.mapContainer}>
          {/* Loading overlay for initial load */}
          {isLoading && (
            <div style={styles.loadingOverlay}>
              <LoadingSpinner />
            </div>
          )}

          {/* Flight map */}
          {!isLoading && (
            <FlightMap
              flights={filteredFlights}
              selectedFlight={selectedFlight}
              onFlightSelect={handleFlightSelect}
              getTrailPositions={getTrailPositions}
            />
          )}

          {/* Error message overlay */}
          {error && (
            <div style={styles.errorOverlay}>
              <ErrorMessage
                message={error}
                onRetry={refreshData}
              />
            </div>
          )}

          {/* Weather panel */}
          {!isLoading && (
            <WeatherPanel
              weather={weather}
              isLoading={weatherLoading}
              error={weatherError}
            />
          )}
        </div>
      </main>

      {/* About modal */}
      <AboutModal
        isOpen={isAboutOpen}
        onClose={handleAboutClose}
      />
    </div>
  );
}

export default App;
