/**
 * VesselMap.jsx
 *
 * Main marine map component displaying vessel positions in Osaka Bay
 * Uses Leaflet with nautical-themed tiles and port markers
 */

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import L from 'leaflet';
import VesselMarker from './VesselMarker';
import VesselTrail from './VesselTrail';
import { PORTS, MARINE_MAP_CONFIG } from '../../data/ports';
import { RADAR_COLORS } from '../../utils/constants';
import 'leaflet/dist/leaflet.css';

/**
 * Creates a custom icon for port markers
 */
const createPortIcon = () => {
  const svg = `
    <svg width="28" height="28" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="6" width="16" height="16" rx="2" fill="none" stroke="#22d3ee" stroke-width="2"/>
      <circle cx="14" cy="14" r="4" fill="#22d3ee"/>
      <line x1="14" y1="2" x2="14" y2="26" stroke="#0e7490" stroke-width="1"/>
      <line x1="2" y1="14" x2="26" y2="14" stroke="#0e7490" stroke-width="1"/>
    </svg>
  `;

  return L.divIcon({
    html: svg,
    className: 'port-icon',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14]
  });
};

/**
 * Map controller for vessel selection
 */
const MapController = ({ selectedVessel, vessels }) => {
  const map = useMap();
  const prevSelectedRef = useRef(null);

  useEffect(() => {
    if (selectedVessel && selectedVessel !== prevSelectedRef.current) {
      const vessel = vessels.find(v => v.mmsi === selectedVessel);
      if (vessel && vessel.latitude && vessel.longitude) {
        map.flyTo([vessel.latitude, vessel.longitude], 13, {
          duration: 0.5
        });
      }
    }
    prevSelectedRef.current = selectedVessel;
  }, [selectedVessel, vessels, map]);

  return null;
};

const centerButtonStyles = `
  @media (max-width: 767px) {
    .marine-center-button {
      bottom: 320px !important;
    }
  }
`;

const CenterButton = () => {
  const map = useMap();

  const handleCenter = () => {
    map.flyTo(MARINE_MAP_CONFIG.center, MARINE_MAP_CONFIG.defaultZoom, {
      duration: 0.5
    });
  };

  return (
    <>
      <style>{centerButtonStyles}</style>
      <div
        className="marine-center-button"
        style={{
          position: 'absolute',
          bottom: '80px',
          right: '10px',
          zIndex: 1000
        }}
      >
        <button
          onClick={handleCenter}
          style={{
            width: '34px',
            height: '34px',
            backgroundColor: 'var(--bg-panel)',
            border: '1px solid var(--green-grid)',
            borderRadius: '4px',
            color: '#22d3ee',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '16px'
          }}
          title="Re-center map"
          onMouseOver={(e) => {
            e.target.style.borderColor = '#22d3ee';
            e.target.style.backgroundColor = 'var(--bg-hover)';
          }}
          onMouseOut={(e) => {
            e.target.style.borderColor = 'var(--green-grid)';
            e.target.style.backgroundColor = 'var(--bg-panel)';
          }}
        >
          \u2316
        </button>
      </div>
    </>
  );
};

const styles = {
  container: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden'
  },
  map: {
    width: '100%',
    height: '100%',
    backgroundColor: '#0a1628'
  }
};

const VesselMap = ({
  vessels,
  selectedVessel,
  onVesselSelect,
  getTrailPositions
}) => {
  const portIcon = createPortIcon();

  return (
    <div style={styles.container}>
      <MapContainer
        center={MARINE_MAP_CONFIG.center}
        zoom={MARINE_MAP_CONFIG.defaultZoom}
        minZoom={MARINE_MAP_CONFIG.minZoom}
        maxZoom={MARINE_MAP_CONFIG.maxZoom}
        style={styles.map}
        zoomControl={true}
        zoomDelta={0.5}
        zoomSnap={0.5}
      >
        {/* Dark nautical-themed map tiles */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'
        />

        <MapController
          selectedVessel={selectedVessel}
          vessels={vessels}
        />

        <CenterButton />

        {/* Port markers */}
        {PORTS.map(port => (
          <span key={port.code}>
            <Marker
              position={[port.latitude, port.longitude]}
              icon={portIcon}
            >
              <Popup>
                <div style={{ fontFamily: "'Courier New', monospace", textAlign: 'center' }}>
                  <div style={{ fontWeight: 'bold', color: '#22d3ee' }}>
                    {port.code}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--green-secondary)' }}>
                    {port.name}
                  </div>
                  <div style={{ fontSize: '0.625rem', color: 'var(--green-dim)', marginTop: '4px' }}>
                    {port.nameJa}
                  </div>
                </div>
              </Popup>
            </Marker>

            {/* Port range ring - 5km */}
            <Circle
              center={[port.latitude, port.longitude]}
              radius={5000}
              pathOptions={{
                color: '#0e7490',
                weight: 1,
                fillOpacity: 0,
                dashArray: '5, 5'
              }}
            />
          </span>
        ))}

        {/* Vessel trails */}
        {vessels.map(vessel => (
          <VesselTrail
            key={`trail-${vessel.mmsi}`}
            positions={getTrailPositions(vessel.mmsi)}
            speed={vessel.speed}
          />
        ))}

        {/* Vessel markers */}
        {vessels.map(vessel => (
          <VesselMarker
            key={vessel.mmsi}
            vessel={vessel}
            isSelected={selectedVessel === vessel.mmsi}
            onClick={() => onVesselSelect(vessel.mmsi)}
          />
        ))}
      </MapContainer>
    </div>
  );
};

export default VesselMap;
