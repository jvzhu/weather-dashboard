# weather-dashboard

A responsive weather dashboard built with React, TypeScript, Tailwind CSS, and the Open-Meteo API.

## Features

- Current weather details with humidity, wind speed, UV index, pressure, visibility, and precipitation
- 24-hour scrolling forecast and 5-day outlook
- City search with autocomplete suggestions
- Save up to 8 favorite cities for one-click switching (oldest saved city is evicted when full)
- Browser geolocation on load with graceful fallback
- Persisted favorites, Celsius/Fahrenheit, and dark/light theme toggles
- Weather alert panel and resilient loading/error states

## Development

```bash
npm install
npm run dev
```

## Quality checks

```bash
npm run lint
npm run build
```
