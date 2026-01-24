/**
 * ErrorMessage.jsx
 *
 * Error display component for showing API and network errors
 * Styled to match radar theme with warning colors
 */

import { useTranslation } from 'react-i18next';

/**
 * Styles for the error message component
 */
const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    gap: '12px',
    backgroundColor: 'rgba(255, 170, 0, 0.1)',
    border: '1px solid var(--color-warning)',
    borderRadius: '4px',
    margin: '10px'
  },

  icon: {
    fontSize: '24px',
    color: 'var(--color-warning)'
  },

  message: {
    color: 'var(--color-warning)',
    fontSize: '0.875rem',
    textAlign: 'center',
    maxWidth: '300px'
  },

  retryButton: {
    marginTop: '8px',
    padding: '8px 16px',
    backgroundColor: 'transparent',
    border: '1px solid var(--color-warning)',
    color: 'var(--color-warning)',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    cursor: 'pointer',
    transition: 'all 150ms ease'
  }
};

/**
 * Error message component
 *
 * @param {Object} props - Component props
 * @param {string} props.message - Error message to display
 * @param {Function} props.onRetry - Optional retry callback
 * @returns {JSX.Element} Error message display
 */
const ErrorMessage = ({ message, onRetry }) => {
  const { t } = useTranslation();

  return (
    <div style={styles.container}>
      {/* Warning icon (using text character for simplicity) */}
      <div style={styles.icon}>⚠</div>

      {/* Error message */}
      <div style={styles.message}>
        {message}
      </div>

      {/* Retry button if callback provided */}
      {onRetry && (
        <button
          style={styles.retryButton}
          onClick={onRetry}
          onMouseOver={(e) => {
            e.target.style.backgroundColor = 'var(--color-warning)';
            e.target.style.color = 'var(--bg-darkest)';
          }}
          onMouseOut={(e) => {
            e.target.style.backgroundColor = 'transparent';
            e.target.style.color = 'var(--color-warning)';
          }}
        >
          {t('loading.retry')}
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
