/**
 * NavaidToggle.jsx
 *
 * Toggle button for showing/hiding navigation aids on the map
 * Positioned below zoom controls in the map UI
 */

import { useMap } from 'react-leaflet';
import { useTranslation } from 'react-i18next';

const styles = {
  container: {
    position: 'absolute',
    bottom: '120px',
    right: '10px',
    zIndex: 1000
  },

  button: {
    width: '34px',
    height: '34px',
    backgroundColor: 'var(--bg-panel)',
    border: '1px solid var(--green-grid)',
    borderRadius: '4px',
    color: 'var(--green-dim)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '10px',
    fontFamily: 'var(--font-mono)',
    fontWeight: 'bold',
    transition: 'all 150ms ease'
  },

  buttonActive: {
    backgroundColor: 'var(--bg-hover)',
    borderColor: '#00ffff',
    color: '#00ffff',
    boxShadow: '0 0 8px rgba(0, 255, 255, 0.3)'
  }
};

// CSS for mobile positioning
const mobileStyles = `
  @media (max-width: 767px) {
    .navaid-toggle-container {
      bottom: 360px !important;
    }
  }
`;

/**
 * NavaidToggle component
 *
 * @param {Object} props - Component props
 * @param {boolean} props.isActive - Whether navaids are currently shown
 * @param {Function} props.onToggle - Handler for toggle action
 * @returns {JSX.Element} Toggle button
 */
const NavaidToggle = ({ isActive, onToggle }) => {
  const { t } = useTranslation();
  // useMap() is called to ensure we're inside MapContainer context
  useMap();

  return (
    <>
      <style>{mobileStyles}</style>
      <div
        className="navaid-toggle-container"
        style={styles.container}
      >
        <button
          onClick={onToggle}
          style={{
            ...styles.button,
            ...(isActive ? styles.buttonActive : {})
          }}
          title={t('navaid.toggle')}
          onMouseOver={(e) => {
            if (!isActive) {
              e.currentTarget.style.borderColor = 'var(--green-primary)';
              e.currentTarget.style.color = 'var(--green-primary)';
              e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
            }
          }}
          onMouseOut={(e) => {
            if (!isActive) {
              e.currentTarget.style.borderColor = 'var(--green-grid)';
              e.currentTarget.style.color = 'var(--green-dim)';
              e.currentTarget.style.backgroundColor = 'var(--bg-panel)';
            }
          }}
        >
          VOR
        </button>
      </div>
    </>
  );
};

export default NavaidToggle;
