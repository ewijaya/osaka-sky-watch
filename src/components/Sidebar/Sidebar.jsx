/**
 * Sidebar.jsx
 *
 * Main sidebar container component
 * Contains flight list and filter controls
 * Responsive: side panel on desktop, bottom drawer on mobile
 */

import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import FlightList from './FlightList';
import AirlineFilter from '../Filters/AirlineFilter';

/**
 * Styles for the sidebar component - ATC Console Panel
 */
const styles = {
  // Desktop sidebar (left panel)
  sidebar: {
    width: 'var(--sidebar-width)',
    height: '100%',
    backgroundColor: 'var(--bg-panel)',
    borderRight: '2px solid var(--green-grid)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    flexShrink: 0,
    position: 'relative',
    boxShadow: '4px 0 24px rgba(0, 0, 0, 0.3)'
  },

  // Decorative side accent
  sideAccent: {
    position: 'absolute',
    right: 0,
    top: '20px',
    bottom: '20px',
    width: '2px',
    background: 'linear-gradient(180deg, transparent, var(--green-dim), var(--green-primary), var(--green-dim), transparent)',
    opacity: 0.5
  },

  // Header section with title and filter
  header: {
    padding: '16px 18px',
    borderBottom: '1px solid var(--green-grid)',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    background: 'linear-gradient(180deg, var(--bg-card) 0%, var(--bg-panel) 100%)'
  },

  title: {
    fontFamily: "'Orbitron', 'Share Tech Mono', monospace",
    fontSize: '0.75rem',
    fontWeight: '600',
    color: 'var(--green-primary)',
    textTransform: 'uppercase',
    letterSpacing: '0.2em',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    textShadow: 'var(--glow-subtle)'
  },

  count: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.7rem',
    color: 'var(--green-secondary)',
    fontWeight: '400',
    fontVariantNumeric: 'tabular-nums',
    backgroundColor: 'var(--bg-card)',
    padding: '2px 8px',
    borderRadius: '2px',
    border: '1px solid var(--green-grid)'
  },

  // Content area for flight list
  content: {
    flex: 1,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative'
  },

  // Mobile drawer styles
  mobileDrawer: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    height: '320px',
    backgroundColor: 'var(--bg-panel)',
    borderTop: '2px solid var(--green-primary)',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 1001,
    transition: 'transform var(--transition-normal)',
    boxShadow: '0 -8px 32px rgba(0, 0, 0, 0.5)'
  },

  mobileHandle: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '10px',
    cursor: 'pointer',
    borderBottom: '1px solid var(--green-grid)',
    background: 'linear-gradient(180deg, var(--bg-card) 0%, var(--bg-panel) 100%)'
  },

  handleBar: {
    width: '48px',
    height: '4px',
    backgroundColor: 'var(--green-dim)',
    borderRadius: '2px',
    boxShadow: '0 0 4px var(--green-glow)'
  },

  mobileCollapsed: {
    transform: 'translateY(calc(100% - 44px))'
  }
};

// CSS for responsive behavior
const responsiveStyles = `
  @media (min-width: 768px) {
    .sidebar-mobile {
      display: none !important;
    }
  }
  @media (max-width: 767px) {
    .sidebar-desktop {
      display: none !important;
    }
  }
`;

/**
 * Sidebar component
 *
 * @param {Object} props - Component props
 * @param {Array} props.flights - Array of all flights
 * @param {Array} props.filteredFlights - Array of filtered flights
 * @param {string} props.selectedAirline - Currently selected airline filter
 * @param {Function} props.onAirlineChange - Handler for airline filter change
 * @param {string} props.selectedFlight - ICAO24 of selected flight
 * @param {Function} props.onFlightSelect - Handler for flight selection
 * @returns {JSX.Element} Sidebar component
 */
const Sidebar = ({
  flights,
  filteredFlights,
  selectedAirline,
  onAirlineChange,
  selectedFlight,
  onFlightSelect
}) => {
  const { t } = useTranslation();

  // Mobile drawer expanded state
  const [isMobileExpanded, setIsMobileExpanded] = useState(true);

  // Touch tracking for swipe gestures
  const touchStartY = useRef(0);
  const touchEndY = useRef(0);

  // Toggle mobile drawer
  const toggleMobileDrawer = () => {
    setIsMobileExpanded(prev => !prev);
  };

  // Handle touch start
  const handleTouchStart = (e) => {
    touchStartY.current = e.touches[0].clientY;
  };

  // Handle touch end and detect swipe
  const handleTouchEnd = () => {
    const diff = touchStartY.current - touchEndY.current;
    const threshold = 50; // minimum swipe distance

    if (diff > threshold) {
      // Swiped up - expand
      setIsMobileExpanded(true);
    } else if (diff < -threshold) {
      // Swiped down - collapse
      setIsMobileExpanded(false);
    }
  };

  // Track touch move
  const handleTouchMove = (e) => {
    touchEndY.current = e.touches[0].clientY;
  };

  return (
    <>
      {/* Inject responsive styles */}
      <style>{responsiveStyles}</style>

      {/* Desktop sidebar */}
      <aside style={styles.sidebar} className="sidebar-desktop">
        {/* Header with title and filter */}
        <div style={styles.header}>
          <h2 style={styles.title}>
            {t('sidebar.flights')}
            <span style={styles.count}>
              ({filteredFlights.length})
            </span>
          </h2>

          {/* Airline filter */}
          <AirlineFilter
            flights={flights}
            selectedAirline={selectedAirline}
            onFilterChange={onAirlineChange}
          />
        </div>

        {/* Flight list */}
        <div style={styles.content}>
          <FlightList
            flights={filteredFlights}
            selectedFlight={selectedFlight}
            onFlightSelect={onFlightSelect}
          />
        </div>
      </aside>

      {/* Mobile bottom drawer */}
      <div
        style={{
          ...styles.mobileDrawer,
          ...(isMobileExpanded ? {} : styles.mobileCollapsed)
        }}
        className="sidebar-mobile"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Handle for expand/collapse */}
        <div style={styles.mobileHandle} onClick={toggleMobileDrawer}>
          <div style={styles.handleBar} />
        </div>

        {/* Header */}
        <div style={styles.header}>
          <h2 style={styles.title}>
            {t('sidebar.flights')}
            <span style={styles.count}>
              ({filteredFlights.length})
            </span>
          </h2>

          <AirlineFilter
            flights={flights}
            selectedAirline={selectedAirline}
            onFilterChange={onAirlineChange}
          />
        </div>

        {/* Flight list */}
        <div style={styles.content}>
          <FlightList
            flights={filteredFlights}
            selectedFlight={selectedFlight}
            onFlightSelect={onFlightSelect}
          />
        </div>
      </div>
    </>
  );
};

export default Sidebar;
