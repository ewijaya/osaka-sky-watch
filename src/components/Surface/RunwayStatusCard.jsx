/**
 * RunwayStatusCard.jsx
 *
 * Individual runway status card showing occupancy and aircraft details
 */

import { useTranslation } from 'react-i18next';
import { msToKnots } from '../../utils/formatters';

const styles = {
  card: {
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--green-grid)',
    borderRadius: '4px',
    overflow: 'hidden'
  },

  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 12px',
    borderBottom: '1px solid var(--green-grid)'
  },

  runwayName: {
    fontSize: '0.875rem',
    fontWeight: 'bold',
    color: 'var(--green-primary)',
    letterSpacing: '1px'
  },

  statusBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '0.625rem',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },

  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%'
  },

  // Status colors
  statusClear: {
    backgroundColor: 'rgba(0, 255, 0, 0.15)',
    color: 'var(--green-primary)'
  },
  dotClear: {
    backgroundColor: 'var(--green-primary)',
    boxShadow: '0 0 6px var(--green-primary)'
  },

  statusOccupied: {
    backgroundColor: 'rgba(34, 211, 238, 0.15)',
    color: '#22d3ee'
  },
  dotOccupied: {
    backgroundColor: '#22d3ee',
    boxShadow: '0 0 6px #22d3ee'
  },

  statusMultiple: {
    backgroundColor: 'rgba(255, 170, 0, 0.15)',
    color: 'var(--color-warning)'
  },
  dotMultiple: {
    backgroundColor: 'var(--color-warning)',
    boxShadow: '0 0 6px var(--color-warning)'
  },

  statusAlert: {
    backgroundColor: 'rgba(255, 68, 68, 0.15)',
    color: 'var(--color-error)'
  },
  dotAlert: {
    backgroundColor: 'var(--color-error)',
    boxShadow: '0 0 6px var(--color-error)',
    animation: 'pulse 1s ease-in-out infinite'
  },

  body: {
    padding: '10px 12px'
  },

  emptyState: {
    color: 'var(--green-dim)',
    fontSize: '0.75rem',
    fontStyle: 'italic'
  },

  aircraftList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },

  aircraftItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '6px 8px',
    backgroundColor: 'var(--bg-hover)',
    borderRadius: '4px',
    fontSize: '0.75rem'
  },

  aircraftInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
  },

  callsign: {
    color: 'var(--green-primary)',
    fontWeight: 'bold',
    letterSpacing: '1px'
  },

  aircraftType: {
    color: 'var(--green-dim)',
    fontSize: '0.625rem',
    textTransform: 'uppercase'
  },

  aircraftStats: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '2px'
  },

  speed: {
    color: 'var(--green-secondary)',
    fontSize: '0.75rem'
  },

  activity: {
    fontSize: '0.5rem',
    padding: '2px 6px',
    borderRadius: '8px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    backgroundColor: 'rgba(0, 255, 0, 0.2)',
    color: 'var(--green-highlight)'
  }
};

// Get status styling
const getStatusStyles = (status) => {
  switch (status) {
    case 'clear':
      return { badge: styles.statusClear, dot: styles.dotClear };
    case 'occupied':
      return { badge: styles.statusOccupied, dot: styles.dotOccupied };
    case 'multiple':
      return { badge: styles.statusMultiple, dot: styles.dotMultiple };
    case 'alert':
      return { badge: styles.statusAlert, dot: styles.dotAlert };
    default:
      return { badge: styles.statusClear, dot: styles.dotClear };
  }
};

// Determine aircraft activity based on speed
const getAircraftActivity = (speed, t) => {
  const kts = msToKnots(speed) || 0;
  if (kts < 5) return t('surface.holding');
  if (kts < 30) return t('surface.taxiing');
  if (kts < 80) return t('surface.crossing');
  return t('surface.takeoff');
};

/**
 * RunwayStatusCard component
 *
 * @param {Object} props - Component props
 * @param {Object} props.runway - Runway data object
 * @param {Object} props.status - Runway status with aircraft list
 * @returns {JSX.Element} Runway status card
 */
const RunwayStatusCard = ({ runway, status }) => {
  const { t } = useTranslation();
  const { badge: badgeStyle, dot: dotStyle } = getStatusStyles(status.status);

  return (
    <div style={styles.card}>
      {/* Header with runway name and status */}
      <div style={styles.header}>
        <span style={styles.runwayName}>
          {t('surface.runway')} {runway.id}
        </span>
        <div style={{ ...styles.statusBadge, ...badgeStyle }}>
          <div style={{ ...styles.statusDot, ...dotStyle }} />
          {t(`surface.${status.status}`)}
        </div>
      </div>

      {/* Body with aircraft list */}
      <div style={styles.body}>
        {status.aircraft.length === 0 ? (
          <span style={styles.emptyState}>
            {t('surface.clear')}
          </span>
        ) : (
          <div style={styles.aircraftList}>
            {status.aircraft.map((ac) => (
              <div key={ac.icao24} style={styles.aircraftItem}>
                <div style={styles.aircraftInfo}>
                  <span style={styles.callsign}>
                    {ac.callsign || ac.icao24?.toUpperCase()}
                  </span>
                  <span style={styles.aircraftType}>
                    {ac.icao24?.toUpperCase()}
                  </span>
                </div>
                <div style={styles.aircraftStats}>
                  <span style={styles.speed}>
                    {Math.round(msToKnots(ac.velocity) || 0)} kts
                  </span>
                  <span style={styles.activity}>
                    {getAircraftActivity(ac.velocity, t)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RunwayStatusCard;
