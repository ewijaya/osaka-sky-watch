# Osaka Sky Watch

Real-time flight tracking for Kansai International Airport (KIX) with a classic radar-style visualization.

**[Live Demo](https://osaka-sky-watch.vercel.app)**

## Features

- **Live Aircraft Tracking**: Real-time positions of aircraft around KIX airport
- **Auto-Refresh**: Data updates every 10 seconds
- **Flight Details**: Click any aircraft to see altitude, speed, heading, and more
- **Arrivals/Departures**: Sidebar list showing incoming and outgoing flights
- **Airline Filter**: Filter aircraft by airline
- **Flight Trails**: Visual trails showing recent aircraft movement
- **Radar Theme**: Classic green-on-black aviation radar aesthetic

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/ewijaya/osaka-sky-watch.git
cd osaka-sky-watch

# Install dependencies
npm install

# Start development server
npm run dev
```

### Environment Setup (Optional)

For higher API rate limits, create a `.env.local` file with your OpenSky credentials:

```bash
cp .env.example .env.local
# Edit .env.local with your credentials
```

To get credentials:
1. Register at https://opensky-network.org
2. Go to https://opensky-network.org/my-opensky/account
3. Click "Create & Download" under API Client section
4. Use the `clientId` and `clientSecret` from the downloaded file

## Technology Stack

- **React 18** - UI framework
- **Vite** - Build tool
- **Leaflet** - Map rendering
- **OpenSky Network API** - Flight data

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables (optional)
4. Deploy

### Manual Build

```bash
npm run build
# Output in dist/ folder
```

## Airport Information

| Property | Value |
|----------|-------|
| Airport | Kansai International Airport |
| IATA/ICAO | KIX / RJBB |
| Location | 34.4347°N, 135.2440°E |
| Timezone | JST (UTC+9) |

## Rate Limits

| Mode | Requests/Day | Duration at 10s Refresh |
|------|--------------|------------------------|
| Anonymous | 400 | ~1 hour |
| Authenticated | 4,000 | ~11 hours |

## License

MIT

## Author

Edward Wijaya
