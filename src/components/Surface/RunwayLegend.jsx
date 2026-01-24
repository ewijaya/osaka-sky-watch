/**
 * RunwayLegend.jsx
 *
 * Legend component showing runway status color meanings
 */

import { useTranslation } from 'react-i18next';

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },

  title: {
    fontSize: '0.625rem',
    color: 'var(--green-dim)',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginBottom: '4px'
  },

  items: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '12px'
  },

  item: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },

  dot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%'
  },

  label: {
    fontSize: '0.625rem',
    color: 'var(--green-secondary)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },

  // Status colors
  dotClear: {
    backgroundColor: 'var(--green-primary)',
    boxShadow: '0 0 4px var(--green-primary)'
  },
  dotOccupied: {
    backgroundColor: '#22d3ee',
    boxShadow: '0 0 4px #22d3ee'
  },
  dotMultiple: {
    backgroundColor: 'var(--color-warning)',
    boxShadow: '0 0 4px var(--color-warning)'
  },
  dotAlert: {
    backgroundColor: 'var(--color-error)',
    boxShadow: '0 0 4px var(--color-error)'
  }
};

/**
 * RunwayLegend component
 *
 * @returns {JSX.Element} Runway status legend
 */
const RunwayLegend = () => {
  const { t } = useTranslation();

  const legendItems = [
    { key: 'clear', dotStyle: styles.dotClear },
    { key: 'occupied', dotStyle: styles.dotOccupied },
    { key: 'multiple', dotStyle: styles.dotMultiple },
    { key: 'alert', dotStyle: styles.dotAlert }
  ];

  return (
    <div style={styles.container}>
      <span style={styles.title}>{t('legend.title')}</span>
      <div style={styles.items}>
        {legendItems.map(({ key, dotStyle }) => (
          <div key={key} style={styles.item}>
            <div style={{ ...styles.dot, ...dotStyle }} />
            <span style={styles.label}>{t(`legend.${key}`)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RunwayLegend;
