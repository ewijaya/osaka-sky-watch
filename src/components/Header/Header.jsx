/**
 * Header.jsx
 *
 * Main application header component
 * Contains the app title, banner message, and control buttons
 */

import { useTranslation } from 'react-i18next';
import { APP_VERSION } from '../../utils/constants';
import RefreshIndicator from './RefreshIndicator';
import SoundToggle from './SoundToggle';
import ThemeToggle from './ThemeToggle';
import LanguageSelector from './LanguageSelector';
import ViewModeToggle from './ViewModeToggle';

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

  demoIndicator: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '2px 8px',
    backgroundColor: 'rgba(255, 165, 0, 0.2)',
    border: '1px solid orange',
    borderRadius: '4px',
    color: 'orange',
    fontSize: '0.625rem',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginLeft: '8px'
  }
};

// Mobile styles - keep controls always visible, hide hamburger menu
const mobileStyles = `
  @media (max-width: 767px) {
    .header-menu-button {
      display: none !important;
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
 * @param {boolean} props.isSampleData - Whether showing sample data (API unavailable)
 * @param {number} props.refreshCount - Counter for refresh cycles
 * @param {Function} props.onAboutClick - Handler for About button
 * @param {boolean} props.isMuted - Whether sound is muted
 * @param {Function} props.onSoundToggle - Handler for sound toggle
 * @param {string} props.viewMode - Current view mode ('radar' or 'surface')
 * @param {Function} props.onViewModeChange - Handler for view mode change
 * @param {string} props.theme - Current theme ('dark' or 'light')
 * @param {Function} props.onThemeToggle - Handler for theme toggle
 * @returns {JSX.Element} Header component
 */
const Header = ({
  flightCount = 0,
  filteredCount = 0,
  lastUpdated,
  isRefreshing,
  isSampleData = false,
  refreshCount,
  onAboutClick,
  isMuted = true,
  onSoundToggle,
  viewMode = 'radar',
  onViewModeChange,
  theme = 'dark',
  onThemeToggle
}) => {
  const { t } = useTranslation();

  return (
    <>
      {/* Inject mobile styles */}
      <style>{mobileStyles}</style>

      <header style={styles.header}>
        {/* Top row: Title and controls */}
        <div style={styles.topRow}>
          {/* Logo and title */}
          <div style={styles.titleSection}>
            <div style={styles.logo} />
            <h1 style={styles.title}>
              {t('header.title')}
              <span style={styles.version}>v{APP_VERSION}</span>
            </h1>
            {/* View mode toggle */}
            <ViewModeToggle mode={viewMode} onModeChange={onViewModeChange} />
          </div>

          {/* Control buttons */}
          <div style={styles.controls}>
            {/* Language selector */}
            <LanguageSelector />

            {/* Theme toggle button */}
            <ThemeToggle theme={theme} onToggle={onThemeToggle} />

            {/* Sound toggle button */}
            <SoundToggle isMuted={isMuted} onToggle={onSoundToggle} />

            {/* About button */}
            <button
              style={styles.button}
              onClick={onAboutClick}
              title={t('about.title')}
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
        </div>

        {/* Banner message for Alex */}
        <div style={styles.bannerContainer}>
          <p style={styles.bannerText}>
            "{t('banner.quote')}"
            {t('banner.attribution') && (
              <>
                <br />
                — {t('banner.attribution')}
              </>
            )}
          </p>
        </div>

        {/* Bottom row: Stats and refresh indicator */}
        <div style={styles.bottomRow}>
          {/* Flight stats */}
          <div style={styles.statsContainer}>
            <div style={styles.statItem}>
              <span>{t('header.aircraft')}:</span>
              <span style={styles.statValue}>
                {filteredCount !== flightCount
                  ? `${filteredCount}/${flightCount}`
                  : flightCount
                }
              </span>
              {isSampleData && (
                <span style={styles.demoIndicator}>
                  DEMO
                </span>
              )}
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
