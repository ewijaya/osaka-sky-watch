/**
 * airlines.js
 *
 * Airline code mappings and helper functions
 * Maps ICAO airline codes (from callsigns) to airline names
 *
 * Callsigns typically start with 2-3 letter airline code followed by flight number
 * Example: "JAL123" = Japan Airlines flight 123
 */

// Common airlines that operate at Kansai International Airport (KIX)
// Includes Japanese domestic, Asian, and major international carriers
export const AIRLINE_CODES = {
  // Japanese Airlines
  'JAL': { name: 'Japan Airlines', country: 'Japan', shortName: 'JAL' },
  'ANA': { name: 'All Nippon Airways', country: 'Japan', shortName: 'ANA' },
  'APJ': { name: 'Peach Aviation', country: 'Japan', shortName: 'Peach' },
  'JJP': { name: 'Jetstar Japan', country: 'Japan', shortName: 'Jetstar' },
  'SJO': { name: 'Spring Japan', country: 'Japan', shortName: 'Spring' },
  'SKY': { name: 'Skymark Airlines', country: 'Japan', shortName: 'Skymark' },
  'ADO': { name: 'Air Do', country: 'Japan', shortName: 'Air Do' },
  'SNA': { name: 'Solaseed Air', country: 'Japan', shortName: 'Solaseed' },
  'SNJ': { name: 'Solaseed Air', country: 'Japan', shortName: 'Solaseed' },
  'IBX': { name: 'Ibex Airlines', country: 'Japan', shortName: 'Ibex' },
  'SFJ': { name: 'StarFlyer', country: 'Japan', shortName: 'StarFlyer' },
  'WAJ': { name: 'Zipair Tokyo', country: 'Japan', shortName: 'Zipair' },

  // Korean Airlines
  'KAL': { name: 'Korean Air', country: 'South Korea', shortName: 'Korean Air' },
  'AAR': { name: 'Asiana Airlines', country: 'South Korea', shortName: 'Asiana' },
  'JNA': { name: 'Jin Air', country: 'South Korea', shortName: 'Jin Air' },
  'TWB': { name: 'T\'way Air', country: 'South Korea', shortName: 'T\'way' },
  'ESR': { name: 'Eastar Jet', country: 'South Korea', shortName: 'Eastar' },
  'JJA': { name: 'Jeju Air', country: 'South Korea', shortName: 'Jeju Air' },
  'ABL': { name: 'Air Busan', country: 'South Korea', shortName: 'Air Busan' },

  // Chinese Airlines
  'CCA': { name: 'Air China', country: 'China', shortName: 'Air China' },
  'CES': { name: 'China Eastern', country: 'China', shortName: 'China Eastern' },
  'CSN': { name: 'China Southern', country: 'China', shortName: 'China Southern' },
  'CXA': { name: 'Xiamen Airlines', country: 'China', shortName: 'Xiamen Air' },
  'CSC': { name: 'Sichuan Airlines', country: 'China', shortName: 'Sichuan' },
  'CHH': { name: 'Hainan Airlines', country: 'China', shortName: 'Hainan' },
  'DKH': { name: 'Juneyao Airlines', country: 'China', shortName: 'Juneyao' },
  'CSZ': { name: 'Shenzhen Airlines', country: 'China', shortName: 'Shenzhen' },
  'CQH': { name: 'Spring Airlines', country: 'China', shortName: 'Spring' },

  // Hong Kong / Macau
  'CPA': { name: 'Cathay Pacific', country: 'Hong Kong', shortName: 'Cathay' },
  'HDA': { name: 'HK Express', country: 'Hong Kong', shortName: 'HK Express' },
  'CRK': { name: 'Hong Kong Airlines', country: 'Hong Kong', shortName: 'HK Airlines' },
  'NMG': { name: 'Air Macau', country: 'Macau', shortName: 'Air Macau' },

  // Taiwanese Airlines
  'EVA': { name: 'EVA Air', country: 'Taiwan', shortName: 'EVA Air' },
  'CAL': { name: 'China Airlines', country: 'Taiwan', shortName: 'China Airlines' },
  'TTW': { name: 'Tigerair Taiwan', country: 'Taiwan', shortName: 'Tigerair' },
  'SJX': { name: 'Starlux Airlines', country: 'Taiwan', shortName: 'Starlux' },

  // Southeast Asian Airlines
  'THA': { name: 'Thai Airways', country: 'Thailand', shortName: 'Thai' },
  'TLM': { name: 'Thai Lion Air', country: 'Thailand', shortName: 'Thai Lion' },
  'SIA': { name: 'Singapore Airlines', country: 'Singapore', shortName: 'Singapore' },
  'TGW': { name: 'Scoot', country: 'Singapore', shortName: 'Scoot' },
  'MAS': { name: 'Malaysia Airlines', country: 'Malaysia', shortName: 'Malaysia' },
  'AXM': { name: 'AirAsia X', country: 'Malaysia', shortName: 'AirAsia X' },
  'GIA': { name: 'Garuda Indonesia', country: 'Indonesia', shortName: 'Garuda' },
  'LNI': { name: 'Lion Air', country: 'Indonesia', shortName: 'Lion Air' },
  'PAL': { name: 'Philippine Airlines', country: 'Philippines', shortName: 'Philippine' },
  'CEB': { name: 'Cebu Pacific', country: 'Philippines', shortName: 'Cebu Pacific' },
  'HVN': { name: 'Vietnam Airlines', country: 'Vietnam', shortName: 'Vietnam' },
  'VJC': { name: 'VietJet Air', country: 'Vietnam', shortName: 'VietJet' },

  // Australian/Pacific Airlines
  'QFA': { name: 'Qantas', country: 'Australia', shortName: 'Qantas' },
  'JST': { name: 'Jetstar Airways', country: 'Australia', shortName: 'Jetstar' },
  'ANZ': { name: 'Air New Zealand', country: 'New Zealand', shortName: 'Air NZ' },

  // Middle Eastern Airlines
  'UAE': { name: 'Emirates', country: 'UAE', shortName: 'Emirates' },
  'QTR': { name: 'Qatar Airways', country: 'Qatar', shortName: 'Qatar' },
  'ETD': { name: 'Etihad Airways', country: 'UAE', shortName: 'Etihad' },
  'THY': { name: 'Turkish Airlines', country: 'Turkey', shortName: 'Turkish' },

  // European Airlines
  'BAW': { name: 'British Airways', country: 'UK', shortName: 'British' },
  'DLH': { name: 'Lufthansa', country: 'Germany', shortName: 'Lufthansa' },
  'AFR': { name: 'Air France', country: 'France', shortName: 'Air France' },
  'KLM': { name: 'KLM Royal Dutch', country: 'Netherlands', shortName: 'KLM' },
  'FIN': { name: 'Finnair', country: 'Finland', shortName: 'Finnair' },
  'SAS': { name: 'Scandinavian Airlines', country: 'Sweden', shortName: 'SAS' },
  'SWR': { name: 'Swiss International', country: 'Switzerland', shortName: 'Swiss' },
  'AUA': { name: 'Austrian Airlines', country: 'Austria', shortName: 'Austrian' },

  // American Airlines
  'UAL': { name: 'United Airlines', country: 'USA', shortName: 'United' },
  'DAL': { name: 'Delta Air Lines', country: 'USA', shortName: 'Delta' },
  'AAL': { name: 'American Airlines', country: 'USA', shortName: 'American' },
  'HAL': { name: 'Hawaiian Airlines', country: 'USA', shortName: 'Hawaiian' },
  'ACA': { name: 'Air Canada', country: 'Canada', shortName: 'Air Canada' },

  // Cargo Airlines
  'FDX': { name: 'FedEx Express', country: 'USA', shortName: 'FedEx' },
  'UPS': { name: 'UPS Airlines', country: 'USA', shortName: 'UPS' },
  'GTI': { name: 'Atlas Air', country: 'USA', shortName: 'Atlas' },
  'CLX': { name: 'Cargolux', country: 'Luxembourg', shortName: 'Cargolux' },
  'NCA': { name: 'Nippon Cargo Airlines', country: 'Japan', shortName: 'NCA' },
  'KZE': { name: 'ANA Cargo', country: 'Japan', shortName: 'ANA Cargo' },
  'CAO': { name: 'Air China Cargo', country: 'China', shortName: 'AC Cargo' }
};

/**
 * Extracts airline information from a callsign
 * Callsigns typically start with 2-3 letter ICAO code
 *
 * @param {string|null} callsign - Aircraft callsign (e.g., "JAL123")
 * @returns {Object} Airline info { name, country, shortName, code }
 */
export const getAirlineFromCallsign = (callsign) => {
  // Handle null/undefined/empty callsigns
  if (!callsign || typeof callsign !== 'string') {
    return { name: 'Unknown', country: 'Unknown', shortName: 'Unknown', code: '???' };
  }

  // Clean up the callsign (remove whitespace)
  const cleanCallsign = callsign.trim().toUpperCase();

  if (!cleanCallsign) {
    return { name: 'Unknown', country: 'Unknown', shortName: 'Unknown', code: '???' };
  }

  // Try 3-letter code first (most common)
  const code3 = cleanCallsign.substring(0, 3);
  if (AIRLINE_CODES[code3]) {
    return { ...AIRLINE_CODES[code3], code: code3 };
  }

  // Try 2-letter code (some airlines use 2-letter codes)
  const code2 = cleanCallsign.substring(0, 2);
  if (AIRLINE_CODES[code2]) {
    return { ...AIRLINE_CODES[code2], code: code2 };
  }

  // Unknown airline - return callsign as identifier
  return {
    name: cleanCallsign,
    country: 'Unknown',
    shortName: cleanCallsign.substring(0, 3),
    code: cleanCallsign.substring(0, 3)
  };
};

/**
 * Gets unique airlines from a list of flights
 * Used for populating the airline filter dropdown
 * Prefers enriched data from Skywayz when available
 *
 * @param {Array} flights - Array of flight objects with callsigns
 * @returns {Array} Sorted array of unique airline objects
 */
export const getUniqueAirlines = (flights) => {
  if (!flights || !Array.isArray(flights)) return [];

  const airlineMap = new Map();

  flights.forEach(flight => {
    // Prefer enriched airline data from Skywayz
    if (flight.airlineIcao && flight.airlineName) {
      const code = flight.airlineIcao;
      if (!airlineMap.has(code)) {
        airlineMap.set(code, {
          name: flight.airlineName,
          shortName: code,
          code: code,
          country: 'Unknown'
        });
      }
      return;
    }

    // Fallback to callsign parsing
    const callsign = flight.callsign || flight[1]; // Support both formats
    const airline = getAirlineFromCallsign(callsign);

    // Use airline code as key to avoid duplicates
    if (airline.code && airline.code !== '???' && !airlineMap.has(airline.code)) {
      airlineMap.set(airline.code, airline);
    }
  });

  // Sort by airline name
  return Array.from(airlineMap.values())
    .sort((a, b) => a.name.localeCompare(b.name));
};
