/**
 * FlightCard.jsx
 *
 * Individual flight entry card for the sidebar list
 * Shows callsign, airline, and status with clickable interaction
 */

import { getAirlineFromCallsign } from '../../utils/airlines';
import { metersToFeet, getFlightStatus } from '../../utils/formatters';

/**
 * Styles for the flight card component - ATC Data Strip aesthetic
 */
const styles = {
  card: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 14px',
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--green-grid)',
    borderRadius: '2px',
    cursor: 'pointer',
    transition: 'all var(--transition-fast)',
    position: 'relative',
    overflow: 'hidden'
  },

  cardHover: {
    backgroundColor: 'var(--bg-hover)',
    borderColor: 'var(--green-secondary)'
  },

  cardSelected: {
    backgroundColor: 'var(--bg-hover)',
    borderColor: 'var(--green-primary)',
    boxShadow: 'inset 3px 0 0 var(--green-primary), 0 0 12px var(--green-glow)'
  },

  // Left accent bar for selected state
  cardAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '3px',
    backgroundColor: 'var(--green-primary)',
    boxShadow: '0 0 8px var(--green-glow)',
    opacity: 0,
    transition: 'opacity var(--transition-fast)'
  },

  leftSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },

  callsign: {
    fontFamily: "'Orbitron', 'Share Tech Mono', monospace",
    fontSize: '0.85rem',
    fontWeight: '600',
    color: 'var(--green-primary)',
    letterSpacing: '0.12em',
    textShadow: 'var(--glow-subtle)'
  },

  airline: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.6rem',
    color: 'var(--green-dim)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    fontWeight: '400'
  },

  rightSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '6px'
  },

  altitude: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.75rem',
    color: 'var(--green-secondary)',
    fontVariantNumeric: 'tabular-nums',
    letterSpacing: '0.05em'
  },

  statusBadge: {
    fontFamily: "'Orbitron', monospace",
    fontSize: '0.5rem',
    fontWeight: '500',
    padding: '3px 8px',
    borderRadius: '2px',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    border: '1px solid transparent'
  },

  statusGround: {
    backgroundColor: 'rgba(74, 90, 74, 0.3)',
    borderColor: 'var(--color-stale)',
    color: 'var(--color-stale)'
  },

  statusClimbing: {
    backgroundColor: 'rgba(57, 255, 20, 0.15)',
    borderColor: 'var(--green-dim)',
    color: 'var(--green-highlight)',
    textShadow: '0 0 4px var(--green-glow)'
  },

  statusDescending: {
    backgroundColor: 'rgba(255, 191, 0, 0.15)',
    borderColor: 'var(--amber-dim)',
    color: 'var(--amber-primary)',
    textShadow: '0 0 4px var(--amber-glow)'
  },

  statusCruising: {
    backgroundColor: 'rgba(50, 205, 50, 0.15)',
    borderColor: 'var(--green-dim)',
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
  // Get airline info - prefer enriched data from Skywayz, fallback to callsign parsing
  const airlineFromCallsign = getAirlineFromCallsign(flight.callsign);
  const airlineDisplay = flight.airlineName
    ? (flight.airlineIcao || flight.airlineName.split(' ')[0])
    : airlineFromCallsign.shortName;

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

  // Build aircraft info line (type if available)
  const aircraftInfo = flight.aircraftType || null;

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
          {airlineDisplay}{aircraftInfo ? ` · ${aircraftInfo}` : ''}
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
