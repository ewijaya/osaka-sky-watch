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

## Data Source

| Source | Description |
|--------|-------------|
| [Airplanes.live](https://airplanes.live) | Free, no auth required, cloud-friendly |
| Sample Data | Fallback demo mode if API is unavailable |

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

### Environment Setup

No environment variables required. Airplanes.live API is free and requires no authentication.

## Technology Stack

- **React 19** - UI framework
- **Vite** - Build tool
- **Leaflet** - Map rendering
- **i18next** - Internationalization
- **Airplanes.live API** - Flight data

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

| Source | Limit | App Usage |
|--------|-------|-----------|
| Airplanes.live | 1 req/sec | 1 req/20 sec (well under limit) |

## License

MIT

## Author

Edward Wijaya
