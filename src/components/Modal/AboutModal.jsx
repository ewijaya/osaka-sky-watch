/**
 * AboutModal.jsx
 *
 * About modal dialog with hidden Easter egg
 * Reveals AI credit after 5 clicks on the special area
 */

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { APP_VERSION, AIRPORTS } from '../../utils/constants';

/**
 * Styles for the about modal component
 */
const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    animation: 'fadeIn 200ms ease-out'
  },

  modal: {
    backgroundColor: 'var(--bg-panel)',
    border: '1px solid var(--green-grid)',
    borderRadius: '4px',
    width: '90%',
    maxWidth: '400px',
    maxHeight: '90vh',
    overflow: 'auto',
    animation: 'slideUp 300ms ease-out'
  },

  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 20px',
    borderBottom: '1px solid var(--green-grid)'
  },

  headerTitle: {
    fontSize: '0.875rem',
    fontWeight: 'bold',
    color: 'var(--green-primary)',
    textTransform: 'uppercase',
    letterSpacing: '2px'
  },

  closeButton: {
    background: 'none',
    border: 'none',
    color: 'var(--green-dim)',
    fontSize: '20px',
    cursor: 'pointer',
    padding: '4px 8px',
    transition: 'color 150ms ease'
  },

  content: {
    padding: '24px 20px',
    textAlign: 'center'
  },

  appName: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: 'var(--green-primary)',
    textShadow: '0 0 10px var(--green-primary)',
    marginBottom: '8px',
    textTransform: 'uppercase',
    letterSpacing: '3px'
  },

  version: {
    fontSize: '0.875rem',
    color: 'var(--green-secondary)',
    marginBottom: '24px'
  },

  description: {
    color: 'var(--green-dim)',
    fontSize: '0.875rem',
    lineHeight: '1.6',
    marginBottom: '24px'
  },

  divider: {
    height: '1px',
    backgroundColor: 'var(--green-grid)',
    margin: '20px 0'
  },

  infoSection: {
    marginBottom: '16px'
  },

  infoLabel: {
    fontSize: '0.75rem',
    color: 'var(--green-dim)',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginBottom: '4px'
  },

  infoValue: {
    fontSize: '0.875rem',
    color: 'var(--green-secondary)'
  },

  // Easter egg area (subtle, clickable)
  easterEggArea: {
    marginTop: '20px',
    padding: '12px',
    cursor: 'pointer',
    userSelect: 'none',
    borderRadius: '4px',
    transition: 'background-color 150ms ease'
  },

  easterEggHint: {
    fontSize: '0.625rem',
    color: 'var(--green-grid)',
    fontStyle: 'italic',
    transition: 'color 300ms ease'
  },

  easterEggRevealed: {
    marginTop: '20px',
    padding: '16px',
    backgroundColor: 'rgba(0, 255, 0, 0.1)',
    border: '1px solid var(--green-secondary)',
    borderRadius: '4px',
    animation: 'fadeIn 500ms ease-out'
  },

  easterEggIcon: {
    fontSize: '24px',
    marginBottom: '8px'
  },

  easterEggText: {
    fontSize: '0.875rem',
    color: 'var(--green-highlight)',
    textShadow: '0 0 5px var(--green-primary)',
    fontWeight: 'bold'
  },

  author: {
    marginTop: '24px',
    fontSize: '0.75rem',
    color: 'var(--green-dim)'
  }
};

/**
 * About modal component with Easter egg
 *
 * @param {Object} props - Component props
 * @param {boolean} props.isOpen - Whether modal is visible
 * @param {Function} props.onClose - Handler to close modal
 * @returns {JSX.Element|null} Modal or null if not open
 */
const AboutModal = ({ isOpen, onClose }) => {
  const { t } = useTranslation();

  // Easter egg click counter
  const [clickCount, setClickCount] = useState(0);

  // Easter egg is revealed after 5 clicks
  const isEasterEggRevealed = clickCount >= 5;

  // Handle click on Easter egg area
  const handleEasterEggClick = () => {
    if (clickCount < 5) {
      setClickCount(prev => prev + 1);
    }
  };

  // Handle overlay click (close modal)
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Don't render if not open
  if (!isOpen) return null;

  return (
    <div style={styles.overlay} onClick={handleOverlayClick}>
      <div style={styles.modal}>
        {/* Header */}
        <div style={styles.header}>
          <h2 style={styles.headerTitle}>{t('about.title')}</h2>
          <button
            style={styles.closeButton}
            onClick={onClose}
            onMouseOver={(e) => e.target.style.color = 'var(--green-primary)'}
            onMouseOut={(e) => e.target.style.color = 'var(--green-dim)'}
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div style={styles.content}>
          {/* App title */}
          <h1 style={styles.appName}>{t('header.title')}</h1>
          <p style={styles.version}>Version {APP_VERSION}</p>

          {/* Description */}
          <p style={styles.description}>
            {t('about.description')}
          </p>

          <div style={styles.divider} />

          {/* Airport info */}
          <div style={styles.infoSection}>
            <p style={styles.infoLabel}>{t('about.airports')}</p>
            {AIRPORTS.map(airport => (
              <p key={airport.iata} style={styles.infoValue}>
                {airport.iata} / {airport.icao}
              </p>
            ))}
          </div>

          {/* Data source */}
          <div style={styles.infoSection}>
            <p style={styles.infoLabel}>{t('about.dataSource')}</p>
            <p style={styles.infoValue}>
              <a href="https://adsb.fi/">adsb.fi</a> · <a href="https://www.adsb.lol/">adsb.lol</a>
              {' '}(<a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a>) · Skywayz
            </p>
          </div>

          <div style={styles.divider} />

          {/* Limitations */}
          <div style={styles.infoSection}>
            <p style={styles.infoLabel}>{t('about.limitations', 'Limitations')}</p>
            <p style={{...styles.infoValue, fontSize: '0.75rem', lineHeight: '1.5', textAlign: 'left'}}>
              {t('about.limitationsText', 'Arrivals/Departures are estimated based on altitude and vertical rate. The API does not provide origin/destination data, so we cannot determine which specific airport a flight is using.')}
            </p>
          </div>

          <div style={styles.divider} />

          {/* Author */}
          <div style={styles.infoSection}>
            <p style={styles.infoLabel}>{t('about.createdBy')}</p>
            <p style={styles.infoValue}>Edward Wijaya</p>
          </div>

          {/* Easter egg area */}
          {!isEasterEggRevealed ? (
            <div
              style={{
                ...styles.easterEggArea,
                backgroundColor: clickCount > 0
                  ? `rgba(0, 255, 0, ${0.02 * clickCount})`
                  : 'transparent'
              }}
              onClick={handleEasterEggClick}
            >
              <p
                style={{
                  ...styles.easterEggHint,
                  color: clickCount > 0
                    ? `rgba(0, ${100 + clickCount * 30}, 0, 1)`
                    : 'var(--green-grid)'
                }}
              >
                {clickCount === 0 && t('about.easterEgg.hint1')}
                {clickCount === 1 && t('about.easterEgg.hint2')}
                {clickCount === 2 && t('about.easterEgg.hint3')}
                {clickCount === 3 && t('about.easterEgg.hint4')}
                {clickCount === 4 && t('about.easterEgg.hint5')}
              </p>
            </div>
          ) : (
            <div style={styles.easterEggRevealed}>
              <div style={styles.easterEggIcon}>🤖</div>
              <p style={styles.easterEggText}>
                {t('about.builtWith')}
              </p>
            </div>
          )}

          {/* Year */}
          <p style={styles.author}>
            © 2026
          </p>
        </div>
      </div>
    </div>
  );
};

export default AboutModal;
