/**
 * SoundToggle.jsx
 *
 * Toggle button for sound effects (mute/unmute)
 * Styled to match the radar theme
 */

import { useTranslation } from 'react-i18next';

/**
 * Styles for the sound toggle button - Console Control
 */
const styles = {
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
  }
};

/**
 * SoundToggle component
 *
 * @param {Object} props - Component props
 * @param {boolean} props.isMuted - Whether sound is currently muted
 * @param {Function} props.onToggle - Handler for toggle click
 * @returns {JSX.Element} SoundToggle component
 */
const SoundToggle = ({ isMuted, onToggle }) => {
  const { t } = useTranslation();

  return (
    <button
      style={styles.button}
      onClick={onToggle}
      title={isMuted ? t('sound.unmute') : t('sound.mute')}
      onMouseOver={(e) => {
        e.target.style.borderColor = 'var(--green-primary)';
        e.target.style.color = 'var(--green-primary)';
      }}
      onMouseOut={(e) => {
        e.target.style.borderColor = 'var(--green-grid)';
        e.target.style.color = 'var(--green-secondary)';
      }}
    >
      {isMuted ? '🔇' : '🔊'}
    </button>
  );
};

export default SoundToggle;
