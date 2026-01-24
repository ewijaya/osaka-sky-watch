/**
 * LanguageSelector.jsx
 *
 * Dropdown language selector for the header
 * Allows users to switch between supported languages
 * Option A: Compact header dropdown with language codes
 */

import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES } from '../../i18n';

/**
 * Styles for the language selector component - Console Control
 */
const styles = {
  container: {
    position: 'relative',
    display: 'inline-block'
  },

  button: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 12px',
    backgroundColor: 'var(--bg-card)',
    border: '1px solid var(--green-grid)',
    borderRadius: '2px',
    color: 'var(--green-dim)',
    cursor: 'pointer',
    transition: 'all var(--transition-fast)',
    fontSize: '0.65rem',
    fontFamily: "'Orbitron', 'Share Tech Mono', monospace",
    letterSpacing: '0.1em',
    fontWeight: '500'
  },

  buttonHover: {
    borderColor: 'var(--green-primary)',
    color: 'var(--green-primary)'
  },

  buttonOpen: {
    borderColor: 'var(--green-primary)',
    color: 'var(--green-primary)',
    backgroundColor: 'var(--bg-hover)',
    boxShadow: '0 0 8px var(--green-glow)'
  },

  globeIcon: {
    fontSize: '13px'
  },

  arrow: {
    fontSize: '7px',
    marginLeft: '2px',
    transition: 'transform var(--transition-fast)',
    opacity: 0.7
  },

  arrowOpen: {
    transform: 'rotate(180deg)'
  },

  dropdown: {
    position: 'absolute',
    top: '100%',
    right: 0,
    marginTop: '6px',
    backgroundColor: 'var(--bg-panel)',
    border: '1px solid var(--green-grid)',
    borderRadius: '2px',
    overflow: 'hidden',
    zIndex: 1000,
    minWidth: '170px',
    boxShadow: 'var(--shadow-panel)'
  },

  dropdownHidden: {
    display: 'none'
  },

  option: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '11px 14px',
    cursor: 'pointer',
    transition: 'all var(--transition-fast)',
    borderBottom: '1px solid var(--green-grid)'
  },

  optionLast: {
    borderBottom: 'none'
  },

  optionHover: {
    backgroundColor: 'var(--bg-hover)'
  },

  optionActive: {
    backgroundColor: 'var(--bg-card)',
    boxShadow: 'inset 3px 0 0 var(--green-primary)'
  },

  optionFlag: {
    fontSize: '15px'
  },

  optionText: {
    display: 'flex',
    flexDirection: 'column',
    gap: '3px'
  },

  optionName: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.75rem',
    color: 'var(--green-primary)',
    fontWeight: '400'
  },

  optionCode: {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: '0.55rem',
    color: 'var(--green-dim)',
    textTransform: 'uppercase',
    letterSpacing: '0.15em'
  },

  checkmark: {
    marginLeft: 'auto',
    color: 'var(--green-primary)',
    fontSize: '11px',
    textShadow: 'var(--glow-subtle)'
  }
};

/**
 * LanguageSelector component
 *
 * @returns {JSX.Element} Language selector dropdown
 */
const LanguageSelector = () => {
  const { i18n, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const containerRef = useRef(null);

  // Get current language info
  const currentLang = LANGUAGES.find(lang => lang.code === i18n.language) || LANGUAGES[0];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle language change
  const handleLanguageChange = (langCode) => {
    i18n.changeLanguage(langCode);
    setIsOpen(false);
  };

  // Toggle dropdown
  const toggleDropdown = () => {
    setIsOpen(prev => !prev);
  };

  return (
    <div style={styles.container} ref={containerRef}>
      {/* Trigger button */}
      <button
        style={{
          ...styles.button,
          ...(isOpen ? styles.buttonOpen : {})
        }}
        onClick={toggleDropdown}
        title={t('language.select')}
        onMouseOver={(e) => {
          if (!isOpen) {
            e.currentTarget.style.borderColor = 'var(--green-primary)';
            e.currentTarget.style.color = 'var(--green-primary)';
          }
        }}
        onMouseOut={(e) => {
          if (!isOpen) {
            e.currentTarget.style.borderColor = 'var(--green-grid)';
            e.currentTarget.style.color = 'var(--green-secondary)';
          }
        }}
      >
        <span style={styles.globeIcon}>🌐</span>
        <span>{currentLang.code.toUpperCase()}</span>
        <span style={{
          ...styles.arrow,
          ...(isOpen ? styles.arrowOpen : {})
        }}>▼</span>
      </button>

      {/* Dropdown menu */}
      <div style={{
        ...styles.dropdown,
        ...(isOpen ? {} : styles.dropdownHidden)
      }}>
        {LANGUAGES.map((lang, index) => {
          const isActive = lang.code === i18n.language;
          const isLast = index === LANGUAGES.length - 1;
          const isHovered = hoveredIndex === index;

          return (
            <div
              key={lang.code}
              style={{
                ...styles.option,
                ...(isLast ? styles.optionLast : {}),
                ...(isActive ? styles.optionActive : {}),
                ...(isHovered && !isActive ? styles.optionHover : {})
              }}
              onClick={() => handleLanguageChange(lang.code)}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <span style={styles.optionFlag}>{lang.flag}</span>
              <div style={styles.optionText}>
                <span style={styles.optionName}>{lang.name}</span>
                <span style={styles.optionCode}>{lang.code}</span>
              </div>
              {isActive && <span style={styles.checkmark}>✓</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LanguageSelector;
