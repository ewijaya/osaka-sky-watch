/**
 * VesselTrail.jsx
 *
 * Visual wake trail showing vessel's recent path
 * Draws a fading polyline behind each vessel
 */

import { Polyline } from 'react-leaflet';
import { TRAIL_CONFIG } from '../../utils/constants';

const getSpeedColor = (speed) => {
  if (speed < 0.5) return '#9ca3af';
  if (speed < 3) return '#60a5fa';
  if (speed < 8) return '#22d3ee';
  if (speed < 15) return '#4ade80';
  if (speed < 25) return '#fbbf24';
  return '#f87171';
};

const VesselTrail = ({ positions, speed }) => {
  if (!positions || positions.length < 2) {
    return null;
  }

  const latLngs = positions.map(pos => [pos.lat, pos.lng]);
  const trailColor = getSpeedColor(speed || 0);

  const getOpacity = (index, total) => {
    const baseOpacity = TRAIL_CONFIG.fadeOpacity;
    const maxOpacity = 0.8;
    const progress = index / (total - 1);
    return baseOpacity + (maxOpacity - baseOpacity) * progress;
  };

  return (
    <>
      {latLngs.slice(0, -1).map((pos, index) => (
        <Polyline
          key={index}
          positions={[pos, latLngs[index + 1]]}
          pathOptions={{
            color: trailColor,
            weight: 2,
            opacity: getOpacity(index, latLngs.length),
            lineCap: 'round',
            lineJoin: 'round',
            dashArray: '4, 4'
          }}
        />
      ))}
    </>
  );
};

export default VesselTrail;
