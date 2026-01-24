/**
 * LoadingSpinner.jsx
 *
 * Radar-themed loading spinner component
 * Shows animated radar sweep during data loading
 */

import { useTranslation } from 'react-i18next';

/**
 * Styles for the loading spinner component
 */
const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 20px',
    gap: '20px'
  },

  radarContainer: {
    position: 'relative',
    width: '80px',
    height: '80px'
  },

  // Outer ring of the radar
  radarRing: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    border: '2px solid var(--green-grid)',
    borderRadius: '50%'
  },

  // Inner ring
  radarRingInner: {
    position: 'absolute',
    top: '20%',
    left: '20%',
    width: '60%',
    height: '60%',
    border: '1px solid var(--green-grid)',
    borderRadius: '50%'
  },

  // Innermost ring
  radarRingCenter: {
    position: 'absolute',
    top: '40%',
    left: '40%',
    width: '20%',
    height: '20%',
    border: '1px solid var(--green-grid)',
    borderRadius: '50%'
  },

  // Center dot
  radarDot: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: '4px',
    height: '4px',
    backgroundColor: 'var(--green-primary)',
    borderRadius: '50%',
    transform: 'translate(-50%, -50%)',
    boxShadow: '0 0 10px var(--green-primary)'
  },

  // Sweep line that rotates
  radarSweep: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: '50%',
    height: '2px',
    backgroundColor: 'var(--green-primary)',
    transformOrigin: 'left center',
    animation: 'radarSweep 2s linear infinite',
    boxShadow: '0 0 10px var(--green-primary), 0 0 20px var(--green-primary)'
  },

  // Text label below spinner
  text: {
    color: 'var(--green-secondary)',
    fontSize: '0.875rem',
    textTransform: 'uppercase',
    letterSpacing: '2px',
    animation: 'pulse 2s ease-in-out infinite'
  }
};

/**
 * Loading spinner component
 *
 * @param {Object} props - Component props
 * @param {string} props.message - Custom loading message (optional)
 * @returns {JSX.Element} Loading spinner
 */
const LoadingSpinner = ({ message }) => {
  const { t } = useTranslation();

  return (
    <div style={styles.container}>
      {/* Radar animation */}
      <div style={styles.radarContainer}>
        {/* Concentric rings */}
        <div style={styles.radarRing} />
        <div style={styles.radarRingInner} />
        <div style={styles.radarRingCenter} />

        {/* Center dot */}
        <div style={styles.radarDot} />

        {/* Rotating sweep line */}
        <div style={styles.radarSweep} />
      </div>

      {/* Loading text */}
      <div style={styles.text}>
        {message || t('loading.scanning')}
      </div>
    </div>
  );
};

export default LoadingSpinner;
