/**
 * VesselMarker.jsx
 *
 * Individual vessel marker on the marine map
 * Shows different SVG shapes based on vessel type
 * Includes popup with vessel details
 */

import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useTranslation } from 'react-i18next';
import { getVesselStatus } from '../../utils/vesselApi';

// Speed-based color palette for vessels
const SPEED_COLORS = {
  stopped: '#9ca3af',    // Gray - anchored/moored/stopped
  verySlow: '#60a5fa',   // Blue - < 3 knots
  slow: '#22d3ee',       // Cyan - 3-8 knots
  medium: '#4ade80',     // Green - 8-15 knots
  fast: '#fbbf24',       // Amber - 15-25 knots
  veryFast: '#f87171'    // Red - > 25 knots
};

const getSpeedColor = (speed, navStatus) => {
  if (navStatus === 1 || navStatus === 5 || speed < 0.5) return SPEED_COLORS.stopped;
  if (speed < 3) return SPEED_COLORS.verySlow;
  if (speed < 8) return SPEED_COLORS.slow;
  if (speed < 15) return SPEED_COLORS.medium;
  if (speed < 25) return SPEED_COLORS.fast;
  return SPEED_COLORS.veryFast;
};

// Vessel type SVG paths (pointing up, to be rotated by heading)
const vesselShapes = {
  cargo: `<path d="M12 2 L15 6 L15 18 L14 20 L10 20 L9 18 L9 6 Z" fill="FILL" stroke="STROKE" stroke-width="SW"/>`,
  tanker: `<path d="M12 2 L15 5 L15 17 L14 19 L13 20 L11 20 L10 19 L9 17 L9 5 Z" fill="FILL" stroke="STROKE" stroke-width="SW"/>`,
  container: `<path d="M12 2 L16 6 L16 17 L14 20 L10 20 L8 17 L8 6 Z" fill="FILL" stroke="STROKE" stroke-width="SW"/><line x1="8" y1="10" x2="16" y2="10" stroke="STROKE" stroke-width="0.5"/><line x1="8" y1="14" x2="16" y2="14" stroke="STROKE" stroke-width="0.5"/>`,
  passenger: `<path d="M12 2 L16 7 L16 15 L15 18 L14 20 L10 20 L9 18 L8 15 L8 7 Z" fill="FILL" stroke="STROKE" stroke-width="SW"/><circle cx="12" cy="10" r="2" fill="STROKE" opacity="0.5"/>`,
  fishing: `<path d="M12 4 L14 8 L14 17 L13 19 L11 19 L10 17 L10 8 Z" fill="FILL" stroke="STROKE" stroke-width="SW"/><line x1="12" y1="2" x2="12" y2="6" stroke="STROKE" stroke-width="1"/>`,
  tug: `<path d="M12 5 L14 8 L14 16 L13 18 L11 18 L10 16 L10 8 Z" fill="FILL" stroke="STROKE" stroke-width="SW"/>`,
  sailing: `<path d="M12 2 L16 16 L12 14 L8 16 Z" fill="FILL" stroke="STROKE" stroke-width="SW"/><line x1="12" y1="2" x2="12" y2="20" stroke="STROKE" stroke-width="1"/>`,
  bulk: `<path d="M12 2 L15 6 L16 12 L15 18 L14 20 L10 20 L9 18 L8 12 L9 6 Z" fill="FILL" stroke="STROKE" stroke-width="SW"/>`
};

const createVesselIcon = (heading, vesselType, speed, navStatus, isSelected) => {
  const color = getSpeedColor(speed, navStatus);
  const strokeColor = isSelected ? '#ffffff' : 'rgba(0,0,0,0.5)';
  const strokeWidth = isSelected ? '1.5' : '0.5';

  const glow = isSelected
    ? `filter: drop-shadow(0 0 4px ${color}) drop-shadow(0 0 8px ${color}) drop-shadow(0 0 12px ${color});`
    : `filter: drop-shadow(0 0 3px ${color});`;

  let shape = vesselShapes[vesselType] || vesselShapes.cargo;
  shape = shape.replace(/FILL/g, color).replace(/STROKE/g, strokeColor).replace(/SW/g, strokeWidth);

  const svg = `
    <svg width="28" height="28" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"
         style="transform: rotate(${heading || 0}deg); ${glow}">
      ${shape}
    </svg>
  `;

  return L.divIcon({
    html: svg,
    className: 'vessel-icon',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14]
  });
};

const popupStyles = {
  container: {
    minWidth: '200px',
    fontFamily: "'Courier New', monospace"
  },
  header: {
    borderBottom: '1px solid var(--green-grid)',
    paddingBottom: '8px',
    marginBottom: '8px'
  },
  name: {
    fontSize: '1rem',
    fontWeight: 'bold',
    color: 'var(--green-primary)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  type: {
    fontSize: '0.75rem',
    color: 'var(--green-secondary)',
    marginTop: '2px',
    textTransform: 'capitalize'
  },
  dataGrid: {
    display: 'grid',
    gridTemplateColumns: 'auto 1fr',
    gap: '4px 12px',
    fontSize: '0.75rem'
  },
  label: {
    color: 'var(--green-dim)',
    textTransform: 'uppercase'
  },
  value: {
    color: 'var(--green-primary)',
    textAlign: 'right'
  },
  footer: {
    borderTop: '1px solid var(--green-grid)',
    paddingTop: '8px',
    marginTop: '8px',
    fontSize: '0.625rem',
    color: 'var(--green-dim)'
  }
};

const vesselTypeEmoji = {
  cargo: '\u{1F6A2}',
  tanker: '\u{1F6E2}\uFE0F',
  container: '\u{1F4E6}',
  passenger: '\u{26F4}\uFE0F',
  fishing: '\u{1F3A3}',
  tug: '\u{2693}',
  sailing: '\u26F5',
  bulk: '\u{1F6A2}'
};

const VesselMarker = ({ vessel, isSelected, onClick }) => {
  const { t } = useTranslation();

  const icon = createVesselIcon(
    vessel.heading,
    vessel.vesselType,
    vessel.speed,
    vessel.navStatus,
    isSelected
  );

  const position = [vessel.latitude, vessel.longitude];
  const status = getVesselStatus(vessel.navStatus, vessel.speed);

  return (
    <Marker
      position={position}
      icon={icon}
      eventHandlers={{ click: onClick }}
    >
      <Popup>
        <div style={popupStyles.container}>
          <div style={popupStyles.header}>
            <div style={popupStyles.name}>
              <span>{vesselTypeEmoji[vessel.vesselType] || '\u{1F6A2}'}</span>
              {vessel.name || vessel.mmsi}
            </div>
            <div style={popupStyles.type}>
              {t(`marine.vesselTypes.${vessel.vesselType}`)} {vessel.flag && `(${vessel.flag})`}
            </div>
          </div>

          <div style={popupStyles.dataGrid}>
            <span style={popupStyles.label}>{t('marine.vessel.speed')}</span>
            <span style={popupStyles.value}>{vessel.speed?.toFixed(1)} kts</span>

            <span style={popupStyles.label}>{t('marine.vessel.course')}</span>
            <span style={popupStyles.value}>{Math.round(vessel.course || 0)}\u00B0</span>

            <span style={popupStyles.label}>{t('marine.vessel.status')}</span>
            <span style={popupStyles.value}>{t(`marine.navStatus.${status}`)}</span>

            <span style={popupStyles.label}>{t('marine.vessel.length')}</span>
            <span style={popupStyles.value}>{vessel.length}m</span>

            <span style={popupStyles.label}>{t('marine.vessel.draft')}</span>
            <span style={popupStyles.value}>{vessel.draft}m</span>

            {vessel.destination && (
              <>
                <span style={popupStyles.label}>{t('marine.vessel.destination')}</span>
                <span style={popupStyles.value}>{vessel.destination}</span>
              </>
            )}
          </div>

          <div style={popupStyles.footer}>
            MMSI: {vessel.mmsi} {vessel.callsign && `\u00B7 ${vessel.callsign}`}
          </div>
        </div>
      </Popup>
    </Marker>
  );
};

export default VesselMarker;
