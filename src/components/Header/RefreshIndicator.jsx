/**
 * RefreshIndicator.jsx
 *
 * Visual indicator showing refresh status and countdown
 * Displays last updated time and countdown to next refresh
 */

import { useTranslation } from 'react-i18next';
import { useRefreshTimer } from '../../hooks/useRefreshTimer';
import { formatJSTTime } from '../../utils/formatters';

/**
 * Styles for the refresh indicator component - Radar Sync Display
 */
const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.7rem'
  },

  statusSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: 'var(--green-dim)'
  },

  refreshingDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    position: 'relative'
  },

  refreshingDotActive: {
    backgroundColor: 'var(--green-highlight)',
    boxShadow: '0 0 8px var(--green-highlight), 0 0 16px var(--green-glow)',
    animation: 'pulseGlow 1s ease-in-out infinite'
  },

  refreshingDotIdle: {
    backgroundColor: 'var(--green-secondary)',
    boxShadow: '0 0 6px var(--green-glow)',
    animation: 'pulse 2.5s ease-in-out infinite'
  },

  statusText: {
    color: 'var(--green-secondary)',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    fontSize: '0.6rem'
  },

  progressContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },

  progressBar: {
    width: '100px',
    height: '4px',
    backgroundColor: 'var(--bg-card)',
    borderRadius: '1px',
    overflow: 'hidden',
    border: '1px solid var(--green-grid)',
    position: 'relative'
  },

  progressFill: {
    height: '100%',
    backgroundColor: 'var(--green-secondary)',
    transition: 'width 1s linear',
    boxShadow: '0 0 6px var(--green-glow)',
    position: 'relative'
  },

  countdown: {
    color: 'var(--green-primary)',
    minWidth: '32px',
    textAlign: 'right',
    fontVariantNumeric: 'tabular-nums',
    textShadow: 'var(--glow-subtle)'
  },

  lastUpdated: {
    color: 'var(--green-dim)',
    marginLeft: '8px',
    fontVariantNumeric: 'tabular-nums',
    letterSpacing: '0.05em',
    opacity: 0.8
  }
};

/**
 * Refresh indicator component
 *
 * @param {Object} props - Component props
 * @param {boolean} props.isRefreshing - Whether data is currently being fetched
 * @param {number} props.refreshCount - Counter for refresh cycles
 * @param {number} props.lastUpdated - Unix timestamp of last update
 * @returns {JSX.Element} Refresh indicator
 */
const RefreshIndicator = ({ isRefreshing, refreshCount, lastUpdated }) => {
  const { t } = useTranslation();

  // Get countdown timer state
  const { secondsRemaining, progress } = useRefreshTimer(refreshCount);

  return (
    <div style={styles.container}>
      {/* Status indicator */}
      <div style={styles.statusSection}>
        {/* Pulsing dot */}
        <div
          style={{
            ...styles.refreshingDot,
            ...(isRefreshing ? styles.refreshingDotActive : styles.refreshingDotIdle)
          }}
        />

        {/* Status text */}
        <span style={styles.statusText}>
          {isRefreshing ? t('loading.updating') : t('refresh.updateIn')}
        </span>
      </div>

      {/* Progress bar and countdown (only when not refreshing) */}
      {!isRefreshing && (
        <div style={styles.progressContainer}>
          {/* Visual progress bar */}
          <div style={styles.progressBar}>
            <div
              style={{
                ...styles.progressFill,
                width: `${progress}%`
              }}
            />
          </div>

          {/* Numeric countdown */}
          <span style={styles.countdown}>
            {secondsRemaining}s
          </span>
        </div>
      )}

      {/* Last updated timestamp */}
      {lastUpdated && (
        <span style={styles.lastUpdated}>
          {formatJSTTime(lastUpdated)}
        </span>
      )}
    </div>
  );
};

export default RefreshIndicator;
