/**
 * Header.jsx
 *
 * Main application header component
 * Contains the app title, banner message, and control buttons
 */

import { APP_VERSION, BANNER_MESSAGE, TRANSLATIONS } from '../../utils/constants';
import RefreshIndicator from './RefreshIndicator';
import SoundToggle from './SoundToggle';

/**
 * Styles for the header component
 */
const styles = {
  header: {
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: 'var(--bg-panel)',
    borderBottom: '1px solid var(--green-grid)',
    padding: '12px 20px',
    gap: '8px'
  },

  topRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px'
  },

  titleSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },

  logo: {
    width: '24px',
    height: '24px',
    backgroundColor: 'var(--green-primary)',
    borderRadius: '50%',
    boxShadow: '0 0 10px var(--green-primary), 0 0 20px var(--green-primary)',
    animation: 'pulse 2s ease-in-out infinite'
  },

  title: {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    color: 'var(--green-primary)',
    textShadow: '0 0 5px var(--green-primary), 0 0 10px var(--green-primary)',
    letterSpacing: '2px',
    textTransform: 'uppercase'
  },

  version: {
    fontSize: '0.625rem',
    color: 'var(--green-dim)',
    marginLeft: '8px'
  },

  controls: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },

  button: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    backgroundColor: 'transparent',
    border: '1px solid var(--green-grid)',
    color: 'var(--green-secondary)',
    cursor: 'pointer',
    transition: 'all 150ms ease',
    fontSize: '16px'
  },

  bannerContainer: {
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--green-grid)',
    borderRadius: '4px',
    padding: '8px 16px',
    marginTop: '4px'
  },

  bannerText: {
    color: 'var(--green-highlight)',
    fontSize: '0.875rem',
    textAlign: 'center',
    fontStyle: 'italic',
    textShadow: '0 0 5px var(--green-primary)'
  },

  bottomRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '8px'
  },

  statsContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    fontSize: '0.75rem',
    color: 'var(--green-dim)'
  },

  statItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },

  statValue: {
    color: 'var(--green-primary)'
  },

  // Mobile hamburger menu
  menuButton: {
    display: 'none'
  }
};

// Mobile styles media query would be applied via className in real app
const mobileStyles = `
  @media (max-width: 767px) {
    .header-menu-button {
      display: flex !important;
    }
    .header-controls {
      display: none !important;
    }
    .header-controls.open {
      display: flex !important;
      position: absolute;
      top: 60px;
      right: 12px;
      background: var(--bg-panel);
      padding: 12px;
      border: 1px solid var(--green-grid);
      flex-direction: column;
      gap: 8px;
      z-index: 1000;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
    }
    .header-top-row {
      position: relative;
    }
  }
`;

/**
 * Header component
 *
 * @param {Object} props - Component props
 * @param {number} props.flightCount - Number of flights currently tracked
 * @param {number} props.filteredCount - Number of flights after filtering
 * @param {number} props.lastUpdated - Unix timestamp of last update
 * @param {boolean} props.isRefreshing - Whether data is currently being fetched
 * @param {number} props.refreshCount - Counter for refresh cycles
 * @param {Function} props.onAboutClick - Handler for About button
 * @param {Function} props.onMenuClick - Handler for mobile menu
 * @param {boolean} props.isMobileMenuOpen - Whether mobile menu is open
 * @param {boolean} props.isMuted - Whether sound is muted
 * @param {Function} props.onSoundToggle - Handler for sound toggle
 * @returns {JSX.Element} Header component
 */
const Header = ({
  flightCount = 0,
  filteredCount = 0,
  lastUpdated,
  isRefreshing,
  refreshCount,
  onAboutClick,
  onMenuClick,
  isMobileMenuOpen = false,
  isMuted = true,
  onSoundToggle
}) => {
  return (
    <>
      {/* Inject mobile styles */}
      <style>{mobileStyles}</style>

      <header style={styles.header}>
        {/* Top row: Title and controls */}
        <div style={styles.topRow} className="header-top-row">
          {/* Logo and title */}
          <div style={styles.titleSection}>
            <div style={styles.logo} />
            <h1 style={styles.title}>
              OSAKA SKY WATCH
              <span style={styles.version}>v{APP_VERSION}</span>
            </h1>
          </div>

          {/* Control buttons */}
          <div style={styles.controls} className={`header-controls${isMobileMenuOpen ? ' open' : ''}`}>
            {/* Sound toggle button */}
            <SoundToggle isMuted={isMuted} onToggle={onSoundToggle} />

            {/* About button */}
            <button
              style={styles.button}
              onClick={onAboutClick}
              title={TRANSLATIONS.about}
              onMouseOver={(e) => {
                e.target.style.borderColor = 'var(--green-primary)';
                e.target.style.color = 'var(--green-primary)';
              }}
              onMouseOut={(e) => {
                e.target.style.borderColor = 'var(--green-grid)';
                e.target.style.color = 'var(--green-secondary)';
              }}
            >
              ?
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            style={{ ...styles.button, ...styles.menuButton }}
            className="header-menu-button"
            onClick={onMenuClick}
            title="Menu"
          >
            ≡
          </button>
        </div>

        {/* Banner message for Alex */}
        <div style={styles.bannerContainer}>
          <p style={styles.bannerText}>"{BANNER_MESSAGE}"</p>
        </div>

        {/* Bottom row: Stats and refresh indicator */}
        <div style={styles.bottomRow}>
          {/* Flight stats */}
          <div style={styles.statsContainer}>
            <div style={styles.statItem}>
              <span>{TRANSLATIONS.aircraft}:</span>
              <span style={styles.statValue}>
                {filteredCount !== flightCount
                  ? `${filteredCount}/${flightCount}`
                  : flightCount
                }
              </span>
            </div>
          </div>

          {/* Refresh indicator */}
          <RefreshIndicator
            isRefreshing={isRefreshing}
            refreshCount={refreshCount}
            lastUpdated={lastUpdated}
          />
        </div>
      </header>
    </>
  );
};

export default Header;
