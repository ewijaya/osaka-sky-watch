/**
 * WeatherPanel.jsx
 *
 * Collapsible weather panel displaying weather for all 3 airports
 * Styled as a radar data readout panel with compact stacked cards
 */

import { useTranslation } from 'react-i18next';
import { useLocalStorage } from '../../hooks/useLocalStorage';

/**
 * Styles for the weather panel - ATC METAR Display
 */
const styles = {
  container: {
    position: 'absolute',
    bottom: '24px',
    left: '24px',
    zIndex: 1000,
    fontFamily: "'JetBrains Mono', monospace",
    minWidth: '260px',
    maxWidth: '320px'
  },

  panel: {
    backgroundColor: 'var(--bg-panel)',
    border: '1px solid var(--green-grid)',
    borderRadius: '2px',
    overflow: 'hidden',
    boxShadow: 'var(--shadow-panel)',
    position: 'relative'
  },

  // Corner accents
  panelAccentTL: {
    position: 'absolute',
    top: '-1px',
    left: '-1px',
    width: '10px',
    height: '10px',
    borderTop: '2px solid var(--green-dim)',
    borderLeft: '2px solid var(--green-dim)',
    borderRadius: '2px 0 0 0',
    opacity: 0.7
  },

  panelAccentBR: {
    position: 'absolute',
    bottom: '-1px',
    right: '-1px',
    width: '10px',
    height: '10px',
    borderBottom: '2px solid var(--green-dim)',
    borderRight: '2px solid var(--green-dim)',
    borderRadius: '0 0 2px 0',
    opacity: 0.7
  },

  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 14px',
    background: 'linear-gradient(180deg, var(--bg-card) 0%, var(--bg-panel) 100%)',
    borderBottom: '1px solid var(--green-grid)',
    cursor: 'pointer',
    userSelect: 'none'
  },

  headerTitle: {
    fontFamily: "'Orbitron', 'Share Tech Mono', monospace",
    fontSize: '0.65rem',
    fontWeight: '600',
    color: 'var(--green-primary)',
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    textShadow: 'var(--glow-subtle)'
  },

  collapseButton: {
    width: '22px',
    height: '22px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--green-grid)',
    borderRadius: '2px',
    color: 'var(--green-dim)',
    cursor: 'pointer',
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '14px',
    lineHeight: 1,
    padding: 0,
    transition: 'all var(--transition-fast)'
  },

  content: {
    padding: '6px'
  },

  contentCollapsed: {
    display: 'none'
  },

  // Compact airport weather card
  airportCard: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 10px',
    borderBottom: '1px solid var(--green-grid)',
    gap: '10px',
    transition: 'background-color var(--transition-fast)'
  },

  airportCardLast: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 10px',
    gap: '10px'
  },

  airportCode: {
    fontFamily: "'Orbitron', monospace",
    fontSize: '0.7rem',
    fontWeight: '600',
    color: 'var(--green-primary)',
    minWidth: '36px',
    textShadow: 'var(--glow-subtle)',
    letterSpacing: '0.1em'
  },

  tempCondition: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flex: 1
  },

  temperature: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.85rem',
    fontWeight: '500',
    color: 'var(--green-secondary)',
    minWidth: '44px',
    fontVariantNumeric: 'tabular-nums'
  },

  condition: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.6rem',
    color: 'var(--green-dim)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: '80px',
    letterSpacing: '0.02em'
  },

  windInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.65rem',
    color: 'var(--green-dim)'
  },

  windArrow: {
    color: 'var(--green-secondary)',
    fontSize: '0.8rem',
    textShadow: 'var(--glow-subtle)'
  },

  loading: {
    padding: '16px',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.7rem',
    color: 'var(--green-dim)',
    textAlign: 'center',
    letterSpacing: '0.1em'
  },

  error: {
    padding: '16px',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.7rem',
    color: 'var(--amber-primary)',
    textAlign: 'center'
  }
};

/**
 * Single airport weather row component
 */
const AirportWeatherRow = ({ weather, isLast, t }) => {
  // Get translated weather description
  const weatherDescription = t(`weatherCodes.${weather.weatherCodeKey}`, weather.weatherCodeKey);

  return (
    <div style={isLast ? styles.airportCardLast : styles.airportCard}>
      {/* Airport code */}
      <span style={styles.airportCode}>{weather.airportCode}</span>

      {/* Temperature and condition */}
      <div style={styles.tempCondition}>
        <span style={styles.temperature}>{weather.temperature}°C</span>
        <span style={styles.condition}>{weatherDescription}</span>
      </div>

      {/* Wind info */}
      <div style={styles.windInfo}>
        <span style={styles.windArrow}>{weather.windArrow}</span>
        <span>{weather.windSpeed}</span>
      </div>
    </div>
  );
};

/**
 * WeatherPanel component
 *
 * @param {Object} props - Component props
 * @param {Object[]} props.weather - Array of weather data objects for each airport
 * @param {boolean} props.isLoading - Loading state
 * @param {string} props.error - Error message
 * @returns {JSX.Element} WeatherPanel component
 */
const WeatherPanel = ({ weather, isLoading, error }) => {
  const { t } = useTranslation();

  // Collapsed state persisted to localStorage
  const [isCollapsed, setIsCollapsed] = useLocalStorage('weatherPanelCollapsed', false);

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <div style={styles.container}>
      <div style={styles.panel}>
        {/* Corner accents */}
        <div style={styles.panelAccentTL} />
        <div style={styles.panelAccentBR} />

        {/* Header */}
        <div style={styles.header} onClick={toggleCollapse}>
          <span style={styles.headerTitle}>{t('weather.titleAll', 'WEATHER')}</span>
          <button
            style={styles.collapseButton}
            onClick={(e) => {
              e.stopPropagation();
              toggleCollapse();
            }}
            title={isCollapsed ? t('weather.expand') : t('weather.collapse')}
          >
            {isCollapsed ? '+' : '−'}
          </button>
        </div>

        {/* Content */}
        <div style={isCollapsed ? styles.contentCollapsed : styles.content}>
          {isLoading && (
            <div style={styles.loading}>{t('weather.loading')}</div>
          )}

          {error && !isLoading && (
            <div style={styles.error}>{error}</div>
          )}

          {weather && Array.isArray(weather) && !isLoading && !error && (
            weather.map((airportWeather, index) => (
              <AirportWeatherRow
                key={airportWeather.airportCode}
                weather={airportWeather}
                isLast={index === weather.length - 1}
                t={t}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default WeatherPanel;
