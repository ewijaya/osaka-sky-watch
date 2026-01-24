/**
 * NavaidLayer.jsx
 *
 * Layer component containing all navigation aids for the Kansai region
 */

import NavaidMarker from './NavaidMarker';
import { NAVAIDS } from '../../data/navaids';

/**
 * NavaidLayer component
 *
 * @param {Object} props - Component props
 * @param {boolean} props.visible - Whether to show the navaid layer
 * @returns {JSX.Element|null} Collection of navaid markers or null if hidden
 */
const NavaidLayer = ({ visible }) => {
  if (!visible) return null;

  return (
    <>
      {NAVAIDS.map((navaid) => (
        <NavaidMarker key={navaid.id} navaid={navaid} />
      ))}
    </>
  );
};

export default NavaidLayer;
