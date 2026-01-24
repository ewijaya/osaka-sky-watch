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
 * Styles for the header component - Retro ATC Console
 */
const styles = {
  header: {
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: 'var(--bg-panel)',
    borderBottom: '2px solid var(--green-grid)',
    padding: '14px 24px 12px',
    gap: '10px',
    position: 'relative',
    boxShadow: '0 4px 24px rgba(0, 0, 0, 0.4)'
  },

  // Decorative top border accent
  headerAccent: {
    position: 'absolute',
    top: 0,
    left: '24px',
    right: '24px',
    height: '2px',
    background: 'linear-gradient(90deg, transparent, var(--green-dim), var(--green-primary), var(--green-dim), transparent)',
    opacity: 0.8
  },

  topRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '16px'
  },

  titleSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },

  logo: {
    width: '28px',
    height: '28px',
    backgroundColor: 'var(--green-primary)',
    borderRadius: '50%',
    boxShadow: '0 0 8px var(--green-primary), 0 0 16px var(--green-glow), inset 0 0 6px rgba(255,255,255,0.3)',
    animation: 'pulseGlow 2.5s ease-in-out infinite',
    position: 'relative'
  },

  title: {
    fontFamily: "'Orbitron', 'Share Tech Mono', monospace",
    fontSize: '1.35rem',
    fontWeight: '700',
    color: 'var(--green-primary)',
    textShadow: 'var(--glow-text)',
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    display: 'flex',
    alignItems: 'baseline',
    gap: '8px'
  },

  version: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.6rem',
    fontWeight: '400',
    color: 'var(--green-dim)',
    letterSpacing: '0.1em',
    opacity: 0.7
  },

  controls: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },

  button: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '38px',
    height: '38px',
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--green-grid)',
    borderRadius: '2px',
    color: 'var(--green-dim)',
    cursor: 'pointer',
    transition: 'all var(--transition-fast)',
    fontSize: '15px',
    position: 'relative',
    overflow: 'hidden'
  },

  bannerContainer: {
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--green-grid)',
    borderRadius: '2px',
    padding: '10px 20px',
    position: 'relative',
    overflow: 'hidden'
  },

  bannerText: {
    fontFamily: "'JetBrains Mono', monospace",
    color: 'var(--green-secondary)',
    fontSize: '0.8rem',
    textAlign: 'center',
    fontStyle: 'italic',
    fontWeight: '300',
    textShadow: 'var(--glow-subtle)',
    letterSpacing: '0.05em',
    lineHeight: '1.6'
  },

  bottomRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px',
    paddingTop: '4px',
    borderTop: '1px solid var(--green-grid)',
    marginTop: '2px'
  },

  statsContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.75rem',
    color: 'var(--green-dim)'
  },

  statItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    letterSpacing: '0.1em'
  },

  statLabel: {
    textTransform: 'uppercase',
    fontSize: '0.65rem',
    opacity: 0.8
  },

  statValue: {
    color: 'var(--green-primary)',
    fontWeight: '500',
    textShadow: 'var(--glow-subtle)',
    fontVariantNumeric: 'tabular-nums'
  },

  demoIndicator: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '3px 10px',
    backgroundColor: 'rgba(255, 191, 0, 0.15)',
    border: '1px solid var(--amber-dim)',
    borderRadius: '2px',
    color: 'var(--amber-primary)',
    fontFamily: "'Orbitron', monospace",
    fontSize: '0.55rem',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.15em',
    marginLeft: '12px',
    textShadow: '0 0 4px var(--amber-glow)',
    animation: 'pulse 2s ease-in-out infinite'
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
        {/* Decorative top accent line */}
        <div style={styles.headerAccent} />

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
