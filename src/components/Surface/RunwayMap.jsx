/**
 * RunwayMap.jsx
 *
 * Map component for Surface view showing airport runways and ground traffic
 */

import { useMemo, useRef, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useTranslation } from 'react-i18next';
import RunwayPolygon from './RunwayPolygon';
import { RUNWAYS, calculateRunwayPolygon, getRunwayStatus, getRunwayCenter } from '../../data/runways';
import { AIRPORTS } from '../../utils/constants';
import { msToKnots } from '../../utils/formatters';

const styles = {
  container: {
    flex: 1,
    position: 'relative'
  },

  mapContainer: {
    height: '100%',
    width: '100%',
    backgroundColor: 'var(--bg-darkest)'
  },

  alertBanner: {
    position: 'absolute',
    top: '10px',
    left: '50%',
    transform: 'translateX(-50%)',
    zIndex: 1000,
    backgroundColor: 'rgba(255, 68, 68, 0.9)',
    border: '2px solid #ff4444',
    borderRadius: '4px',
    padding: '8px 16px',
    color: '#ffffff',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.875rem',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    textShadow: '0 0 10px rgba(255, 68, 68, 0.5)',
    animation: 'pulse 1s ease-in-out infinite'
  }
};

// Custom CSS for the map
const mapStyles = `
  .runway-tooltip {
    background-color: rgba(13, 18, 13, 0.95) !important;
    border: 1px solid var(--green-grid) !important;
    border-radius: 4px !important;
    padding: 8px !important;
    box-shadow: 0 0 10px rgba(0, 0, 0, 0.5) !important;
  }

  .runway-tooltip::before {
    display: none !important;
  }

  .ground-aircraft-icon {
    background: transparent !important;
    border: none !important;
  }

  .leaflet-tile-pane.surface-tiles {
    filter: saturate(0.3) brightness(0.8) contrast(1.1);
  }
`;

// Create custom icon for ground aircraft
const createGroundAircraftIcon = (heading, isOnRunway) => {
  const color = isOnRunway ? '#ffaa00' : '#22d3ee';
  const rotation = heading || 0;

  return L.divIcon({
    className: 'ground-aircraft-icon',
    html: `
      <div style="
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        transform: rotate(${rotation}deg);
      ">
        <svg viewBox="0 0 24 24" width="24" height="24">
          <path
            d="M12 2 L14 8 L20 10 L14 12 L12 20 L10 12 L4 10 L10 8 Z"
            fill="${color}"
            stroke="#000"
            stroke-width="0.5"
          />
        </svg>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
};

// Component to handle map view changes
const MapController = ({ center, zoom }) => {
  const map = useMap();

  useEffect(() => {
    map.setView(center, zoom, { animate: true, duration: 0.5 });
  }, [map, center, zoom]);

  return null;
};

/**
 * RunwayMap component
 *
 * @param {Object} props - Component props
 * @param {string} props.selectedAirport - Selected airport ICAO code
 * @param {Array} props.flights - All flight data
 * @returns {JSX.Element} Runway map with ground traffic
 */
const RunwayMap = ({ selectedAirport, flights }) => {
  const { t } = useTranslation();
  const mapRef = useRef(null);

  // Get airport data
  const airport = AIRPORTS.find(a => a.icao === selectedAirport);
  const runwayData = RUNWAYS[selectedAirport];
  const runways = runwayData?.runways || [];

  // Calculate map center (average of all runway centers)
  const mapCenter = useMemo(() => {
    if (runways.length === 0 && airport) {
      return [airport.latitude, airport.longitude];
    }
    if (runways.length === 0) {
      return [34.43, 135.24]; // Default to KIX
    }

    const centers = runways.map(r => getRunwayCenter(r));
    const avgLat = centers.reduce((sum, c) => sum + c.lat, 0) / centers.length;
    const avgLon = centers.reduce((sum, c) => sum + c.lon, 0) / centers.length;
    return [avgLat, avgLon];
  }, [runways, airport]);

  // Get ground aircraft
  const groundAircraft = useMemo(() => {
    return flights.filter(f => f.onGround && f.latitude && f.longitude);
  }, [flights]);

  // Calculate runway statuses and check for alerts
  const runwayStatuses = useMemo(() => {
    return runways.map(runway => ({
      runway,
      polygon: calculateRunwayPolygon(runway),
      status: getRunwayStatus(runway, flights)
    }));
  }, [runways, flights]);

  // Check if any runway has multiple traffic (alert condition)
  const hasAlert = runwayStatuses.some(rs => rs.status.status === 'multiple');

  // Determine if aircraft is on any runway
  const isAircraftOnRunway = (aircraft) => {
    return runwayStatuses.some(rs =>
      rs.status.aircraft.some(ac => ac.icao24 === aircraft.icao24)
    );
  };

  return (
    <div style={styles.container}>
      {/* Inject custom styles */}
      <style>{mapStyles}</style>

      {/* Alert banner */}
      {hasAlert && (
        <div style={styles.alertBanner}>
          {t('surface.multiple')}
        </div>
      )}

      {/* Map */}
      <MapContainer
        ref={mapRef}
        center={mapCenter}
        zoom={15}
        style={styles.mapContainer}
        zoomControl={true}
        attributionControl={true}
      >
        <MapController center={mapCenter} zoom={15} />

        {/* Satellite tile layer for better runway visibility */}
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
          className="surface-tiles"
        />

        {/* Runway polygons */}
        {runwayStatuses.map(({ runway, polygon, status }) => (
          <RunwayPolygon
            key={runway.id}
            positions={polygon}
            runway={runway}
            status={status.status}
            aircraftCount={status.count}
          />
        ))}

        {/* Ground aircraft markers */}
        {groundAircraft.map((aircraft) => (
          <Marker
            key={aircraft.icao24}
            position={[aircraft.latitude, aircraft.longitude]}
            icon={createGroundAircraftIcon(
              aircraft.trueTrack,
              isAircraftOnRunway(aircraft)
            )}
          >
            <Tooltip
              permanent={false}
              direction="top"
              offset={[0, -12]}
            >
              <div style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                backgroundColor: 'rgba(13, 18, 13, 0.95)',
                color: '#00ff00',
                padding: '4px 8px',
                borderRadius: '4px'
              }}>
                <strong>{aircraft.callsign || aircraft.icao24?.toUpperCase()}</strong>
                <br />
                <span style={{ fontSize: '10px', color: '#00cc00' }}>
                  {Math.round(msToKnots(aircraft.velocity) || 0)} kts
                </span>
              </div>
            </Tooltip>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default RunwayMap;
