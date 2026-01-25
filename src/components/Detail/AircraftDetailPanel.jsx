/**
 * AircraftDetailPanel.jsx
 *
 * Detailed aircraft information panel shown when an aircraft is selected
 * Displays position, transponder data, and track history
 */

import { useTranslation } from 'react-i18next';
import { getAirlineFromCallsign } from '../../utils/airlines';
import {
  metersToFeet,
  msToKnots,
  msToFpm,
  formatCoordinate,
  getFlightStatus
} from '../../utils/formatters';

const styles = {
  panel: {
    width: 'var(--sidebar-width)',
    height: '100%',
    backgroundColor: 'var(--bg-panel)',
    borderRight: '1px solid var(--green-grid)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    flexShrink: 0
  },

  backButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 16px',
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '1px solid var(--green-grid)',
    color: 'var(--green-secondary)',
    cursor: 'pointer',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    transition: 'all 150ms ease'
  },

  header: {
    padding: '16px',
    borderBottom: '1px solid var(--green-grid)',
    backgroundColor: 'var(--bg-card)'
  },

  callsign: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    color: 'var(--green-primary)',
    textShadow: '0 0 5px var(--green-primary)',
    letterSpacing: '2px'
  },

  airline: {
    fontSize: '0.75rem',
    color: 'var(--green-secondary)',
    textTransform: 'uppercase',
    marginTop: '4px'
  },

  statusBadge: {
    display: 'inline-block',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '0.625rem',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginTop: '8px'
  },

  content: {
    flex: 1,
    overflow: 'auto',
    padding: '0'
  },

  section: {
    borderBottom: '1px solid var(--green-grid)'
  },

  sectionHeader: {
    padding: '12px 16px',
    fontSize: '0.75rem',
    fontWeight: 'bold',
    color: 'var(--green-dim)',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    backgroundColor: 'var(--bg-darkest)'
  },

  sectionBody: {
    padding: '12px 16px'
  },

  dataGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px'
  },

  dataItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
  },

  dataLabel: {
    fontSize: '0.625rem',
    color: 'var(--green-dim)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },

  dataValue: {
    fontSize: '0.875rem',
    color: 'var(--green-primary)',
    fontWeight: 'bold'
  },

  historyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    maxHeight: '200px',
    overflowY: 'auto'
  },

  historyItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '8px',
    backgroundColor: 'var(--bg-card)',
    borderRadius: '4px',
    fontSize: '0.75rem'
  },

  historyDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: 'var(--green-primary)',
    marginTop: '4px',
    flexShrink: 0
  },

  historyContent: {
    flex: 1
  },

  historyMain: {
    color: 'var(--green-primary)',
    fontWeight: 'bold'
  },

  historySub: {
    color: 'var(--green-dim)',
    fontSize: '0.625rem',
    marginTop: '2px'
  },

  emptyHistory: {
    color: 'var(--green-dim)',
    fontSize: '0.75rem',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: '20px'
  },

  // Status styles
  statusGround: {
    backgroundColor: 'rgba(102, 102, 102, 0.3)',
    color: '#999'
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

const statusStyles = {
  ground: styles.statusGround,
  climbing: styles.statusClimbing,
  descending: styles.statusDescending,
  cruising: styles.statusCruising,
  transiting: styles.statusCruising
};

const statusLabels = {
  ground: 'GND',
  climbing: 'CLB',
  descending: 'DES',
  cruising: 'CRZ',
  transiting: 'TRS'
};

/**
 * Format timestamp for display
 */
const formatTime = (timestamp) => {
  if (!timestamp) return '--:--:--';
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'UTC'
  }) + ' UTC';
};

/**
 * AircraftDetailPanel component
 *
 * @param {Object} props - Component props
 * @param {Object} props.flight - Selected flight data
 * @param {Array} props.trackHistory - Array of historical positions
 * @param {Function} props.onBack - Handler for back button
 * @returns {JSX.Element} Aircraft detail panel
 */
const AircraftDetailPanel = ({ flight, trackHistory = [], onBack }) => {
  const { t } = useTranslation();

  if (!flight) return null;

  // Prefer enriched airline name from Skywayz, fallback to callsign parsing
  const airlineFromCallsign = getAirlineFromCallsign(flight.callsign);
  const airlineName = flight.airlineName || airlineFromCallsign.name;
  const status = getFlightStatus(flight.onGround, flight.verticalRate, flight.baroAltitude);

  return (
    <aside style={styles.panel}>
      {/* Back button */}
      <button
        style={styles.backButton}
        onClick={onBack}
        onMouseOver={(e) => {
          e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
          e.currentTarget.style.color = 'var(--green-primary)';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.backgroundColor = 'transparent';
          e.currentTarget.style.color = 'var(--green-secondary)';
        }}
      >
        ← {t('detail.back')}
      </button>

      {/* Header with callsign and airline */}
      <div style={styles.header}>
        <div style={styles.callsign}>
          {flight.callsign || flight.icao24?.toUpperCase()}
        </div>
        <div style={styles.airline}>
          {airlineName}
          {flight.aircraftDesc && (
            <span style={{ marginLeft: '8px', opacity: 0.7 }}>
              · {flight.aircraftDesc}
            </span>
          )}
        </div>
        <span style={{ ...styles.statusBadge, ...statusStyles[status] }}>
          {statusLabels[status]}
        </span>
      </div>

      {/* Scrollable content */}
      <div style={styles.content}>
        {/* Position section */}
        <div style={styles.section}>
          <div style={styles.sectionHeader}>{t('detail.position')}</div>
          <div style={styles.sectionBody}>
            <div style={styles.dataGrid}>
              <div style={styles.dataItem}>
                <span style={styles.dataLabel}>{t('detail.latitude')}</span>
                <span style={styles.dataValue}>
                  {formatCoordinate(flight.latitude, 'lat')}
                </span>
              </div>
              <div style={styles.dataItem}>
                <span style={styles.dataLabel}>{t('detail.longitude')}</span>
                <span style={styles.dataValue}>
                  {formatCoordinate(flight.longitude, 'lon')}
                </span>
              </div>
              <div style={styles.dataItem}>
                <span style={styles.dataLabel}>{t('detail.altitude')}</span>
                <span style={styles.dataValue}>
                  {flight.onGround ? 'GND' : `${metersToFeet(flight.baroAltitude)} ft`}
                </span>
              </div>
              <div style={styles.dataItem}>
                <span style={styles.dataLabel}>{t('detail.groundSpeed')}</span>
                <span style={styles.dataValue}>
                  {msToKnots(flight.velocity)} kts
                </span>
              </div>
              <div style={styles.dataItem}>
                <span style={styles.dataLabel}>{t('detail.track')}</span>
                <span style={styles.dataValue}>
                  {Math.round(flight.trueTrack || 0)}°
                </span>
              </div>
              <div style={styles.dataItem}>
                <span style={styles.dataLabel}>{t('detail.verticalSpeed')}</span>
                <span style={styles.dataValue}>
                  {msToFpm(flight.verticalRate)} fpm
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Transponder section */}
        <div style={styles.section}>
          <div style={styles.sectionHeader}>{t('detail.transponder')}</div>
          <div style={styles.sectionBody}>
            <div style={styles.dataGrid}>
              <div style={styles.dataItem}>
                <span style={styles.dataLabel}>{t('detail.icao24')}</span>
                <span style={styles.dataValue}>
                  {flight.icao24?.toUpperCase()}
                </span>
              </div>
              <div style={styles.dataItem}>
                <span style={styles.dataLabel}>{t('detail.squawk')}</span>
                <span style={styles.dataValue}>
                  {flight.squawk || '----'}
                </span>
              </div>
              <div style={styles.dataItem}>
                <span style={styles.dataLabel}>{t('detail.registration')}</span>
                <span style={styles.dataValue}>
                  {flight.registration || '----'}
                </span>
              </div>
              <div style={styles.dataItem}>
                <span style={styles.dataLabel}>{t('detail.aircraftType')}</span>
                <span style={styles.dataValue}>
                  {flight.aircraftType || '----'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Track History section */}
        <div style={styles.section}>
          <div style={styles.sectionHeader}>{t('detail.trackHistory')}</div>
          <div style={styles.sectionBody}>
            {trackHistory.length === 0 ? (
              <div style={styles.emptyHistory}>
                {t('detail.noHistory')}
              </div>
            ) : (
              <div style={styles.historyList}>
                {trackHistory.map((point, index) => (
                  <div key={index} style={styles.historyItem}>
                    <div style={{
                      ...styles.historyDot,
                      opacity: 1 - (index * 0.1)
                    }} />
                    <div style={styles.historyContent}>
                      <div style={styles.historyMain}>
                        {metersToFeet(point.altitude)} ft • {msToKnots(point.velocity)} kts
                      </div>
                      <div style={styles.historySub}>
                        {Math.round(point.track || 0)}° • {formatTime(point.timestamp)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};

export default AircraftDetailPanel;
