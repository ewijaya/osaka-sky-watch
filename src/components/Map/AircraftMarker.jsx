/**
 * AircraftMarker.jsx
 *
 * Individual aircraft marker on the map
 * Shows as a rotating arrow/triangle based on heading
 * Includes popup with flight details
 */

import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { getAirlineFromCallsign } from '../../utils/airlines';
import {
  metersToFeet,
  msToKnots,
  msToFtMin,
  formatHeading,
  isDataStale
} from '../../utils/formatters';
import { TRANSLATIONS, RADAR_COLORS } from '../../utils/constants';

/**
 * Creates a rotated aircraft icon as SVG
 * The icon is a simple triangle pointing up, rotated by heading
 *
 * @param {number} heading - Aircraft heading in degrees (0-360)
 * @param {boolean} onGround - Whether aircraft is on ground
 * @param {boolean} isStale - Whether position data is stale
 * @param {boolean} isSelected - Whether this aircraft is selected
 * @returns {L.DivIcon} Leaflet DivIcon with rotated SVG
 */
const createAircraftIcon = (heading, onGround, isStale, isSelected) => {
  // Determine color based on state
  let color = RADAR_COLORS.primary; // Default green
  if (isStale) {
    color = RADAR_COLORS.stale;
  } else if (onGround) {
    color = RADAR_COLORS.dim;
  } else if (isSelected) {
    color = RADAR_COLORS.highlight;
  }

  // Glow effect for selected/active aircraft
  const glow = isSelected
    ? `filter: drop-shadow(0 0 4px ${color}) drop-shadow(0 0 8px ${color});`
    : isStale || onGround
      ? ''
      : `filter: drop-shadow(0 0 3px ${color});`;

  // SVG arrow/triangle pointing up
  // Rotate transform is applied to point in heading direction
  const svg = `
    <svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"
         style="transform: rotate(${heading || 0}deg); ${glow}">
      <path d="M12 2 L18 20 L12 16 L6 20 Z"
            fill="${color}"
            stroke="${isSelected ? RADAR_COLORS.highlight : 'none'}"
            stroke-width="1"/>
    </svg>
  `;

  return L.divIcon({
    html: svg,
    className: 'aircraft-icon',
    iconSize: [24, 24],
    iconAnchor: [12, 12], // Center of the icon
    popupAnchor: [0, -12] // Popup appears above
  });
};

/**
 * Styles for the popup content
 */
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

  callsign: {
    fontSize: '1.125rem',
    fontWeight: 'bold',
    color: 'var(--green-primary)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },

  icon: {
    fontSize: '1rem'
  },

  airline: {
    fontSize: '0.75rem',
    color: 'var(--green-secondary)',
    marginTop: '2px'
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

/**
 * Aircraft marker component
 *
 * @param {Object} props - Component props
 * @param {Object} props.flight - Flight data object
 * @param {boolean} props.isSelected - Whether this flight is selected
 * @param {Function} props.onClick - Click handler
 * @param {Array} props.trailPositions - Array of past positions for trail
 * @returns {JSX.Element} Marker with popup
 */
const AircraftMarker = ({ flight, isSelected, onClick }) => {
  // Get airline info
  const airline = getAirlineFromCallsign(flight.callsign);

  // Check if data is stale
  const stale = isDataStale(flight.lastContact);

  // Create icon
  const icon = createAircraftIcon(
    flight.trueTrack,
    flight.onGround,
    stale,
    isSelected
  );

  // Position for marker
  const position = [flight.latitude, flight.longitude];

  return (
    <Marker
      position={position}
      icon={icon}
      eventHandlers={{
        click: onClick
      }}
    >
      <Popup>
        <div style={popupStyles.container}>
          {/* Header with callsign and airline */}
          <div style={popupStyles.header}>
            <div style={popupStyles.callsign}>
              <span style={popupStyles.icon}>✈</span>
              {flight.callsign || flight.icao24?.toUpperCase()}
            </div>
            <div style={popupStyles.airline}>
              {airline.name}
              {airline.country !== 'Unknown' && ` (${airline.country})`}
            </div>
          </div>

          {/* Data grid */}
          <div style={popupStyles.dataGrid}>
            {/* Altitude */}
            <span style={popupStyles.label}>{TRANSLATIONS.altitude}</span>
            <span style={popupStyles.value}>
              {flight.onGround ? 'GND' : `${metersToFeet(flight.baroAltitude)} ft`}
            </span>

            {/* Speed */}
            <span style={popupStyles.label}>{TRANSLATIONS.speed}</span>
            <span style={popupStyles.value}>
              {msToKnots(flight.velocity)} kts
            </span>

            {/* Heading */}
            <span style={popupStyles.label}>{TRANSLATIONS.heading}</span>
            <span style={popupStyles.value}>
              {formatHeading(flight.trueTrack)}
            </span>

            {/* Vertical rate */}
            <span style={popupStyles.label}>Vert. Rate</span>
            <span style={popupStyles.value}>
              {msToFtMin(flight.verticalRate)} ft/min
            </span>

            {/* Country of origin */}
            <span style={popupStyles.label}>Origin</span>
            <span style={popupStyles.value}>
              {flight.originCountry || 'N/A'}
            </span>

            {/* Squawk code if available */}
            {flight.squawk && (
              <>
                <span style={popupStyles.label}>Squawk</span>
                <span style={popupStyles.value}>
                  {flight.squawk}
                </span>
              </>
            )}
          </div>

          {/* Footer with ICAO24 */}
          <div style={popupStyles.footer}>
            ICAO24: {flight.icao24?.toUpperCase()}
            {stale && ' • DATA STALE'}
          </div>
        </div>
      </Popup>
    </Marker>
  );
};

export default AircraftMarker;
