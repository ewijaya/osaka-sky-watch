/**
 * FlightCard.jsx
 *
 * Individual flight entry card for the sidebar list
 * Shows callsign, airline, and status with clickable interaction
 */

import { getAirlineFromCallsign } from '../../utils/airlines';
import { metersToFeet, msToKnots, getFlightStatus } from '../../utils/formatters';

/**
 * Styles for the flight card component
 */
const styles = {
  card: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 12px',
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--green-grid)',
    borderRadius: '4px',
    cursor: 'pointer',
    transition: 'all 150ms ease'
  },

  cardHover: {
    backgroundColor: 'var(--bg-hover)',
    borderColor: 'var(--green-secondary)'
  },

  cardSelected: {
    backgroundColor: 'var(--bg-hover)',
    borderColor: 'var(--green-primary)',
    boxShadow: '0 0 10px rgba(0, 255, 0, 0.2)'
  },

  leftSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
  },

  callsign: {
    fontSize: '0.875rem',
    fontWeight: 'bold',
    color: 'var(--green-primary)',
    letterSpacing: '1px'
  },

  airline: {
    fontSize: '0.625rem',
    color: 'var(--green-dim)',
    textTransform: 'uppercase'
  },

  rightSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '2px'
  },

  altitude: {
    fontSize: '0.75rem',
    color: 'var(--green-secondary)'
  },

  statusBadge: {
    fontSize: '0.5rem',
    padding: '2px 6px',
    borderRadius: '8px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },

  statusGround: {
    backgroundColor: 'rgba(102, 102, 102, 0.3)',
    color: 'var(--color-stale)'
  },

  statusClimbing: {
    backgroundColor: 'rgba(0, 255, 0, 0.2)',
    color: 'var(--green-highlight)'
  },

  statusDescending: {
    backgroundColor: 'rgba(255, 170, 0, 0.2)',
    color: 'var(--color-warning)'
  },

  statusCruising: {
    backgroundColor: 'rgba(0, 204, 0, 0.2)',
    color: 'var(--green-secondary)'
  }
};

// Status badge styles map
const statusStyles = {
  ground: styles.statusGround,
  climbing: styles.statusClimbing,
  descending: styles.statusDescending,
  cruising: styles.statusCruising,
  transiting: styles.statusCruising
};

// Status display text
const statusText = {
  ground: 'GND',
  climbing: 'CLB',
  descending: 'DES',
  cruising: 'CRZ',
  transiting: 'TRS'
};

/**
 * Flight card component
 *
 * @param {Object} props - Component props
 * @param {Object} props.flight - Flight data object
 * @param {boolean} props.isSelected - Whether this flight is selected
 * @param {Function} props.onClick - Click handler
 * @returns {JSX.Element} Flight card
 */
const FlightCard = ({ flight, isSelected, onClick }) => {
  // Get airline info from callsign
  const airline = getAirlineFromCallsign(flight.callsign);

  // Get flight status
  const status = getFlightStatus(
    flight.onGround,
    flight.verticalRate,
    flight.baroAltitude
  );

  // Format altitude
  const altitude = flight.onGround
    ? 'GND'
    : `${metersToFeet(flight.baroAltitude)} ft`;

  return (
    <div
      style={{
        ...styles.card,
        ...(isSelected ? styles.cardSelected : {})
      }}
      onClick={onClick}
      onMouseOver={(e) => {
        if (!isSelected) {
          e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
          e.currentTarget.style.borderColor = 'var(--green-secondary)';
        }
      }}
      onMouseOut={(e) => {
        if (!isSelected) {
          e.currentTarget.style.backgroundColor = 'var(--bg-card)';
          e.currentTarget.style.borderColor = 'var(--green-grid)';
        }
      }}
    >
      {/* Left section: Callsign and airline */}
      <div style={styles.leftSection}>
        <span style={styles.callsign}>
          {flight.callsign || flight.icao24?.toUpperCase()}
        </span>
        <span style={styles.airline}>
          {airline.shortName}
        </span>
      </div>

      {/* Right section: Altitude and status */}
      <div style={styles.rightSection}>
        <span style={styles.altitude}>
          {altitude}
        </span>
        <span style={{
          ...styles.statusBadge,
          ...statusStyles[status]
        }}>
          {statusText[status]}
        </span>
      </div>
    </div>
  );
};

export default FlightCard;
