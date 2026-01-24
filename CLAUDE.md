# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Osaka Sky Watch is a real-time flight tracker for the Kansai region (KIX, ITM, UKB airports) with a radar-style UI. It has two view modes: **Radar** (flight tracking) and **Surface** (runway monitoring).

## Commands

```bash
npm run dev      # Start dev server (Vite)
npm run build    # Production build to dist/
npm run lint     # ESLint check
npm run preview  # Preview production build
```

## Architecture

### Data Flow

1. **Vercel serverless function** (`api/flights.js`) fetches from Airplanes.live API
2. Frontend calls `/api/flights` via `src/utils/api.js`
3. `useFlightData` hook manages state, auto-refresh (20s), and flight trail history
4. Data is converted from Airplanes.live format to OpenSky state array format for frontend compatibility

### View Modes

- **Radar View**: Flight map with Leaflet, sidebar flight list, aircraft detail panel, weather panel
- **Surface View**: Runway monitoring with occupancy detection using geometric point-in-polygon checks

### Key Directories

```
src/
├── components/
│   ├── Map/          # FlightMap, AircraftMarker, FlightTrail, NavaidLayer
│   ├── Surface/      # RunwayMap, RunwayPolygon, RunwayStatusSidebar
│   ├── Sidebar/      # Flight list and detail cards
│   └── Header/       # Controls: view toggle, language, sound, refresh
├── hooks/            # useFlightData, useWeatherData, useLocalStorage, useSound
├── data/             # Static data: runways.js (threshold coords), navaids.js
├── i18n/locales/     # Translations: en, ja, id, es
└── utils/
    ├── api.js        # API calls and OpenSky state parsing
    ├── constants.js  # Config values (refresh interval, trail settings)
    └── formatters.js # Display formatting utilities
```

### State Persistence

User preferences are stored in localStorage via `useLocalStorage` hook:
- `viewMode` (radar/surface)
- `selectedAirport` (ICAO code)
- `selectedAirline`
- `showNavaids`

### Runway Detection

`src/data/runways.js` contains threshold coordinates from OurAirports. The `isPointInRunway()` function uses ray casting to detect aircraft on runways.

## Data Sources

- **Airplanes.live**: Real-time ADS-B data (free, no auth)
- **OurAirports**: Runway/navaid coordinates
- **Open-Meteo**: Weather data

## Deployment

Deployed on Vercel. The serverless function at `api/flights.js` handles flight data proxying.
