/**
 * RunwayPolygon.jsx
 *
 * Leaflet polygon component for rendering a runway on the map
 */

import { Polygon, Tooltip } from 'react-leaflet';
import { useTranslation } from 'react-i18next';

// Status colors for runways
const statusColors = {
  clear: {
    color: '#00ff00',
    fillColor: '#00ff00',
    fillOpacity: 0.2
  },
  occupied: {
    color: '#22d3ee',
    fillColor: '#22d3ee',
    fillOpacity: 0.3
  },
  multiple: {
    color: '#ffaa00',
    fillColor: '#ffaa00',
    fillOpacity: 0.4
  },
  alert: {
    color: '#ff4444',
    fillColor: '#ff4444',
    fillOpacity: 0.5
  }
};

/**
 * RunwayPolygon component
 *
 * @param {Object} props - Component props
 * @param {Array} props.positions - Polygon corner coordinates [[lat, lon], ...]
 * @param {Object} props.runway - Runway data object
 * @param {string} props.status - Runway status ('clear', 'occupied', 'multiple', 'alert')
 * @param {number} props.aircraftCount - Number of aircraft on runway
 * @returns {JSX.Element} Leaflet polygon for runway
 */
const RunwayPolygon = ({ positions, runway, status, aircraftCount }) => {
  const { t } = useTranslation();
  const colors = statusColors[status] || statusColors.clear;

  return (
    <Polygon
      positions={positions}
      pathOptions={{
        color: colors.color,
        fillColor: colors.fillColor,
        fillOpacity: colors.fillOpacity,
        weight: 2,
        dashArray: status === 'clear' ? '5, 5' : null
      }}
    >
      <Tooltip
        permanent={false}
        direction="center"
        className="runway-tooltip"
      >
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '12px',
          color: colors.color,
          textAlign: 'center'
        }}>
          <strong>{t('surface.runway')} {runway.id}</strong>
          <br />
          <span style={{ fontSize: '10px' }}>
            {t(`surface.${status}`)}
            {aircraftCount > 0 && ` (${aircraftCount} ${t('surface.aircraft')})`}
          </span>
        </div>
      </Tooltip>
    </Polygon>
  );
};

export default RunwayPolygon;
