/**
 * RunwayStatusSidebar.jsx
 *
 * Sidebar component for Surface view showing all runway statuses
 */

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import AirportSelector from './AirportSelector';
import RunwayStatusCard from './RunwayStatusCard';
import RunwayLegend from './RunwayLegend';
import { RUNWAYS, getRunwayStatus } from '../../data/runways';

const styles = {
  sidebar: {
    width: 'var(--sidebar-width)',
    height: '100%',
    backgroundColor: 'var(--bg-panel)',
    borderRight: '1px solid var(--green-grid)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    flexShrink: 0
  },

  header: {
    padding: '12px 16px',
    borderBottom: '1px solid var(--green-grid)',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },

  title: {
    fontSize: '0.875rem',
    fontWeight: 'bold',
    color: 'var(--green-primary)',
    textTransform: 'uppercase',
    letterSpacing: '2px'
  },

  content: {
    flex: 1,
    overflow: 'auto',
    padding: '12px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },

  footer: {
    padding: '12px 16px',
    borderTop: '1px solid var(--green-grid)'
  },

  // Mobile drawer styles
  mobileDrawer: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    height: '300px',
    backgroundColor: 'var(--bg-panel)',
    borderTop: '2px solid var(--green-primary)',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 1001,
    transition: 'transform 300ms ease'
  },

  mobileHandle: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '8px',
    cursor: 'pointer',
    borderBottom: '1px solid var(--green-grid)'
  },

  handleBar: {
    width: '40px',
    height: '4px',
    backgroundColor: 'var(--green-grid)',
    borderRadius: '2px'
  },

  mobileCollapsed: {
    transform: 'translateY(calc(100% - 40px))'
  }
};

// Responsive styles
const responsiveStyles = `
  @media (min-width: 768px) {
    .surface-sidebar-mobile {
      display: none !important;
    }
  }
  @media (max-width: 767px) {
    .surface-sidebar-desktop {
      display: none !important;
    }
  }
`;

/**
 * RunwayStatusSidebar component
 *
 * @param {Object} props - Component props
 * @param {string} props.selectedAirport - Selected airport ICAO code
 * @param {Function} props.onAirportChange - Handler for airport change
 * @param {Array} props.flights - All flight data
 * @param {boolean} props.isMobileExpanded - Mobile drawer expanded state
 * @param {Function} props.onMobileToggle - Handler for mobile drawer toggle
 * @returns {JSX.Element} Runway status sidebar
 */
const RunwayStatusSidebar = ({
  selectedAirport,
  onAirportChange,
  flights,
  isMobileExpanded = true,
  onMobileToggle
}) => {
  const { t } = useTranslation();

  // Get runways for selected airport
  const airport = RUNWAYS[selectedAirport];
  const runways = airport?.runways || [];

  // Calculate runway statuses
  const runwayStatuses = useMemo(() => {
    return runways.map(runway => ({
      runway,
      status: getRunwayStatus(runway, flights)
    }));
  }, [runways, flights]);

  // Content component (shared between desktop and mobile)
  const SidebarContent = () => (
    <>
      {/* Header with title and airport selector */}
      <div style={styles.header}>
        <h2 style={styles.title}>{t('surface.title')}</h2>
        <AirportSelector
          selectedAirport={selectedAirport}
          onAirportChange={onAirportChange}
        />
      </div>

      {/* Runway status cards */}
      <div style={styles.content}>
        {runwayStatuses.map(({ runway, status }) => (
          <RunwayStatusCard
            key={runway.id}
            runway={runway}
            status={status}
          />
        ))}
      </div>

      {/* Legend */}
      <div style={styles.footer}>
        <RunwayLegend />
      </div>
    </>
  );

  return (
    <>
      {/* Inject responsive styles */}
      <style>{responsiveStyles}</style>

      {/* Desktop sidebar */}
      <aside style={styles.sidebar} className="surface-sidebar-desktop">
        <SidebarContent />
      </aside>

      {/* Mobile bottom drawer */}
      <div
        style={{
          ...styles.mobileDrawer,
          ...(isMobileExpanded ? {} : styles.mobileCollapsed)
        }}
        className="surface-sidebar-mobile"
      >
        {/* Handle for expand/collapse */}
        <div style={styles.mobileHandle} onClick={onMobileToggle}>
          <div style={styles.handleBar} />
        </div>
        <SidebarContent />
      </div>
    </>
  );
};

export default RunwayStatusSidebar;
