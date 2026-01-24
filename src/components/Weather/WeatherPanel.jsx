/**
 * WeatherPanel.jsx
 *
 * Collapsible weather panel displaying weather for all 3 airports
 * Styled as a radar data readout panel with compact stacked cards
 */

import { useTranslation } from 'react-i18next';
import { useLocalStorage } from '../../hooks/useLocalStorage';

/**
 * Styles for the weather panel
 */
const styles = {
  container: {
    position: 'absolute',
    bottom: '20px',
    left: '20px',
    zIndex: 1000,
    fontFamily: 'var(--font-mono)',
    minWidth: '240px',
    maxWidth: '300px'
  },

  panel: {
    backgroundColor: 'var(--bg-panel)',
    border: '1px solid var(--green-grid)',
    borderRadius: '4px',
    overflow: 'hidden',
    boxShadow: '0 0 10px rgba(0, 255, 0, 0.1)'
  },

  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 12px',
    backgroundColor: 'var(--bg-card)',
    borderBottom: '1px solid var(--green-grid)',
    cursor: 'pointer',
    userSelect: 'none'
  },

  headerTitle: {
    fontSize: '0.75rem',
    fontWeight: 'bold',
    color: 'var(--green-primary)',
    letterSpacing: '1px',
    textTransform: 'uppercase'
  },

  collapseButton: {
    width: '20px',
    height: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    border: '1px solid var(--green-grid)',
    color: 'var(--green-secondary)',
    cursor: 'pointer',
    fontSize: '12px',
    lineHeight: 1,
    padding: 0
  },

  content: {
    padding: '8px'
  },

  contentCollapsed: {
    display: 'none'
  },

  // Compact airport weather card
  airportCard: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '6px 8px',
    borderBottom: '1px solid var(--green-grid)',
    gap: '8px'
  },

  airportCardLast: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '6px 8px',
    gap: '8px'
  },

  airportCode: {
    fontSize: '0.75rem',
    fontWeight: 'bold',
    color: 'var(--green-primary)',
    minWidth: '32px',
    textShadow: '0 0 5px var(--green-primary)'
  },

  tempCondition: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flex: 1
  },

  temperature: {
    fontSize: '0.875rem',
    fontWeight: 'bold',
    color: 'var(--green-secondary)',
    minWidth: '42px'
  },

  condition: {
    fontSize: '0.7rem',
    color: 'var(--green-dim)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: '90px'
  },

  windInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '3px',
    fontSize: '0.7rem',
    color: 'var(--green-dim)'
  },

  windArrow: {
    color: 'var(--green-primary)',
    fontSize: '0.75rem'
  },

  loading: {
    padding: '12px',
    fontSize: '0.75rem',
    color: 'var(--green-dim)',
    textAlign: 'center'
  },

  error: {
    padding: '12px',
    fontSize: '0.75rem',
    color: 'var(--amber-warning)',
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
