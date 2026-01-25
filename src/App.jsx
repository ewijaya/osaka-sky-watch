/**
 * App.jsx
 *
 * Main application component for Osaka Sky Watch
 * Orchestrates all child components and manages global state
 * Supports RADAR view (flight tracking) and SURFACE view (runway monitoring)
 */

import { useState, useMemo, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import Header from './components/Header/Header';
import Sidebar from './components/Sidebar/Sidebar';
import FlightMap from './components/Map/FlightMap';
import AboutModal from './components/Modal/AboutModal';
import LoadingSpinner from './components/common/LoadingSpinner';
import ErrorMessage from './components/common/ErrorMessage';
import WeatherPanel from './components/Weather/WeatherPanel';
import RunwayStatusSidebar from './components/Surface/RunwayStatusSidebar';
import RunwayMap from './components/Surface/RunwayMap';
import AircraftDetailPanel from './components/Detail/AircraftDetailPanel';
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
  const { t } = useTranslation();

  // ==========================================
  // State Management
  // ==========================================

  // View mode: 'radar' (default) or 'surface'
  const [viewMode, setViewMode] = useLocalStorage('viewMode', 'radar');

  // About modal visibility
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  // Selected flight (by ICAO24)
  const [selectedFlight, setSelectedFlight] = useState(null);

  // Show aircraft detail panel
  const [showDetailPanel, setShowDetailPanel] = useState(false);

  // Airline filter (persisted to localStorage)
  const [selectedAirline, setSelectedAirline] = useLocalStorage('selectedAirline', 'all');

  // Selected airport for Surface view (ICAO code)
  const [selectedAirport, setSelectedAirport] = useLocalStorage('selectedAirport', 'RJBB');

  // Mobile drawer expanded state for Surface view
  const [isMobileExpanded, setIsMobileExpanded] = useState(true);

  // Show navaids on map
  const [showNavaids, setShowNavaids] = useLocalStorage('showNavaids', false);

  // Theme mode: 'dark' (default) or 'light'
  const [theme, setTheme] = useLocalStorage('theme', 'dark');

  // Sidebar collapsed state (desktop only)
  const [sidebarCollapsed, setSidebarCollapsed] = useLocalStorage('sidebarCollapsed', false);

  // Apply theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Toggle theme handler
  const handleThemeToggle = useCallback(() => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  }, [setTheme]);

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
    isSampleData,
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

  // Get selected flight data
  const selectedFlightData = useMemo(() => {
    if (!selectedFlight) return null;
    return flights.find(f => f.icao24 === selectedFlight) || null;
  }, [selectedFlight, flights]);

  // Get track history for selected flight
  const selectedFlightHistory = useMemo(() => {
    if (!selectedFlight) return [];
    const positions = getTrailPositions(selectedFlight);
    // Return in reverse order (most recent first)
    return [...positions].reverse();
  }, [selectedFlight, getTrailPositions]);

  // ==========================================
  // Event Handlers
  // ==========================================

  // Handle view mode change
  const handleViewModeChange = useCallback((mode) => {
    setViewMode(mode);
    // Close detail panel when switching modes
    setShowDetailPanel(false);
  }, [setViewMode]);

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
    if (selectedFlight === icao24) {
      // If clicking same flight, toggle detail panel
      setShowDetailPanel(prev => !prev);
    } else {
      // New flight selected
      setSelectedFlight(icao24);
      setShowDetailPanel(true);
    }
  }, [selectedFlight]);

  // Handle back from detail panel
  const handleDetailBack = useCallback(() => {
    setShowDetailPanel(false);
    setSelectedFlight(null);
  }, []);

  // Handle airline filter change
  const handleAirlineChange = useCallback((airline) => {
    setSelectedAirline(airline);
    // Clear selection if selected flight is filtered out
    setSelectedFlight(null);
    setShowDetailPanel(false);
  }, [setSelectedAirline]);

  // Handle airport change in Surface view
  const handleAirportChange = useCallback((icao) => {
    setSelectedAirport(icao);
  }, [setSelectedAirport]);

  // Toggle mobile drawer in Surface view
  const handleMobileToggle = useCallback(() => {
    setIsMobileExpanded(prev => !prev);
  }, []);

  // Toggle navaid layer
  const handleNavaidToggle = useCallback(() => {
    setShowNavaids(prev => !prev);
  }, [setShowNavaids]);

  // Toggle sidebar collapse (desktop)
  const handleSidebarToggle = useCallback(() => {
    setSidebarCollapsed(prev => !prev);
  }, [setSidebarCollapsed]);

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
        isSampleData={isSampleData}
        refreshCount={refreshCount}
        onAboutClick={handleAboutOpen}
        isMuted={isMuted}
        onSoundToggle={toggleMute}
        viewMode={viewMode}
        onViewModeChange={handleViewModeChange}
        theme={theme}
        onThemeToggle={handleThemeToggle}
      />

      {/* Main content area */}
      <main style={styles.main}>
        {/* RADAR VIEW */}
        {viewMode === 'radar' && (
          <>
            {/* Collapsible sidebar wrapper (desktop only) */}
            <div className={`sidebar-collapse-wrapper ${sidebarCollapsed ? 'collapsed' : ''}`}>
              {/* Sidebar - show detail panel or flight list */}
              {showDetailPanel && selectedFlightData ? (
                <AircraftDetailPanel
                  flight={selectedFlightData}
                  trackHistory={selectedFlightHistory}
                  onBack={handleDetailBack}
                />
              ) : (
                <Sidebar
                  flights={flights}
                  filteredFlights={filteredFlights}
                  selectedAirline={selectedAirline}
                  onAirlineChange={handleAirlineChange}
                  selectedFlight={selectedFlight}
                  onFlightSelect={handleFlightSelect}
                />
              )}
            </div>

            {/* Sidebar toggle button (desktop only) */}
            <button
              className="sidebar-toggle-btn"
              onClick={handleSidebarToggle}
              title={sidebarCollapsed ? 'Show sidebar' : 'Hide sidebar'}
              aria-label={sidebarCollapsed ? 'Show sidebar' : 'Hide sidebar'}
            >
              <span className="sidebar-toggle-icon">
                {sidebarCollapsed ? '\u25B6' : '\u25C0'}
              </span>
            </button>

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
                  showNavaids={showNavaids}
                  onNavaidToggle={handleNavaidToggle}
                />
              )}

              {/* Error message overlay */}
              {error && (
                <div style={styles.errorOverlay}>
                  <ErrorMessage
                    message={t(error)}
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
          </>
        )}

        {/* SURFACE VIEW */}
        {viewMode === 'surface' && (
          <>
            {/* Collapsible sidebar wrapper (desktop only) */}
            <div className={`sidebar-collapse-wrapper ${sidebarCollapsed ? 'collapsed' : ''}`}>
              {/* Runway status sidebar */}
              <RunwayStatusSidebar
                selectedAirport={selectedAirport}
                onAirportChange={handleAirportChange}
                flights={flights}
                isMobileExpanded={isMobileExpanded}
                onMobileToggle={handleMobileToggle}
              />
            </div>

            {/* Sidebar toggle button (desktop only) */}
            <button
              className="sidebar-toggle-btn"
              onClick={handleSidebarToggle}
              title={sidebarCollapsed ? 'Show sidebar' : 'Hide sidebar'}
              aria-label={sidebarCollapsed ? 'Show sidebar' : 'Hide sidebar'}
            >
              <span className="sidebar-toggle-icon">
                {sidebarCollapsed ? '\u25B6' : '\u25C0'}
              </span>
            </button>

            {/* Runway map */}
            <div style={styles.mapContainer}>
              {isLoading && (
                <div style={styles.loadingOverlay}>
                  <LoadingSpinner />
                </div>
              )}

              {!isLoading && (
                <RunwayMap
                  selectedAirport={selectedAirport}
                  flights={flights}
                />
              )}

              {/* Error message overlay */}
              {error && (
                <div style={styles.errorOverlay}>
                  <ErrorMessage
                    message={t(error)}
                    onRetry={refreshData}
                  />
                </div>
              )}
            </div>
          </>
        )}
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
