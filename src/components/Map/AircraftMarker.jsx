/**
 * AircraftMarker.jsx
 *
 * Individual aircraft marker on the map
 * Shows as a rotating arrow/triangle based on heading
 * Includes popup with flight details
 */

import { useEffect, useRef, useState } from 'react';
import FlightTrail from './FlightTrail';
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useTranslation } from 'react-i18next';
import { getAirlineFromCallsign } from '../../utils/airlines';
import {
  metersToFeet,
  msToKnots,
  msToFtMin,
  formatHeading,
  isDataStale
} from '../../utils/formatters';
import { API_CONFIG, RADAR_COLORS, getAltitudeColor } from '../../utils/constants';

/**
 * Creates a rotated aircraft icon as SVG
 * Uses airplane silhouette colored by altitude
 *
 * @param {number} heading - Aircraft heading in degrees (0-360)
 * @param {boolean} onGround - Whether aircraft is on ground
 * @param {boolean} isStale - Whether position data is stale
 * @param {boolean} isSelected - Whether this aircraft is selected
 * @param {number} altitude - Aircraft altitude in meters
 * @returns {L.DivIcon} Leaflet DivIcon with rotated SVG
 */
const createAircraftIcon = (heading, onGround, isStale, isSelected, altitude) => {
  // Determine color based on altitude (or stale state)
  let color;
  if (isStale) {
    color = RADAR_COLORS.stale;
  } else {
    color = getAltitudeColor(altitude, onGround);
  }

  // Brighter version for selection highlight
  const strokeColor = isSelected ? '#ffffff' : 'none';
  const strokeWidth = isSelected ? '1' : '0';

  // Glow effect for selected/active aircraft
  const glow = isSelected
    ? `filter: drop-shadow(0 0 4px ${color}) drop-shadow(0 0 8px ${color}) drop-shadow(0 0 12px ${color});`
    : isStale
      ? ''
      : `filter: drop-shadow(0 0 3px ${color});`;

  // SVG airplane silhouette pointing up
  // Clean, recognizable airplane shape
  const svg = `
    <svg width="28" height="28" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"
         style="transform: rotate(${heading || 0}deg); ${glow}">
      <path d="M12 2
               L12 8
               L4 14
               L4 16
               L12 13
               L12 19
               L9 21
               L9 22
               L12 21
               L15 22
               L15 21
               L12 19
               L12 13
               L20 16
               L20 14
               L12 8
               L12 2 Z"
            fill="${color}"
            stroke="${strokeColor}"
            stroke-width="${strokeWidth}"/>
    </svg>
  `;

  return L.divIcon({
    html: svg,
    className: 'aircraft-icon',
    iconSize: [28, 28],
    iconAnchor: [14, 14], // Center of the icon
    popupAnchor: [0, -14] // Popup appears above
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
const AircraftMarker = ({ flight, isSelected, onClick, trailPositions }) => {
  const { t } = useTranslation();

  // Get airline info
  const airline = getAirlineFromCallsign(flight.callsign);

  // Check if data is stale
  const stale = isDataStale(flight.timePosition);

  // Create icon with altitude-based coloring
  const icon = createAircraftIcon(
    flight.trueTrack,
    flight.onGround,
    stale,
    isSelected,
    flight.baroAltitude
  );

  // Leaflet owns the display position after mount. Move only between reports,
  // never beyond the latest fix or across a gap in reception.
  const { latitude, longitude } = flight;
  const [initialPosition] = useState([latitude, longitude]);
  const markerRef = useRef(null);
  const tipRef = useRef(null);
  const previous = trailPositions.at(-2);
  const gap = flight.timePosition * 1000 - previous?.timestamp;

  useEffect(() => {
    const marker = markerRef.current;
    const start = marker.getLatLng();
    const end = L.latLng(latitude, longitude);
    if (start.equals(end)) return;
    if (!previous || stale || gap > 3 * API_CONFIG.refreshInterval ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      marker.setLatLng(end);
      return;
    }

    const started = performance.now();
    let frame;
    const move = now => {
      const t = Math.min(1, Math.max(0, (now - started) / API_CONFIG.refreshInterval));
      const point = [
        start.lat + t * (end.lat - start.lat),
        start.lng + t * (end.lng - start.lng)
      ];
      marker.setLatLng(point);
      tipRef.current?.setLatLngs([previous, point]);
      if (t < 1) frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [latitude, longitude, gap, previous, stale]);

  return (
    <>
      <FlightTrail
        positions={trailPositions}
        altitude={flight.baroAltitude}
        onGround={flight.onGround}
        tipRef={tipRef}
      />
      <Marker
        ref={markerRef}
        position={initialPosition}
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
              <span style={popupStyles.label}>{t('flightCard.altitude')}</span>
              <span style={popupStyles.value}>
                {flight.onGround ? 'GND' : `${metersToFeet(flight.baroAltitude)} ft`}
              </span>

              {/* Speed */}
              <span style={popupStyles.label}>{t('flightCard.speed')}</span>
              <span style={popupStyles.value}>
                {msToKnots(flight.velocity)} kts
              </span>

              {/* Heading */}
              <span style={popupStyles.label}>{t('flightCard.heading')}</span>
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
    </>
  );
};

export default AircraftMarker;
