/**
 * ThemeToggle.jsx
 *
 * Toggle button for switching between dark and light themes
 * Styled to match the application theme
 */

import { useTranslation } from 'react-i18next';

/**
 * Styles for the theme toggle button
 */
const styles = {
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
  }
};

/**
 * ThemeToggle component
 *
 * @param {Object} props - Component props
 * @param {string} props.theme - Current theme ('dark' or 'light')
 * @param {Function} props.onToggle - Handler for toggle click
 * @returns {JSX.Element} ThemeToggle component
 */
const ThemeToggle = ({ theme, onToggle }) => {
  const { t } = useTranslation();
  const isDark = theme === 'dark';

  return (
    <button
      style={styles.button}
      onClick={onToggle}
      title={isDark ? t('theme.light', 'Light mode') : t('theme.dark', 'Dark mode')}
      onMouseOver={(e) => {
        e.target.style.borderColor = 'var(--green-primary)';
        e.target.style.color = 'var(--green-primary)';
      }}
      onMouseOut={(e) => {
        e.target.style.borderColor = 'var(--green-grid)';
        e.target.style.color = 'var(--green-secondary)';
      }}
    >
      {isDark ? '☀️' : '🌙'}
    </button>
  );
};

export default ThemeToggle;
