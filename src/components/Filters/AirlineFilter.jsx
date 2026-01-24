/**
 * AirlineFilter.jsx
 *
 * Dropdown filter for selecting airlines to display
 * Dynamically populates with airlines from current flight data
 */

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { getUniqueAirlines } from '../../utils/airlines';

/**
 * Styles for the airline filter component
 */
const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },

  label: {
    fontSize: '0.75rem',
    color: 'var(--green-dim)',
    textTransform: 'uppercase',
    letterSpacing: '1px'
  },

  select: {
    minWidth: '180px',
    padding: '8px 32px 8px 12px',
    backgroundColor: 'var(--bg-panel)',
    border: '1px solid var(--green-grid)',
    borderRadius: '4px',
    color: 'var(--green-primary)',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.875rem',
    cursor: 'pointer',
    appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2300ff00' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 10px center',
    transition: 'border-color 150ms ease, box-shadow 150ms ease'
  },

  option: {
    backgroundColor: 'var(--bg-panel)',
    color: 'var(--green-primary)'
  },

  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '24px',
    height: '20px',
    padding: '0 6px',
    backgroundColor: 'var(--green-grid)',
    borderRadius: '10px',
    fontSize: '0.625rem',
    color: 'var(--green-primary)',
    marginLeft: '8px'
  }
};

/**
 * Airline filter component
 *
 * @param {Object} props - Component props
 * @param {Array} props.flights - Array of flight objects
 * @param {string} props.selectedAirline - Currently selected airline code (or 'all')
 * @param {Function} props.onFilterChange - Handler for filter changes
 * @returns {JSX.Element} Airline filter dropdown
 */
const AirlineFilter = ({ flights, selectedAirline, onFilterChange }) => {
  const { t } = useTranslation();

  // Extract unique airlines from current flights
  const airlines = useMemo(() => {
    return getUniqueAirlines(flights);
  }, [flights]);

  // Calculate count for selected filter
  const filteredCount = useMemo(() => {
    if (selectedAirline === 'all') {
      return flights.length;
    }
    return flights.filter(f => {
      const callsign = f.callsign || '';
      return callsign.toUpperCase().startsWith(selectedAirline);
    }).length;
  }, [flights, selectedAirline]);

  // Handle select change
  const handleChange = (e) => {
    onFilterChange(e.target.value);
  };

  return (
    <div style={styles.container}>
      <label style={styles.label}>{t('sidebar.filter')}:</label>

      <select
        style={styles.select}
        value={selectedAirline}
        onChange={handleChange}
        onFocus={(e) => {
          e.target.style.borderColor = 'var(--green-primary)';
          e.target.style.boxShadow = '0 0 0 1px var(--green-grid)';
        }}
        onBlur={(e) => {
          e.target.style.borderColor = 'var(--green-grid)';
          e.target.style.boxShadow = 'none';
        }}
      >
        {/* All airlines option */}
        <option value="all" style={styles.option}>
          {t('filter.allAirlines')} ({flights.length})
        </option>

        {/* Individual airlines */}
        {airlines.map(airline => {
          // Count flights for this airline
          const count = flights.filter(f => {
            const callsign = f.callsign || '';
            return callsign.toUpperCase().startsWith(airline.code);
          }).length;

          return (
            <option
              key={airline.code}
              value={airline.code}
              style={styles.option}
            >
              {airline.shortName} ({count})
            </option>
          );
        })}
      </select>

      {/* Show badge when filtering */}
      {selectedAirline !== 'all' && (
        <span style={styles.badge}>
          {filteredCount}/{flights.length}
        </span>
      )}
    </div>
  );
};

export default AirlineFilter;
