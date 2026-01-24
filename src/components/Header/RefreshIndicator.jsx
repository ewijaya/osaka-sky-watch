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
 * Styles for the refresh indicator component
 */
const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    fontSize: '0.75rem'
  },

  statusSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    color: 'var(--green-dim)'
  },

  refreshingDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    animation: 'pulse 1s ease-in-out infinite'
  },

  refreshingDotActive: {
    backgroundColor: 'var(--green-highlight)',
    boxShadow: '0 0 6px var(--green-highlight)'
  },

  refreshingDotIdle: {
    backgroundColor: 'var(--green-secondary)',
    boxShadow: '0 0 4px var(--green-secondary)'
  },

  statusText: {
    color: 'var(--green-secondary)'
  },

  progressContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },

  progressBar: {
    width: '80px',
    height: '4px',
    backgroundColor: 'var(--green-grid)',
    borderRadius: '2px',
    overflow: 'hidden'
  },

  progressFill: {
    height: '100%',
    backgroundColor: 'var(--green-secondary)',
    transition: 'width 1s linear',
    boxShadow: '0 0 4px var(--green-secondary)'
  },

  countdown: {
    color: 'var(--green-dim)',
    minWidth: '30px',
    textAlign: 'right'
  },

  lastUpdated: {
    color: 'var(--green-dim)',
    marginLeft: '8px'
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
