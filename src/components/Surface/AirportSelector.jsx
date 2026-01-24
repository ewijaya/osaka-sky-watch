/**
 * AirportSelector.jsx
 *
 * Dropdown selector for choosing which airport to view in Surface mode
 */

import { useTranslation } from 'react-i18next';
import { AIRPORTS } from '../../utils/constants';

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },

  select: {
    fontFamily: 'var(--font-mono)',
    backgroundColor: 'var(--bg-panel)',
    border: '1px solid var(--green-grid)',
    color: 'var(--green-primary)',
    padding: '6px 32px 6px 12px',
    cursor: 'pointer',
    fontSize: '0.875rem',
    fontWeight: 'bold',
    letterSpacing: '1px',
    appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2300ff00' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 8px center'
  }
};

/**
 * AirportSelector component
 *
 * @param {Object} props - Component props
 * @param {string} props.selectedAirport - Currently selected airport ICAO code
 * @param {Function} props.onAirportChange - Handler for airport change
 * @returns {JSX.Element} Airport selector dropdown
 */
const AirportSelector = ({ selectedAirport, onAirportChange }) => {
  const { t } = useTranslation();

  return (
    <div style={styles.container}>
      <select
        style={styles.select}
        value={selectedAirport}
        onChange={(e) => onAirportChange(e.target.value)}
        title={t('surface.selectAirport')}
      >
        {AIRPORTS.map((airport) => (
          <option key={airport.icao} value={airport.icao}>
            {airport.iata} - {airport.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default AirportSelector;
