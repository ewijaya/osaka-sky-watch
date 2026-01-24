/**
 * NavaidMarker.jsx
 *
 * Individual navigation aid marker for the map (VOR, NDB, Waypoint)
 */

import { Marker, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import { useTranslation } from 'react-i18next';

// Create SVG icons for different navaid types
const createNavaidIcon = (type) => {
  let svg;

  if (type.includes('VOR')) {
    // Hexagon shape for VOR
    svg = `
      <svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
        <polygon points="10,1 18,5 18,15 10,19 2,15 2,5"
          fill="rgba(0, 255, 255, 0.3)"
          stroke="#00ffff"
          stroke-width="1.5"/>
        <circle cx="10" cy="10" r="2" fill="#00ffff"/>
      </svg>
    `;
  } else if (type === 'NDB') {
    // Circle with dots for NDB
    svg = `
      <svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
        <circle cx="10" cy="10" r="8"
          fill="rgba(255, 0, 255, 0.2)"
          stroke="#ff00ff"
          stroke-width="1.5"
          stroke-dasharray="3,2"/>
        <circle cx="10" cy="10" r="3" fill="#ff00ff"/>
      </svg>
    `;
  } else if (type === 'WAYPOINT') {
    // Triangle for waypoint
    svg = `
      <svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
        <polygon points="8,2 14,14 2,14"
          fill="rgba(255, 255, 0, 0.3)"
          stroke="#ffff00"
          stroke-width="1.5"/>
      </svg>
    `;
  } else {
    // Default circle
    svg = `
      <svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
        <circle cx="8" cy="8" r="6"
          fill="rgba(255, 255, 255, 0.2)"
          stroke="#ffffff"
          stroke-width="1.5"/>
      </svg>
    `;
  }

  return L.divIcon({
    html: svg,
    className: 'navaid-icon',
    iconSize: type === 'WAYPOINT' ? [16, 16] : [20, 20],
    iconAnchor: type === 'WAYPOINT' ? [8, 8] : [10, 10]
  });
};

/**
 * NavaidMarker component
 *
 * @param {Object} props - Component props
 * @param {Object} props.navaid - Navigation aid data
 * @returns {JSX.Element} Leaflet marker for navaid
 */
const NavaidMarker = ({ navaid }) => {
  const { t } = useTranslation();
  const icon = createNavaidIcon(navaid.type);

  // Get type label for translation
  const getTypeLabel = (type) => {
    if (type.includes('VOR')) return t('navaid.vor');
    if (type === 'NDB') return t('navaid.ndb');
    if (type === 'WAYPOINT') return t('navaid.waypoint');
    return type;
  };

  // Get color based on type
  const getTypeColor = (type) => {
    if (type.includes('VOR')) return '#00ffff';
    if (type === 'NDB') return '#ff00ff';
    if (type === 'WAYPOINT') return '#ffff00';
    return '#ffffff';
  };

  return (
    <Marker
      position={[navaid.latitude, navaid.longitude]}
      icon={icon}
    >
      <Tooltip
        permanent={false}
        direction="top"
        offset={[0, -10]}
      >
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          color: getTypeColor(navaid.type),
          textAlign: 'center',
          backgroundColor: 'rgba(13, 18, 13, 0.95)',
          padding: '4px 8px',
          borderRadius: '4px',
          border: `1px solid ${getTypeColor(navaid.type)}40`
        }}>
          <strong>{navaid.id}</strong>
          <br />
          <span style={{ fontSize: '10px', opacity: 0.8 }}>
            {getTypeLabel(navaid.type)}
            {navaid.frequency && ` ${navaid.frequency}`}
          </span>
        </div>
      </Tooltip>
    </Marker>
  );
};

export default NavaidMarker;
