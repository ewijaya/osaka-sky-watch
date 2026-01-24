/**
 * WeatherPanel.jsx
 *
 * Collapsible weather panel displaying KIX airport weather
 * Styled as a radar data readout panel
 */

import { useState } from 'react';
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
    minWidth: '220px',
    maxWidth: '280px'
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
    padding: '12px'
  },

  contentCollapsed: {
    display: 'none'
  },

  mainRow: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '8px',
    marginBottom: '8px'
  },

  temperature: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: 'var(--green-primary)',
    textShadow: '0 0 5px var(--green-primary)'
  },

  condition: {
    fontSize: '0.875rem',
    color: 'var(--green-secondary)'
  },

  detailRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.75rem',
    color: 'var(--green-dim)',
    marginBottom: '4px'
  },

  detailLabel: {
    minWidth: '80px'
  },

  detailValue: {
    color: 'var(--green-secondary)'
  },

  windArrow: {
    color: 'var(--green-primary)',
    fontSize: '0.875rem'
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
 * WeatherPanel component
 *
 * @param {Object} props - Component props
 * @param {Object} props.weather - Weather data object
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
          <span style={styles.headerTitle}>{t('weather.title')}</span>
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

          {weather && !isLoading && !error && (
            <>
              {/* Temperature and condition */}
              <div style={styles.mainRow}>
                <span style={styles.temperature}>{weather.temperature}°C</span>
                <span style={styles.condition}>{weather.weatherDescription}</span>
              </div>

              {/* Wind */}
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>{t('weather.wind')}:</span>
                <span style={styles.detailValue}>
                  {weather.windSpeed} km/h
                </span>
                <span style={styles.windArrow}>{weather.windArrow}</span>
                <span style={styles.detailValue}>{weather.windDirectionText}</span>
              </div>

              {/* Visibility */}
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>{t('weather.visibility')}:</span>
                <span style={styles.detailValue}>
                  {weather.visibility !== null ? `${weather.visibility} km` : 'N/A'}
                </span>
              </div>

              {/* Humidity */}
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>{t('weather.humidity')}:</span>
                <span style={styles.detailValue}>{weather.humidity}%</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default WeatherPanel;
