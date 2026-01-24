/**
 * FlightList.jsx
 *
 * List of flights with tabs for arrivals/departures
 * Displays FlightCard components for each flight
 */

import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import FlightCard from './FlightCard';
import { determineFlightDirection } from '../../utils/api';

/**
 * Styles for the flight list component
 */
const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'hidden'
  },

  tabs: {
    display: 'flex',
    borderBottom: '1px solid var(--green-grid)'
  },

  tab: {
    flex: 1,
    padding: '12px',
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '2px solid transparent',
    color: 'var(--green-dim)',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    cursor: 'pointer',
    transition: 'all 150ms ease'
  },

  tabActive: {
    color: 'var(--green-primary)',
    borderBottomColor: 'var(--green-primary)',
    textShadow: '0 0 5px var(--green-primary)'
  },

  tabCount: {
    marginLeft: '4px',
    fontSize: '0.625rem',
    opacity: 0.7
  },

  listContainer: {
    flex: 1,
    overflow: 'auto',
    padding: '8px'
  },

  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },

  emptyState: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100px',
    color: 'var(--green-dim)',
    fontSize: '0.75rem',
    textAlign: 'center'
  }
};

/**
 * Flight list component with tabs
 *
 * @param {Object} props - Component props
 * @param {Array} props.flights - Array of flight objects
 * @param {string} props.selectedFlight - ICAO24 of selected flight
 * @param {Function} props.onFlightSelect - Handler for flight selection
 * @returns {JSX.Element} Flight list with tabs
 */
const FlightList = ({ flights, selectedFlight, onFlightSelect }) => {
  const { t } = useTranslation();

  // Active tab state
  const [activeTab, setActiveTab] = useState('all');

  // Categorize flights by direction
  const categorizedFlights = useMemo(() => {
    const arriving = [];
    const departing = [];
    const ground = [];
    const other = [];

    flights.forEach(flight => {
      const direction = determineFlightDirection(flight);

      switch (direction) {
        case 'arriving':
          arriving.push(flight);
          break;
        case 'departing':
          departing.push(flight);
          break;
        case 'ground':
          ground.push(flight);
          break;
        default:
          other.push(flight);
      }
    });

    return {
      all: flights,
      arriving,
      departing,
      ground,
      other
    };
  }, [flights]);

  // Get flights for current tab
  const displayedFlights = useMemo(() => {
    return categorizedFlights[activeTab] || [];
  }, [categorizedFlights, activeTab]);

  // Handle tab click
  const handleTabClick = (tab) => {
    setActiveTab(tab);
  };

  // Handle flight click
  const handleFlightClick = (flight) => {
    onFlightSelect(flight.icao24);
  };

  return (
    <div style={styles.container}>
      {/* Tab buttons */}
      <div style={styles.tabs}>
        <button
          style={{
            ...styles.tab,
            ...(activeTab === 'all' ? styles.tabActive : {})
          }}
          onClick={() => handleTabClick('all')}
        >
          All
          <span style={styles.tabCount}>({categorizedFlights.all.length})</span>
        </button>

        <button
          style={{
            ...styles.tab,
            ...(activeTab === 'arriving' ? styles.tabActive : {})
          }}
          onClick={() => handleTabClick('arriving')}
        >
          {t('flightCard.arrivals')}
          <span style={styles.tabCount}>({categorizedFlights.arriving.length})</span>
        </button>

        <button
          style={{
            ...styles.tab,
            ...(activeTab === 'departing' ? styles.tabActive : {})
          }}
          onClick={() => handleTabClick('departing')}
        >
          {t('flightCard.departures')}
          <span style={styles.tabCount}>({categorizedFlights.departing.length})</span>
        </button>
      </div>

      {/* Flight list */}
      <div style={styles.listContainer}>
        {displayedFlights.length > 0 ? (
          <div style={styles.list}>
            {displayedFlights.map(flight => (
              <FlightCard
                key={flight.icao24}
                flight={flight}
                isSelected={selectedFlight === flight.icao24}
                onClick={() => handleFlightClick(flight)}
              />
            ))}
          </div>
        ) : (
          <div style={styles.emptyState}>
            {t('loading.noAircraft')}
          </div>
        )}
      </div>
    </div>
  );
};

export default FlightList;
