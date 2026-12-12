# Osaka Sky Watch

Real-time flight tracking for the Kansai region (KIX, ITM, UKB airports) with a classic radar-style visualization and runway monitoring.

**[Live Demo](https://osaka-sky-watch.vercel.app)**

## Features

### Radar View
- **Live Aircraft Tracking**: Real-time positions of aircraft in the Osaka/Kansai region
- **Auto-Refresh**: Checks for new reports every 5 seconds while the tab is visible. Radar markers move between reported positions and stop at the latest known position.
- **Aircraft Detail Panel**: Click any aircraft to see detailed position, transponder data, and track history
- **Arrivals/Departures**: Sidebar list showing incoming and outgoing flights
- **Airline Filter**: Filter aircraft by airline
- **Flight Trails**: Visual trails showing recent aircraft movement
- **Navigation Aids**: Toggle VOR-DME and NDB stations on the map (data from OurAirports)

### Surface View
- **Runway Monitoring**: Real-time runway status for each airport
- **Airport Selector**: Switch between KIX, ITM, and UKB
- **Runway Status Indicators**: Clear (green), occupied (yellow), multiple traffic alert (red)
- **Ground Traffic**: Track aircraft positions on airport surfaces
- **Satellite Imagery**: ESRI World Imagery for better runway visibility
- **Authentic Runway Data**: Threshold coordinates from OurAirports

### General
- **Dual View Modes**: Switch between Radar and Surface views
- **Sound Effects**: Radar sweep and ping sounds with mute toggle
- **Multilingual**: English, Japanese, Indonesian, Spanish
- **Weather Panel**: Current weather conditions at KIX
- **Radar Theme**: Classic green-on-black aviation radar aesthetic with CRT scanline effect
- **Persistent Settings**: View mode, selected airport, and preferences saved locally
- **Mobile Responsive**: Optimized layout for mobile devices

## Data Sources

| Source | Description |
|--------|-------------|
| [adsb.fi](https://adsb.fi/) | Primary aircraft positions for personal, non-commercial use |
| [adsb.lol](https://www.adsb.lol/) | Backup positions under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| [Skywayz](https://suite.skywayz.id/) | Optional aircraft and airline details |
| [OurAirports](https://ourairports.com/data/) | Runway thresholds and navaid coordinates |
| [Open-Meteo](https://open-meteo.com) | Weather data |
| [CARTO](https://carto.com/basemaps/) / [OpenStreetMap](https://www.openstreetmap.org/copyright) | Radar map tiles |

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

Radar uses OpenStreetMap tiles by default. To use CARTO's basemap, copy
`.env.example` to `.env.local`, set `VITE_CARTO_API_KEY` to a
[CARTO Basemaps key](https://carto.com/basemaps/apikey), and restart Vite.
On Vercel, set the same variable for the target environment before building.
Vite includes this key in the browser bundle. Restrict it to your site's
domains in the CARTO dashboard and keep `.env.local` out of Git.

## Technology Stack

- **React 19** - UI framework
- **Vite 7** - Build tool
- **Leaflet / react-leaflet** - Map rendering
- **i18next** - Internationalization
- **Vercel Analytics** - Usage tracking

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Deploy

The serverless function at `/api/flights.js` handles the data fetching. A valid
empty response means no aircraft were detected. If both feeds fail, the radar
shows an offline notice and keeps the last known positions until service resumes.
Run `node --test` to test the flight endpoint with mocked feeds.

### Manual Build

```bash
npm run build
# Output in dist/ folder
```

## Airports Covered

| Airport | IATA/ICAO | Runways |
|---------|-----------|---------|
| Kansai International | KIX / RJBB | 06L/24R, 06R/24L |
| Osaka Itami | ITM / RJOO | 14L/32R, 14R/32L |
| Kobe Airport | UKB / RJBE | 09/27 |

## Rate Limits

| Source | Limit | App Usage |
|--------|-------|-----------|
| [adsb.fi](https://github.com/adsbfi/opendata) | 1 request/second | One poll every 5 seconds per active tab, with shared CDN caching |
| [adsb.lol](https://www.adsb.lol/docs/open-data/api) | 500 requests/day per IP without a key | Only when the primary feed fails |

## Known Limitations

1. **No Origin/Destination Info**: The position feeds do not include flight origin or destination. Determining which specific airport a flight is arriving at or departing from would require paid APIs (FlightAware, FlightRadar24).

2. **Arrivals/Departures Classification**: The "Arrivals" and "Departures" tabs use a heuristic based on altitude and vertical rate:
   - **Arriving**: Altitude < 3,000m AND descending
   - **Departing**: Altitude < 3,000m AND climbing
   - **Transiting**: Higher altitude (cruising over the region)

   This means a flight descending near Kobe will show as "arriving" but we cannot determine if it's heading to UKB, KIX, or ITM.

3. **Region-Wide Coverage**: The flight list shows all aircraft within a 50 NM radius of the Osaka region, not filtered by specific airport.

4. **Runway Detection**: Surface view runway occupancy detection uses geometric intersection with runway polygons. GPS accuracy and ADS-B update rates may cause brief false positives/negatives.

5. **Weather Data**: Weather is fetched from Open-Meteo API which provides general forecasts. It may not reflect real-time METAR/TAF aviation weather reports.

## License

MIT

## Author

Edward Wijaya
