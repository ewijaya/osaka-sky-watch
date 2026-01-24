/**
 * ViewModeToggle.jsx
 *
 * Toggle component for switching between RADAR and SURFACE views
 * Styled as tabs to match the retro radar aesthetic
 */

import { useTranslation } from 'react-i18next';

const styles = {
  container: {
    display: 'flex',
    gap: '0',
    backgroundColor: 'var(--bg-darkest)',
    borderRadius: '2px',
    border: '1px solid var(--green-grid)',
    overflow: 'hidden',
    position: 'relative'
  },

  tab: {
    padding: '8px 18px',
    fontSize: '0.65rem',
    fontFamily: "'Orbitron', 'Share Tech Mono', monospace",
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: '0.15em',
    cursor: 'pointer',
    border: 'none',
    backgroundColor: 'transparent',
    color: 'var(--green-dim)',
    transition: 'all var(--transition-fast)',
    borderRight: '1px solid var(--green-grid)',
    position: 'relative',
    overflow: 'hidden'
  },

  tabLast: {
    borderRight: 'none'
  },

  tabActive: {
    backgroundColor: 'var(--green-grid)',
    color: 'var(--green-primary)',
    textShadow: 'var(--glow-subtle)',
    boxShadow: 'inset 0 -2px 0 var(--green-primary)'
  },

  tabHover: {
    backgroundColor: 'var(--bg-hover)',
    color: 'var(--green-secondary)'
  }
};

/**
 * ViewModeToggle component
 *
 * @param {Object} props - Component props
 * @param {string} props.mode - Current view mode ('radar' or 'surface')
 * @param {Function} props.onModeChange - Handler for mode change
 * @returns {JSX.Element} View mode toggle tabs
 */
const ViewModeToggle = ({ mode, onModeChange }) => {
  const { t } = useTranslation();

  return (
    <div style={styles.container}>
      <button
        style={{
          ...styles.tab,
          ...(mode === 'radar' ? styles.tabActive : {})
        }}
        onClick={() => onModeChange('radar')}
        onMouseOver={(e) => {
          if (mode !== 'radar') {
            e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
            e.currentTarget.style.color = 'var(--green-secondary)';
          }
        }}
        onMouseOut={(e) => {
          if (mode !== 'radar') {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--green-dim)';
          }
        }}
      >
        {t('viewMode.radar')}
      </button>
      <button
        style={{
          ...styles.tab,
          ...styles.tabLast,
          ...(mode === 'surface' ? styles.tabActive : {})
        }}
        onClick={() => onModeChange('surface')}
        onMouseOver={(e) => {
          if (mode !== 'surface') {
            e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
            e.currentTarget.style.color = 'var(--green-secondary)';
          }
        }}
        onMouseOut={(e) => {
          if (mode !== 'surface') {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--green-dim)';
          }
        }}
      >
        {t('viewMode.surface')}
      </button>
    </div>
  );
};

export default ViewModeToggle;
