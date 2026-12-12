/**
 * FlightMap.jsx
 *
 * Main map component displaying aircraft positions
 * Uses Leaflet for map rendering with OpenStreetMap tiles
 * Includes KIX airport marker and aircraft markers
 */

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import L from 'leaflet';
import AircraftMarker from './AircraftMarker';
import FlightTrail from './FlightTrail';
import NavaidLayer from './NavaidLayer';
import NavaidToggle from './NavaidToggle';
import { MAP_CONFIG, AIRPORTS, RADAR_COLORS } from '../../utils/constants';
import 'leaflet/dist/leaflet.css';

const cartoKey = import.meta.env.VITE_CARTO_API_KEY?.trim();
const osmAttribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>';
const radarTiles = cartoKey
  ? {
      url: `https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(cartoKey)}`,
      attribution: `${osmAttribution} &copy; <a href="https://carto.com/attribution/">CARTO</a>`
    }
  : {
      url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: osmAttribution
    };

/**
 * Creates a custom icon for the KIX airport marker
 */
const createAirportIcon = () => {
  const svg = `
    <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="16" r="12" fill="none" stroke="${RADAR_COLORS.secondary}" stroke-width="2"/>
      <circle cx="16" cy="16" r="6" fill="none" stroke="${RADAR_COLORS.secondary}" stroke-width="1"/>
      <circle cx="16" cy="16" r="3" fill="${RADAR_COLORS.primary}"/>
      <line x1="16" y1="4" x2="16" y2="28" stroke="${RADAR_COLORS.grid}" stroke-width="1"/>
      <line x1="4" y1="16" x2="28" y2="16" stroke="${RADAR_COLORS.grid}" stroke-width="1"/>
    </svg>
  `;

  return L.divIcon({
    html: svg,
    className: 'airport-icon',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });
};

/**
 * Component to handle map view changes
 * Zooms to selected flight when selection changes
 */
const MapController = ({ selectedFlight, flights }) => {
  const map = useMap();
  const prevSelectedRef = useRef(null);

  useEffect(() => {
    // Only fly to new selection, not on initial render
    if (selectedFlight && selectedFlight !== prevSelectedRef.current) {
      const flight = flights.find(f => f.icao24 === selectedFlight);
      if (flight && flight.latitude && flight.longitude) {
        map.flyTo([flight.latitude, flight.longitude], 12, {
          duration: 0.5
        });
      }
    }
    prevSelectedRef.current = selectedFlight;
  }, [selectedFlight, flights, map]);

  return null;
};

// CSS for mobile positioning of center button
const centerButtonStyles = `
  @media (max-width: 767px) {
    .center-button-container {
      bottom: 320px !important;
    }
  }
`;

/**
 * Button to re-center map on KIX
 */
const CenterButton = () => {
  const map = useMap();

  const handleCenter = () => {
    map.flyTo(MAP_CONFIG.center, MAP_CONFIG.defaultZoom, {
      duration: 0.5
    });
  };

  return (
    <>
      <style>{centerButtonStyles}</style>
      <div
        className="center-button-container"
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
          color: 'var(--green-primary)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '16px'
        }}
        title="Re-center map"
        onMouseOver={(e) => {
          e.target.style.borderColor = 'var(--green-primary)';
          e.target.style.backgroundColor = 'var(--bg-hover)';
        }}
        onMouseOut={(e) => {
          e.target.style.borderColor = 'var(--green-grid)';
          e.target.style.backgroundColor = 'var(--bg-panel)';
        }}
      >
        ⌖
      </button>
    </div>
    </>
  );
};

/**
 * Styles for the map container
 */
const styles = {
  container: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden'
  },

  map: {
    width: '100%',
    height: '100%',
    backgroundColor: 'var(--bg-darkest)'
  }
};

/**
 * Flight map component
 *
 * @param {Object} props - Component props
 * @param {Array} props.flights - Array of flight objects to display
 * @param {string} props.selectedFlight - ICAO24 of selected flight
 * @param {Function} props.onFlightSelect - Handler for flight selection
 * @param {Function} props.getTrailPositions - Function to get trail for a flight
 * @param {boolean} props.showNavaids - Whether to show navigation aids
 * @param {Function} props.onNavaidToggle - Handler for navaid toggle
 * @returns {JSX.Element} Map component
 */
const FlightMap = ({
  flights,
  selectedFlight,
  onFlightSelect,
  getTrailPositions,
  showNavaids = false,
  onNavaidToggle
}) => {
  // Airport icon (created once)
  const airportIcon = createAirportIcon();

  return (
    <div style={styles.container}>
      <MapContainer
        center={MAP_CONFIG.center}
        zoom={MAP_CONFIG.defaultZoom}
        minZoom={MAP_CONFIG.minZoom}
        maxZoom={MAP_CONFIG.maxZoom}
        style={styles.map}
        className={cartoKey ? "carto-radar" : ""}
        zoomControl={true}
        zoomDelta={0.5}
        zoomSnap={0.5}
      >
        <TileLayer {...radarTiles} />

        {/* Map controller for selected flight */}
        <MapController
          selectedFlight={selectedFlight}
          flights={flights}
        />

        {/* Re-center button */}
        <CenterButton />

        {/* Navaid toggle button */}
        <NavaidToggle isActive={showNavaids} onToggle={onNavaidToggle} />

        {/* Navigation aids layer */}
        <NavaidLayer visible={showNavaids} />

        {/* Airport markers and range rings */}
        {AIRPORTS.map(airport => (
          <span key={airport.icao}>
            {/* Airport marker */}
            <Marker
              position={[airport.latitude, airport.longitude]}
              icon={airportIcon}
            >
              <Popup>
                <div style={{ fontFamily: "'Courier New', monospace", textAlign: 'center' }}>
                  <div style={{ fontWeight: 'bold', color: 'var(--green-primary)' }}>
                    {airport.iata} / {airport.icao}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--green-secondary)' }}>
                    {airport.name}
                  </div>
                  <div style={{ fontSize: '0.625rem', color: 'var(--green-dim)', marginTop: '4px' }}>
                    {airport.latitude}°N, {airport.longitude}°E
                  </div>
                </div>
              </Popup>
            </Marker>

            {/* Range rings - 20km */}
            <Circle
              center={[airport.latitude, airport.longitude]}
              radius={20000}
              pathOptions={{
                color: RADAR_COLORS.grid,
                weight: 1,
                fillOpacity: 0,
                dashArray: '5, 5'
              }}
            />
            {/* Range rings - 40km */}
            <Circle
              center={[airport.latitude, airport.longitude]}
              radius={40000}
              pathOptions={{
                color: RADAR_COLORS.grid,
                weight: 1,
                fillOpacity: 0,
                dashArray: '5, 5'
              }}
            />
          </span>
        ))}

        {/* Flight trails */}
        {flights.map(flight => (
          <FlightTrail
            key={`trail-${flight.icao24}`}
            positions={getTrailPositions(flight.icao24)}
            altitude={flight.baroAltitude}
            onGround={flight.onGround}
          />
        ))}

        {/* Aircraft markers */}
        {flights.map(flight => (
          <AircraftMarker
            key={flight.icao24}
            flight={flight}
            isSelected={selectedFlight === flight.icao24}
            onClick={() => onFlightSelect(flight.icao24)}
          />
        ))}
      </MapContainer>
    </div>
  );
};

export default FlightMap;
