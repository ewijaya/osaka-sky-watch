# Product Requirements Document (PRD)

# Osaka Sky Watch
### Real-Time KIX Airport Flight Tracker

---

## 🤖 IMPLEMENTATION INSTRUCTIONS FOR CLAUDE CODE

**This PRD is ready for implementation. Follow these steps:**

### Step 1: Clone and Setup
```bash
git clone https://github.com/ewijaya/osaka-sky-watch.git
cd osaka-sky-watch
npm create vite@latest . -- --template react
npm install leaflet react-leaflet
```

### Step 2: Create All Files
Implement the complete application following the specifications in this PRD:
- Create the folder structure as defined in Section 6.2
- Implement all components with the radar green theme (Section 7.1)
- Use the exact color codes, fonts, and styling specified
- Implement the OpenSky API integration (Section 6.3)
- Include all utility functions for unit conversion (Section 8.1)
- Include airline code mappings (Section 8.2)
- Implement all error handling in Bahasa Indonesia (Section 9.1)
- Add the Easter egg in the About modal (Section 7.3)

### Step 3: Environment Setup
Create `.env.example` with:
```
VITE_OPENSKY_CLIENT_ID=your_client_id_here
VITE_OPENSKY_CLIENT_SECRET=your_client_secret_here
```

For local development, create `.env.local` with actual credentials (never commit this file).

### Step 4: Test Locally
```bash
npm run dev
```

### Step 5: Push to GitHub
```bash
git add .
git commit -m "Implement Osaka Sky Watch v1.0.0"
git push origin main
```

### Key Implementation Notes:
- **DO NOT** use TypeScript - use JavaScript only for beginner-friendliness
- **DO** add extensive comments explaining the code
- **DO** use the exact Indonesian translations from Appendix C
- **DO** implement the hidden Easter egg (5 clicks reveals AI credit)
- **DO** use aviation standard units (feet, knots) not metric

---

**Version:** 1.0.0  
**Date:** January 23, 2026  
**Author:** Edward Wijaya  
**Status:** Ready for Development

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Project Context & Motivation](#2-project-context--motivation)
3. [Product Vision](#3-product-vision)
4. [Target Users](#4-target-users)
5. [Feature Requirements](#5-feature-requirements)
6. [Technical Specifications](#6-technical-specifications)
7. [User Interface Design](#7-user-interface-design)
8. [Data Specifications](#8-data-specifications)
9. [Error Handling & Edge Cases](#9-error-handling--edge-cases)
10. [Deployment Guide](#10-deployment-guide)
11. [Success Criteria](#11-success-criteria)
12. [Appendices](#12-appendices)

---

## 1. Executive Summary

**Osaka Sky Watch** is a real-time flight tracking web application focused on Kansai International Airport (KIX) in Osaka, Japan. The application displays live aircraft positions on an interactive map with a classic aviation radar aesthetic, featuring auto-refresh capabilities, detailed flight information, and an arrivals/departures sidebar.

**Key Highlights:**
- Real-time aircraft tracking with 10-second refresh intervals
- Classic radar green aviation-authentic visual design
- Zero cost: Built entirely on free-tier services
- Beginner-friendly, well-commented codebase
- Deployed on Vercel with easy maintenance

**Timeline:** Same-day delivery (January 23, 2026)

**GitHub Repository:** https://github.com/ewijaya/osaka-sky-watch

---

## 2. Project Context & Motivation

### 2.1 Background

This project originated from a friendly competition between developers to demonstrate the capabilities and efficiency of modern AI-assisted development workflows.

### 2.2 Core Message

The application includes a respectful, inviting banner message in Bahasa Indonesia:

> **"Hai Alex, ini baru awal. Mau coba bareng?"**  
> *(Hey Alex, this is just the beginning. Want to try together?)*

This message aims to inspire curiosity about AI-assisted development rather than create division. The goal is to open eyes and extend an invitation to collaborate.

### 2.3 Hidden Easter Egg

An Easter egg is hidden within the About modal, revealing:

> **"Dibuat dengan bantuan Claude AI"**  
> *(Built with the help of Claude AI)*

This will be discovered when the user explores the About section, creating a moment of revelation about how the application was built.

---

## 3. Product Vision

### 3.1 Vision Statement

Create an impressive, professional-grade flight tracking application that demonstrates modern web development capabilities while remaining accessible to beginners for future modifications.

### 3.2 Design Philosophy

- **Aviation Authentic**: Classic radar green aesthetic mimicking traditional ATC displays
- **Functional First**: Every feature serves a purpose
- **Respectful Innovation**: Showcase new possibilities without dismissing traditional approaches

### 3.3 Non-Goals

- Multi-airport support (KIX-specific only)
- User accounts or personalization
- Historical flight playback
- Mobile app versions

---

## 4. Target Users

### 4.1 Primary User

**Alex** - An experienced programmer with traditional background (Perl/CGI), skeptical of AI-assisted development. The application should impress through its polish, functionality, and the speed at which it was created.

### 4.2 Secondary Users

- Aviation enthusiasts interested in KIX traffic
- Developers learning React and map integrations
- Anyone curious about real-time data visualization

---

## 5. Feature Requirements

### 5.1 Core Features (Must Have)

| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| F01 | Live Aircraft Map | Interactive map showing real-time aircraft positions around KIX | P0 |
| F02 | Auto-Refresh | Automatic data refresh every 10 seconds | P0 |
| F03 | Aircraft Details | Click aircraft to view flight number, airline, altitude, speed, heading, origin/destination | P0 |
| F04 | Arrivals/Departures Sidebar | List view of incoming and outgoing flights | P0 |
| F05 | Flight Path Trails | Visual trails showing recent aircraft movement | P0 |
| F06 | Airline Filter | Filter displayed aircraft by airline | P0 |
| F07 | Mobile Responsive | Functional on mobile devices | P0 |
| F08 | Dark Mode | Aviation-style dark theme (default and only mode) | P0 |

### 5.2 Feature Details

#### F01: Live Aircraft Map

**Behavior:**
- Map auto-centers on KIX airport coordinates (34.4347° N, 135.2440° E)
- Default zoom level shows Osaka Bay region
- Aircraft displayed as simple dots with heading indicators
- Dots rotate based on aircraft heading
- Map allows zoom in/out but maintains KIX as reference point

**Interactions:**
- Click aircraft dot → Show popup with details
- Scroll → Zoom in/out
- Drag → Pan map (returns to KIX on double-click center button)

#### F02: Auto-Refresh

**Behavior:**
- Fetch new data from OpenSky API every 10 seconds
- Display "last updated" timestamp in JST (Japan Standard Time)
- Show subtle "Memindai ruang udara..." (Scanning airspace...) during refresh
- Visual indicator showing refresh countdown

#### F03: Aircraft Details Popup

**Data Displayed:**
| Field | Source | Format |
|-------|--------|--------|
| Callsign/Flight Number | `callsign` | As-is (e.g., "JAL123") |
| Airline | Derived from callsign prefix | Full name if known |
| Altitude | `baro_altitude` | X,XXX ft |
| Ground Speed | `velocity` | XXX kts |
| Heading | `true_track` | XXX° |
| Vertical Rate | `vertical_rate` | +/- X,XXX ft/min |
| Origin/Destination | If available | IATA codes |

#### F04: Arrivals/Departures Sidebar

**Layout:**
- Fixed sidebar on left side (desktop) or bottom drawer (mobile)
- Two tabs: "Arrivals" and "Departures"
- Each entry shows: Flight number, Airline, Status, Time

**Interactions:**
- Click entry → Map zooms to aircraft, shows popup
- Visual highlight on corresponding aircraft dot

#### F05: Flight Path Trails

**Behavior:**
- Store last 5 positions per aircraft
- Draw fading trail line behind aircraft
- Trail color matches aircraft dot (green)
- Trails fade from solid to transparent

#### F06: Airline Filter

**Behavior:**
- Dropdown/chip selector with detected airlines
- Options: "All Airlines" + individual airlines currently visible
- Filtering updates both map and sidebar
- Count badge showing filtered vs total aircraft

#### F07: Mobile Responsive

**Breakpoints:**
- Desktop: ≥1024px - Sidebar visible, full map
- Tablet: 768px-1023px - Collapsible sidebar
- Mobile: <768px - Bottom drawer for sidebar, full-screen map

#### F08: Dark Mode (Aviation Theme)

**Color Palette:**
- Background: #0a0f0a (near black with green tint)
- Primary: #00ff00 (radar green)
- Secondary: #00aa00 (darker green)
- Accent: #33ff33 (bright green for highlights)
- Text: #00ff00 (primary), #008800 (secondary)
- Grid lines: #003300 (subtle green)

---

## 6. Technical Specifications

### 6.1 Technology Stack

| Layer | Technology | Rationale |
|-------|------------|-----------|
| Framework | React 18 | Industry standard, good ecosystem |
| Build Tool | Vite | Fast builds, excellent DX |
| Mapping | Leaflet + React-Leaflet | Free, no API key required |
| Styling | CSS Modules or Tailwind | Scoped styles, rapid development |
| Data | OpenSky Network API | Free tier available |
| Hosting | Vercel | Free tier, easy deployment |
| Language | JavaScript (not TypeScript) | Simpler for beginners |

### 6.2 Project Structure

```
osaka-sky-watch/
├── public/
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── Map/
│   │   │   ├── FlightMap.jsx        # Main map component
│   │   │   ├── AircraftMarker.jsx   # Individual aircraft dot
│   │   │   └── FlightTrail.jsx      # Path trail component
│   │   ├── Sidebar/
│   │   │   ├── Sidebar.jsx          # Main sidebar container
│   │   │   ├── FlightList.jsx       # Arrivals/departures list
│   │   │   └── FlightCard.jsx       # Individual flight entry
│   │   ├── Header/
│   │   │   ├── Header.jsx           # App header with banner
│   │   │   └── RefreshIndicator.jsx # Countdown/status
│   │   ├── Filters/
│   │   │   └── AirlineFilter.jsx    # Airline dropdown
│   │   ├── Modal/
│   │   │   └── AboutModal.jsx       # About with Easter egg
│   │   └── common/
│   │       ├── LoadingSpinner.jsx
│   │       └── ErrorMessage.jsx
│   ├── hooks/
│   │   ├── useFlightData.js         # OpenSky API fetching
│   │   ├── useRefreshTimer.js       # 10-second interval
│   │   └── useLocalStorage.js       # Persist filter state
│   ├── utils/
│   │   ├── api.js                   # API helper functions
│   │   ├── formatters.js            # Unit conversions
│   │   ├── airlines.js              # Airline code mapping
│   │   └── constants.js             # KIX coords, config
│   ├── styles/
│   │   └── globals.css              # Global radar theme
│   ├── App.jsx                      # Main app component
│   └── main.jsx                     # Entry point
├── .env.example                     # Environment template
├── .gitignore
├── package.json
├── vite.config.js
├── vercel.json                      # Vercel configuration
└── README.md
```

### 6.3 API Integration

#### OpenSky Network API

**Endpoint:** `https://opensky-network.org/api/states/all`

**Bounding Box for KIX:**
```javascript
const KIX_BOUNDS = {
  lamin: 34.2,   // South latitude
  lamax: 34.7,   // North latitude
  lomin: 134.9,  // West longitude
  lomax: 135.6   // East longitude
};
```

**Request Example (OAuth2 Client Credentials Flow):**
```javascript
// Step 1: Get access token
const getAccessToken = async () => {
  const clientId = import.meta.env.VITE_OPENSKY_CLIENT_ID;
  const clientSecret = import.meta.env.VITE_OPENSKY_CLIENT_SECRET;
  
  // If no credentials, use anonymous access
  if (!clientId || !clientSecret) {
    return null;
  }
  
  const tokenUrl = 'https://opensky-network.org/auth/token';
  
  const response = await fetch(tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });
  
  const data = await response.json();
  return data.access_token;
};

// Step 2: Fetch flight data with token
const fetchFlightData = async (accessToken) => {
  const url = `https://opensky-network.org/api/states/all?lamin=${KIX_BOUNDS.lamin}&lamax=${KIX_BOUNDS.lamax}&lomin=${KIX_BOUNDS.lomin}&lomax=${KIX_BOUNDS.lomax}`;

  const headers = {};
  
  // Add auth header if we have a token
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const response = await fetch(url, { headers });
  return response.json();
};
```

**Token Management:**
- Access tokens expire after 30 minutes
- Store token in memory and refresh when expired
- Fall back to anonymous access if token fetch fails

**Response Structure:**
```javascript
{
  "time": 1706012345,
  "states": [
    [
      "icao24",        // [0] Unique ICAO 24-bit address
      "callsign",      // [1] Callsign (8 chars)
      "origin_country",// [2] Country of origin
      "time_position", // [3] Unix timestamp of last position
      "last_contact",  // [4] Unix timestamp of last contact
      "longitude",     // [5] WGS-84 longitude
      "latitude",      // [6] WGS-84 latitude
      "baro_altitude", // [7] Barometric altitude (meters)
      "on_ground",     // [8] Boolean
      "velocity",      // [9] Ground speed (m/s)
      "true_track",    // [10] Heading in degrees
      "vertical_rate", // [11] Vertical rate (m/s)
      "sensors",       // [12] Sensor IDs
      "geo_altitude",  // [13] Geometric altitude (meters)
      "squawk",        // [14] Transponder code
      "spi",           // [15] Special position indicator
      "position_source"// [16] Source of position
    ],
    // ... more aircraft
  ]
}
```

### 6.4 Rate Limits & Constraints

| Constraint | Limit | Mitigation |
|------------|-------|------------|
| Anonymous requests | 400/day | Use authenticated requests |
| Authenticated requests | 4000/day (~2.7/min) | 10-second refresh = 8640/day → Need auth |
| Bounding box queries | Lower credit cost | Already using bbox |

**Calculation:**
- 10-second refresh = 6 requests/minute = 360 requests/hour = 8,640 requests/day
- Free authenticated tier: 4,000-8,000 credits/day
- **Solution:** With authentication and contributing data, 8,000 credits/day is sufficient for ~13 hours of continuous use. For demo purposes, this is adequate.

### 6.5 Environment Variables

```bash
# .env.local (never commit this file)
VITE_OPENSKY_CLIENT_ID=your_client_id
VITE_OPENSKY_CLIENT_SECRET=your_client_secret
```

**Vercel Environment Variables:**
- `VITE_OPENSKY_CLIENT_ID` - OpenSky API Client ID
- `VITE_OPENSKY_CLIENT_SECRET` - OpenSky API Client Secret

**How to get credentials:**
1. Go to https://opensky-network.org/my-opensky/account
2. Click "Create & Download" under API Client section
3. Open the downloaded `credentials.json` file
4. Copy `clientId` and `clientSecret` values

**Rate Limits:**
| Mode | Requests/Day | Good For |
|------|--------------|----------|
| Anonymous (no credentials) | 400/day | ~1 hour demo at 10s refresh |
| Authenticated (OAuth2) | 4,000/day | ~11 hours at 10s refresh |

---

## 7. User Interface Design

### 7.1 Visual Theme: Classic Radar Green

**Design Inspiration:** Traditional Air Traffic Control radar displays from the 1980s-90s, featuring phosphor green on dark backgrounds.

**Color Specifications:**

| Element | Color Code | Usage |
|---------|------------|-------|
| Background (darkest) | #0a0f0a | Main app background |
| Background (panel) | #0d120d | Sidebar, cards |
| Primary Green | #00ff00 | Aircraft dots, key text |
| Secondary Green | #00cc00 | Secondary elements |
| Dim Green | #008800 | Inactive, secondary text |
| Grid/Border | #003300 | Subtle dividers |
| Highlight | #33ff33 | Hover states, selected |
| Warning | #ffaa00 | Amber alerts |
| Text Glow | 0 0 10px #00ff00 | Text shadow for CRT effect |

**Typography:**
```css
font-family: 'Courier New', 'Consolas', monospace;
```

**CRT Effect (subtle):**
```css
/* Scanline overlay */
.crt-overlay {
  background: repeating-linear-gradient(
    0deg,
    rgba(0, 0, 0, 0.15),
    rgba(0, 0, 0, 0.15) 1px,
    transparent 1px,
    transparent 2px
  );
}

/* Text glow */
.radar-text {
  text-shadow: 0 0 5px #00ff00, 0 0 10px #00ff00;
}
```

### 7.2 Layout Specifications

#### Desktop Layout (≥1024px)

```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER: Osaka Sky Watch    [Banner Message]    [About] [Filter]│
├────────────────────┬────────────────────────────────────────────┤
│                    │                                            │
│     SIDEBAR        │                                            │
│   ┌──────────┐     │                    MAP                     │
│   │ Arrivals │     │                                            │
│   │ ──────── │     │              [Aircraft dots]               │
│   │ JAL123   │     │                   ✈                       │
│   │ ANA456   │     │             ✈          ✈                  │
│   │          │     │                                            │
│   ├──────────┤     │                  ✈                        │
│   │Departures│     │                                            │
│   │ ──────── │     │         [KIX Airport marked]               │
│   │ KIX→NRT  │     │                                            │
│   │ KIX→HND  │     │                                            │
│   └──────────┘     │                                            │
│                    │                                            │
│  Last updated:     ├────────────────────────────────────────────┤
│  14:32:05 JST      │ Status: Memindai... | Aircraft: 23 | ████░ │
└────────────────────┴────────────────────────────────────────────┘
```

#### Mobile Layout (<768px)

```
┌─────────────────────────┐
│ Osaka Sky Watch  [≡][?] │
├─────────────────────────┤
│                         │
│                         │
│          MAP            │
│                         │
│     [Aircraft dots]     │
│                         │
│                         │
│                         │
├─────────────────────────┤
│ ▲ Flights (23)          │
│ ┌─────────────────────┐ │
│ │ Arrivals │Departures│ │
│ │ JAL123   │ ANA789   │ │
│ └─────────────────────┘ │
└─────────────────────────┘
```

### 7.3 Component Specifications

#### Header Component

```
┌──────────────────────────────────────────────────────────────┐
│ ◉ OSAKA SKY WATCH v1.0.0                                     │
│                                                              │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │  "Hai Alex, ini baru awal. Mau coba bareng?"             │ │
│ └──────────────────────────────────────────────────────────┘ │
│                                              [Filter ▼] [?]  │
└──────────────────────────────────────────────────────────────┘
```

- Logo/title with radar sweep animation (optional)
- Banner message in highlighted box
- Filter dropdown and About button

#### Aircraft Marker

```
    ▲       ← Simple triangle/arrow pointing in heading direction
   ╱ ╲      
  ╱   ╲     Color: #00ff00 (bright green)
            Size: 12px base, scales with zoom
            
  ●────     Trail: 5-point fading line behind
```

#### Flight Popup

```
┌─────────────────────────────┐
│ ✈ JAL123                    │
│ Japan Airlines              │
├─────────────────────────────┤
│ Altitude    │ 35,000 ft     │
│ Speed       │ 485 kts       │
│ Heading     │ 245°          │
│ Vert. Rate  │ +1,200 ft/min │
│ Route       │ HND → KIX     │
└─────────────────────────────┘
```

#### About Modal (with Easter Egg)

```
┌───────────────────────────────────────┐
│              ABOUT           [×]      │
├───────────────────────────────────────┤
│                                       │
│         OSAKA SKY WATCH               │
│            Version 1.0.0              │
│                                       │
│  Real-time flight tracking for        │
│  Kansai International Airport         │
│                                       │
│  ─────────────────────────────        │
│                                       │
│  Data provided by OpenSky Network     │
│                                       │
│  Created by: Edward Wijaya            │
│                                       │
│  ─────────────────────────────        │
│                                       │
│  [Click here 5 times to discover      │  ← Hidden prompt (very subtle)
│   something special]                  │
│                                       │
│  ═════════════════════════════        │
│  🤖 Dibuat dengan bantuan Claude AI   │  ← Revealed after 5 clicks
│  ═════════════════════════════        │
│                                       │
└───────────────────────────────────────┘
```

---

## 8. Data Specifications

### 8.1 Unit Conversions

All data from OpenSky is in metric. Convert to aviation standard:

| Metric (OpenSky) | Aviation Standard | Conversion |
|------------------|-------------------|------------|
| Altitude (meters) | Feet | × 3.28084 |
| Speed (m/s) | Knots | × 1.94384 |
| Vertical rate (m/s) | ft/min | × 196.85 |
| Heading (degrees) | Degrees | No conversion |

**Utility Functions:**
```javascript
// utils/formatters.js

export const metersToFeet = (meters) => {
  if (meters === null) return 'N/A';
  return Math.round(meters * 3.28084).toLocaleString();
};

export const msToKnots = (ms) => {
  if (ms === null) return 'N/A';
  return Math.round(ms * 1.94384);
};

export const msToFtMin = (ms) => {
  if (ms === null) return 'N/A';
  const ftMin = Math.round(ms * 196.85);
  return ftMin > 0 ? `+${ftMin.toLocaleString()}` : ftMin.toLocaleString();
};

export const formatHeading = (degrees) => {
  if (degrees === null) return 'N/A';
  return `${Math.round(degrees)}°`;
};
```

### 8.2 Airline Code Mapping

```javascript
// utils/airlines.js

export const AIRLINE_CODES = {
  'JAL': { name: 'Japan Airlines', country: 'Japan' },
  'ANA': { name: 'All Nippon Airways', country: 'Japan' },
  'APJ': { name: 'Peach Aviation', country: 'Japan' },
  'JJP': { name: 'Jetstar Japan', country: 'Japan' },
  'SJO': { name: 'Spring Japan', country: 'Japan' },
  'SKY': { name: 'Skymark Airlines', country: 'Japan' },
  'ADO': { name: 'Air Do', country: 'Japan' },
  'SNA': { name: 'Solaseed Air', country: 'Japan' },
  'KAL': { name: 'Korean Air', country: 'South Korea' },
  'AAR': { name: 'Asiana Airlines', country: 'South Korea' },
  'CPA': { name: 'Cathay Pacific', country: 'Hong Kong' },
  'CCA': { name: 'Air China', country: 'China' },
  'CES': { name: 'China Eastern', country: 'China' },
  'CSN': { name: 'China Southern', country: 'China' },
  'EVA': { name: 'EVA Air', country: 'Taiwan' },
  'CAL': { name: 'China Airlines', country: 'Taiwan' },
  'THA': { name: 'Thai Airways', country: 'Thailand' },
  'SIA': { name: 'Singapore Airlines', country: 'Singapore' },
  'MAS': { name: 'Malaysia Airlines', country: 'Malaysia' },
  'QFA': { name: 'Qantas', country: 'Australia' },
  'UAE': { name: 'Emirates', country: 'UAE' },
  'BAW': { name: 'British Airways', country: 'UK' },
  'DLH': { name: 'Lufthansa', country: 'Germany' },
  'AFR': { name: 'Air France', country: 'France' },
  'KLM': { name: 'KLM', country: 'Netherlands' },
  'FIN': { name: 'Finnair', country: 'Finland' },
  'UAL': { name: 'United Airlines', country: 'USA' },
  'DAL': { name: 'Delta Air Lines', country: 'USA' },
  'AAL': { name: 'American Airlines', country: 'USA' },
  'FDX': { name: 'FedEx', country: 'USA' },
  'UPS': { name: 'UPS Airlines', country: 'USA' },
};

export const getAirlineFromCallsign = (callsign) => {
  if (!callsign) return { name: 'Unknown', country: 'Unknown' };
  const code = callsign.trim().substring(0, 3).toUpperCase();
  return AIRLINE_CODES[code] || { name: callsign.trim(), country: 'Unknown' };
};
```

### 8.3 Time Formatting

```javascript
// utils/formatters.js

export const formatJSTTime = (unixTimestamp) => {
  if (!unixTimestamp) return 'N/A';
  
  const date = new Date(unixTimestamp * 1000);
  
  return date.toLocaleTimeString('ja-JP', {
    timeZone: 'Asia/Tokyo',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }) + ' JST';
};

export const formatJSTDateTime = (unixTimestamp) => {
  if (!unixTimestamp) return 'N/A';
  
  const date = new Date(unixTimestamp * 1000);
  
  return date.toLocaleString('ja-JP', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }) + ' JST';
};
```

---

## 9. Error Handling & Edge Cases

### 9.1 Error States

| Scenario | User Message (Bahasa) | Behavior |
|----------|----------------------|----------|
| API fetch failed | "Radar offline, mohon tunggu..." | Show last known data, retry in 30s |
| Rate limited | "Terlalu banyak permintaan, istirahat sebentar..." | Pause refresh, retry in 60s |
| No aircraft detected | "Tidak ada pesawat terdeteksi" | Show empty map with message |
| Network offline | "Koneksi terputus, memeriksa ulang..." | Show offline indicator, auto-retry |
| Token expired | (silent) | Auto-refresh token, retry request |
| Invalid credentials | "Mode anonim aktif" | Fall back to anonymous access |

### 9.2 Loading States

| State | Visual | Message |
|-------|--------|---------|
| Initial load | Pulsing radar sweep animation | "Memindai ruang udara..." |
| Refresh in progress | Subtle spinner in header | "Memperbarui..." |
| Countdown to refresh | Progress bar (10 segments) | "Pembaruan dalam X detik" |

### 9.3 Edge Cases

| Case | Handling |
|------|----------|
| Aircraft with null position | Skip rendering, don't include in list |
| Aircraft with null callsign | Display ICAO24 code instead |
| Duplicate ICAO24 (rare) | Use most recent data |
| Very old position data (>60s) | Mark as "stale" with dimmed marker |
| Aircraft on ground | Show with different icon/color (optional: gray) |

---

## 10. Deployment Guide

### 10.1 Prerequisites

1. **GitHub Account** - https://github.com/ewijaya ✓
2. **Vercel Account** - Sign up at https://vercel.com (use GitHub login)
3. **OpenSky Account** - Register at https://opensky-network.org/index.php/register

### 10.2 OpenSky Account Setup

1. Go to https://opensky-network.org/index.php/register
2. Fill in registration form
3. Verify email
4. Note your username and password for later

### 10.3 Local Development Setup

```bash
# Clone the repository
git clone https://github.com/ewijaya/osaka-sky-watch.git
cd osaka-sky-watch

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Edit .env.local with your OpenSky credentials
# VITE_OPENSKY_USERNAME=your_username
# VITE_OPENSKY_PASSWORD=your_password

# Start development server
npm run dev

# Open http://localhost:5173 in browser
```

### 10.4 Vercel Deployment (Step-by-Step)

#### Step 1: Push Code to GitHub

```bash
# Initialize git (if not already)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Osaka Sky Watch v1.0.0"

# Add remote
git remote add origin https://github.com/ewijaya/osaka-sky-watch.git

# Push
git push -u origin main
```

#### Step 2: Connect Vercel to GitHub

1. Go to https://vercel.com
2. Click "Sign Up" → "Continue with GitHub"
3. Authorize Vercel to access your GitHub

#### Step 3: Import Project

1. Click "Add New..." → "Project"
2. Find "osaka-sky-watch" in repository list
3. Click "Import"

#### Step 4: Configure Environment Variables

**IMPORTANT: Do this BEFORE clicking Deploy**

1. Expand "Environment Variables" section
2. Add variable:
   - Name: `VITE_OPENSKY_CLIENT_ID`
   - Value: `ewijaya@gmail.com-api-client`
   - Click "Add"
3. Add variable:
   - Name: `VITE_OPENSKY_CLIENT_SECRET`
   - Value: (your client secret from credentials.json)
   - Click "Add"

#### Step 5: Deploy

1. Framework Preset: Vite (should auto-detect)
2. Build Command: `npm run build` (default)
3. Output Directory: `dist` (default)
4. Click "Deploy"

#### Step 6: Access Your App

After deployment (usually 1-2 minutes):
- Your app will be at: `https://osaka-sky-watch.vercel.app`
- Or similar URL based on your project name

### 10.5 Updating the App

After making changes:

```bash
git add .
git commit -m "Description of changes"
git push
```

Vercel automatically redeploys when you push to main branch.

### 10.6 Vercel Configuration File

```json
// vercel.json
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist"
}
```

---

## 11. Success Criteria

### 11.1 Functional Requirements

| Requirement | Acceptance Criteria |
|-------------|-------------------|
| Map displays | KIX-centered map loads within 5 seconds |
| Aircraft visible | At least 1 aircraft dot shown (if any in airspace) |
| Auto-refresh works | Data updates every 10 seconds automatically |
| Click interaction | Clicking aircraft shows popup with details |
| Sidebar functions | Arrivals/departures list populates and is clickable |
| Filter works | Selecting airline filters map and list |
| Mobile works | App is usable on mobile screen |
| Banner visible | Indonesian message displays prominently |
| Easter egg works | Clicking About area 5 times reveals AI credit |

### 11.2 Performance Targets

| Metric | Target |
|--------|--------|
| First Contentful Paint | < 2 seconds |
| Time to Interactive | < 5 seconds |
| Lighthouse Performance | > 70 |
| No console errors | Pass |

### 11.3 The "Alex Test"

**Success is achieved when:**
1. Alex sees the app and says "How did you build that so fast?"
2. Alex explores the features and finds them functional
3. Alex discovers the Easter egg and understands AI was involved
4. Alex considers the invitation "Mau coba bareng?" positively

---

## 12. Appendices

### Appendix A: KIX Airport Reference

| Property | Value |
|----------|-------|
| Full Name | Kansai International Airport |
| IATA Code | KIX |
| ICAO Code | RJBB |
| Latitude | 34.4347° N |
| Longitude | 135.2440° E |
| Elevation | 26 ft (8 m) |
| Time Zone | JST (UTC+9) |
| Runways | 06R/24L, 06L/24R |

### Appendix B: Useful Links

| Resource | URL |
|----------|-----|
| OpenSky Network | https://opensky-network.org |
| OpenSky API Docs | https://openskynetwork.github.io/opensky-api/ |
| React Leaflet | https://react-leaflet.js.org |
| Vercel Docs | https://vercel.com/docs |
| Vite Docs | https://vitejs.dev |

### Appendix C: Indonesian Text Reference

| English | Bahasa Indonesia |
|---------|------------------|
| Scanning airspace... | Memindai ruang udara... |
| No aircraft detected | Tidak ada pesawat terdeteksi |
| Updating... | Memperbarui... |
| Radar offline, please wait... | Radar offline, mohon tunggu... |
| Connection lost, retrying... | Koneksi terputus, memeriksa ulang... |
| Built with the help of Claude AI | Dibuat dengan bantuan Claude AI |
| All Airlines | Semua Maskapai |
| Arrivals | Kedatangan |
| Departures | Keberangkatan |
| Altitude | Ketinggian |
| Speed | Kecepatan |
| Heading | Arah |
| About | Tentang |

### Appendix D: File Checklist

```
□ package.json
□ vite.config.js
□ vercel.json
□ .env.example
□ .gitignore
□ README.md
□ src/main.jsx
□ src/App.jsx
□ src/styles/globals.css
□ src/components/Map/FlightMap.jsx
□ src/components/Map/AircraftMarker.jsx
□ src/components/Sidebar/Sidebar.jsx
□ src/components/Sidebar/FlightList.jsx
□ src/components/Header/Header.jsx
□ src/components/Modal/AboutModal.jsx
□ src/components/Filters/AirlineFilter.jsx
□ src/hooks/useFlightData.js
□ src/utils/api.js
□ src/utils/formatters.js
□ src/utils/airlines.js
□ src/utils/constants.js
□ public/favicon.ico
```

---

## Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2026-01-23 | Edward Wijaya | Initial PRD |

---

*End of Document*
