/**
 * FlightTrail.jsx
 *
 * Visual trail showing aircraft's recent path
 * Draws a fading polyline behind each aircraft
 */

import { Polyline } from 'react-leaflet';
import { TRAIL_CONFIG, getAltitudeColor } from '../../utils/constants';

/**
 * Flight trail component
 *
 * @param {Object} props - Component props
 * @param {Array} props.positions - Array of {lat, lng} positions
 * @param {number} props.altitude - Aircraft altitude in meters
 * @param {boolean} props.onGround - Whether aircraft is on ground
 * @returns {JSX.Element|null} Polyline trail or null if not enough positions
 */
const FlightTrail = ({ positions, altitude, onGround, tipRef }) => {
  // Need at least 2 positions to draw a line
  if (!positions || positions.length < 2) {
    return null;
  }

  // Convert positions to Leaflet format [lat, lng]
  const latLngs = positions.map(pos => [pos.lat, pos.lng]);

  // Calculate opacity based on position in trail
  // Older positions are more transparent
  const getOpacity = (index, total) => {
    const baseOpacity = TRAIL_CONFIG.fadeOpacity;
    const maxOpacity = 0.8;
    const progress = index / (total - 1);
    return baseOpacity + (maxOpacity - baseOpacity) * progress;
  };

  // Get altitude-based color for the trail
  const trailColor = getAltitudeColor(altitude, onGround);

  return (
    <>
      {/* Draw trail as series of segments with fading opacity */}
      {latLngs.slice(0, -1).map((pos, index) => (
        <Polyline
          key={index}
          ref={index === latLngs.length - 2 ? tipRef : null}
          positions={[pos, latLngs[index + 1]]}
          pathOptions={{
            color: trailColor,
            weight: 2,
            opacity: getOpacity(index, latLngs.length),
            lineCap: 'round',
            lineJoin: 'round'
          }}
        />
      ))}
    </>
  );
};

export default FlightTrail;
