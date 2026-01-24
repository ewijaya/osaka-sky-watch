# Osaka Sky Watch

Real-time flight tracking for the Kansai region (KIX, ITM, UKB airports) with a classic radar-style visualization.

**[Live Demo](https://osaka-sky-watch.vercel.app)**

## Features

- **Live Aircraft Tracking**: Real-time positions of aircraft in the Osaka/Kansai region
- **Auto-Refresh**: Data updates every 20 seconds
- **Flight Details**: Click any aircraft to see altitude, speed, heading, and more
- **Arrivals/Departures**: Sidebar list showing incoming and outgoing flights
- **Airline Filter**: Filter aircraft by airline
- **Flight Trails**: Visual trails showing recent aircraft movement
- **Multilingual**: English, Japanese, Indonesian, Spanish
- **Weather Panel**: Current weather conditions at KIX
- **Radar Theme**: Classic green-on-black aviation radar aesthetic

## Data Sources

The app uses a cascading data source strategy:

| Priority | Source | Description |
|----------|--------|-------------|
| 1 | [Airplanes.live](https://airplanes.live) | Primary - Free, no auth, cloud-friendly |
| 2 | [OpenSky Network](https://opensky-network.org) | Fallback - May be blocked from cloud IPs |
| 3 | Sample Data | Last resort - Demo mode with realistic flights |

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

For OpenSky fallback authentication, create a `.env.local` file:

```bash
OPENSKY_CLIENT_ID=your-client-id
OPENSKY_CLIENT_SECRET=your-client-secret
```

To get OpenSky credentials:
1. Register at https://opensky-network.org
2. Go to https://opensky-network.org/my-opensky/account
3. Click "Reset Credential" under API Client section
4. Use the `clientId` and `clientSecret` from the downloaded file

Note: Airplanes.live (primary source) requires no authentication.

## Technology Stack

- **React 19** - UI framework
- **Vite** - Build tool
- **Leaflet** - Map rendering
- **i18next** - Internationalization
- **Airplanes.live API** - Primary flight data
- **OpenSky Network API** - Fallback flight data

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. (Optional) Add environment variables for OpenSky fallback
4. Deploy

The serverless function at `/api/flights.js` handles the data fetching.

### Manual Build

```bash
npm run build
# Output in dist/ folder
```

## Airports Covered

| Airport | IATA/ICAO | Location |
|---------|-----------|----------|
| Kansai International | KIX / RJBB | 34.43°N, 135.24°E |
| Osaka Itami | ITM / RJOO | 34.79°N, 135.44°E |
| Kobe Airport | UKB / RJBE | 34.63°N, 135.22°E |

## Rate Limits

| Source | Limit | At 20s Refresh |
|--------|-------|----------------|
| Airplanes.live | 1 req/sec | Well under limit |
| OpenSky (auth) | 4,000/day | ~22 hours |
| OpenSky (anon) | 400/day | ~2 hours |

## License

MIT

## Author

Edward Wijaya
