# Vanilla JS Weather Dashboard

A dependency-free version of the weather dashboard: three files, no build step, no API key.

Uses the same [Open-Meteo API](https://open-meteo.com/) as the main React app, but implemented in plain HTML/CSS/JavaScript. Useful as a minimal reference implementation or for embedding where a build toolchain isn't available.

## Features

- City search via Open-Meteo geocoding
- Current conditions (feels-like, humidity, wind, pressure, sunrise/sunset)
- Next-24-hours strip with precipitation probability
- 7-day forecast
- °C/°F toggle and browser geolocation

## Run

Open `index.html` directly in a browser, or serve the folder:

```bash
python -m http.server
# then visit http://localhost:8000
```

For the full-featured React + TypeScript app, see the [repository root](../../README.md).
