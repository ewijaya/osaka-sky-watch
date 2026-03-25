/**
 * VesselCard.jsx
 *
 * Individual vessel entry card for the sidebar list
 * Shows vessel name, type, speed, and navigation status
 */

import { useTranslation } from 'react-i18next';
import { getVesselStatus } from '../../utils/vesselApi';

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

  cardSelected: {
    backgroundColor: 'var(--bg-hover)',
    borderColor: 'var(--green-primary)',
    boxShadow: 'inset 3px 0 0 var(--green-primary), 0 0 12px var(--green-glow)'
  },

  leftSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },

  name: {
    fontFamily: "'Orbitron', 'Share Tech Mono', monospace",
    fontSize: '0.8rem',
    fontWeight: '600',
    color: 'var(--green-primary)',
    letterSpacing: '0.1em',
    textShadow: 'var(--glow-subtle)'
  },

  typeInfo: {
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

  speed: {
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

  statusUnderway: {
    backgroundColor: 'rgba(57, 255, 20, 0.15)',
    borderColor: 'var(--green-dim)',
    color: 'var(--green-highlight)',
    textShadow: '0 0 4px var(--green-glow)'
  },

  statusAnchored: {
    backgroundColor: 'rgba(96, 165, 250, 0.15)',
    borderColor: 'rgba(96, 165, 250, 0.3)',
    color: '#60a5fa'
  },

  statusMoored: {
    backgroundColor: 'rgba(74, 90, 74, 0.3)',
    borderColor: 'var(--color-stale)',
    color: 'var(--color-stale)'
  },

  statusFishing: {
    backgroundColor: 'rgba(251, 191, 36, 0.15)',
    borderColor: 'var(--amber-dim)',
    color: 'var(--amber-primary)'
  },

  statusSailing: {
    backgroundColor: 'rgba(34, 211, 238, 0.15)',
    borderColor: 'rgba(34, 211, 238, 0.3)',
    color: '#22d3ee'
  }
};

const statusStyleMap = {
  underway: styles.statusUnderway,
  anchored: styles.statusAnchored,
  moored: styles.statusMoored,
  fishing: styles.statusFishing,
  sailing: styles.statusSailing,
  stopped: styles.statusMoored,
  slow: styles.statusAnchored
};

const statusText = {
  underway: 'UDW',
  anchored: 'ANC',
  moored: 'MOR',
  fishing: 'FSH',
  sailing: 'SAL',
  stopped: 'STP',
  slow: 'SLW'
};

const vesselTypeEmoji = {
  cargo: '\u{1F6A2}',
  tanker: '\u{1F6E2}\uFE0F',
  container: '\u{1F4E6}',
  passenger: '\u{26F4}\uFE0F',
  fishing: '\u{1F3A3}',
  tug: '\u2693',
  sailing: '\u26F5',
  bulk: '\u{1F6A2}'
};

const VesselCard = ({ vessel, isSelected, onClick }) => {
  const { t } = useTranslation();

  const status = getVesselStatus(vessel.navStatus, vessel.speed);
  const emoji = vesselTypeEmoji[vessel.vesselType] || '\u{1F6A2}';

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
      <div style={styles.leftSection}>
        <span style={styles.name}>
          {emoji} {vessel.name || vessel.mmsi}
        </span>
        <span style={styles.typeInfo}>
          {t(`marine.vesselTypes.${vessel.vesselType}`)}
          {vessel.flag ? ` \u00B7 ${vessel.flag}` : ''}
          {vessel.length ? ` \u00B7 ${vessel.length}m` : ''}
        </span>
      </div>

      <div style={styles.rightSection}>
        <span style={styles.speed}>
          {vessel.speed?.toFixed(1)} kts
        </span>
        <span style={{
          ...styles.statusBadge,
          ...(statusStyleMap[status] || styles.statusUnderway)
        }}>
          {statusText[status] || 'UNK'}
        </span>
      </div>
    </div>
  );
};

export default VesselCard;
