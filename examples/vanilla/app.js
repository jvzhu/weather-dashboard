const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

// WMO weather interpretation codes → [label, day icon, night icon]
const WMO_CODES = {
  0: ["Clear sky", "☀️", "🌙"],
  1: ["Mainly clear", "🌤️", "🌙"],
  2: ["Partly cloudy", "⛅", "☁️"],
  3: ["Overcast", "☁️", "☁️"],
  45: ["Fog", "🌫️", "🌫️"],
  48: ["Rime fog", "🌫️", "🌫️"],
  51: ["Light drizzle", "🌦️", "🌧️"],
  53: ["Drizzle", "🌦️", "🌧️"],
  55: ["Dense drizzle", "🌧️", "🌧️"],
  56: ["Freezing drizzle", "🌧️", "🌧️"],
  57: ["Freezing drizzle", "🌧️", "🌧️"],
  61: ["Light rain", "🌦️", "🌧️"],
  63: ["Rain", "🌧️", "🌧️"],
  65: ["Heavy rain", "🌧️", "🌧️"],
  66: ["Freezing rain", "🌧️", "🌧️"],
  67: ["Freezing rain", "🌧️", "🌧️"],
  71: ["Light snow", "🌨️", "🌨️"],
  73: ["Snow", "🌨️", "🌨️"],
  75: ["Heavy snow", "❄️", "❄️"],
  77: ["Snow grains", "❄️", "❄️"],
  80: ["Light showers", "🌦️", "🌧️"],
  81: ["Showers", "🌧️", "🌧️"],
  82: ["Violent showers", "⛈️", "⛈️"],
  85: ["Snow showers", "🌨️", "🌨️"],
  86: ["Heavy snow showers", "❄️", "❄️"],
  95: ["Thunderstorm", "⛈️", "⛈️"],
  96: ["Thunderstorm + hail", "⛈️", "⛈️"],
  99: ["Thunderstorm + hail", "⛈️", "⛈️"],
};

const state = { unit: "celsius", place: null };

const $ = (id) => document.getElementById(id);
const show = (el) => el.removeAttribute("hidden");
const hide = (el) => el.setAttribute("hidden", "");

function describe(code, isDay = 1) {
  const [label, day, night] = WMO_CODES[code] ?? ["Unknown", "❓", "❓"];
  return { label, icon: isDay ? day : night };
}

function setStatus(msg, isError = false) {
  const el = $("status");
  if (!msg) return hide(el);
  el.textContent = msg;
  el.classList.toggle("error", isError);
  show(el);
}

async function geocode(name) {
  const url = `${GEO_URL}?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Geocoding failed (${res.status})`);
  const data = await res.json();
  if (!data.results?.length) throw new Error(`No results for “${name}”`);
  const r = data.results[0];
  return {
    name: [r.name, r.admin1, r.country_code].filter(Boolean).join(", "),
    lat: r.latitude,
    lon: r.longitude,
  };
}

async function fetchWeather({ lat, lon }) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day," +
      "weather_code,wind_speed_10m,surface_pressure",
    hourly: "temperature_2m,precipitation_probability,weather_code,is_day",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min," +
      "precipitation_probability_max,sunrise,sunset",
    timezone: "auto",
    forecast_days: "7",
  });
  if (state.unit === "fahrenheit") {
    params.set("temperature_unit", "fahrenheit");
    params.set("wind_speed_unit", "mph");
  }
  const res = await fetch(`${FORECAST_URL}?${params}`);
  if (!res.ok) throw new Error(`Weather fetch failed (${res.status})`);
  return res.json();
}

function render(data) {
  const u = data.current_units;
  const c = data.current;
  const { label, icon } = describe(c.weather_code, c.is_day);

  $("place-name").textContent = state.place.name;
  $("updated-at").textContent = `Updated ${new Date(c.time).toLocaleString()}`;
  $("current-icon").textContent = icon;
  $("current-temp").textContent = `${Math.round(c.temperature_2m)}${u.temperature_2m}`;
  $("current-label").textContent = label;
  $("feels-like").textContent = `${Math.round(c.apparent_temperature)}${u.apparent_temperature}`;
  $("humidity").textContent = `${c.relative_humidity_2m}${u.relative_humidity_2m}`;
  $("wind").textContent = `${Math.round(c.wind_speed_10m)} ${u.wind_speed_10m}`;
  $("pressure").textContent = `${Math.round(c.surface_pressure)} ${u.surface_pressure}`;

  const fmtTime = (iso) =>
    new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  $("sunrise").textContent = fmtTime(data.daily.sunrise[0]);
  $("sunset").textContent = fmtTime(data.daily.sunset[0]);

  // Hourly: next 24 hours from now
  const h = data.hourly;
  const start = h.time.findIndex((t) => new Date(t) >= new Date(c.time));
  $("hourly").innerHTML = h.time
    .slice(start, start + 24)
    .map((t, i) => {
      const idx = start + i;
      const d = describe(h.weather_code[idx], h.is_day[idx]);
      return `<div class="hour">
        <div class="h">${new Date(t).toLocaleTimeString([], { hour: "2-digit" })}</div>
        <div class="i" title="${d.label}">${d.icon}</div>
        <div class="t">${Math.round(h.temperature_2m[idx])}°</div>
        <div class="p">💧${h.precipitation_probability[idx]}%</div>
      </div>`;
    })
    .join("");

  // Daily: 7 days
  const dl = data.daily;
  $("daily").innerHTML = dl.time
    .map((t, i) => {
      const d = describe(dl.weather_code[i]);
      const day =
        i === 0 ? "Today" : new Date(t + "T00:00").toLocaleDateString([], { weekday: "short" });
      return `<div class="day">
        <div class="d">${day}</div>
        <div class="i" title="${d.label}">${d.icon}</div>
        <div><span class="hi">${Math.round(dl.temperature_2m_max[i])}°</span>
             <span class="lo">${Math.round(dl.temperature_2m_min[i])}°</span></div>
        <div class="p">💧${dl.precipitation_probability_max[i]}%</div>
      </div>`;
    })
    .join("");

  setStatus("");
  [$("current"), $("hourly-section"), $("daily-section")].forEach(show);
}

async function load(place) {
  try {
    setStatus("Loading…");
    state.place = place;
    render(await fetchWeather(place));
  } catch (err) {
    setStatus(err.message, true);
  }
}

// --- Events ---
$("search-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    setStatus("Searching…");
    await load(await geocode($("search-input").value.trim()));
  } catch (err) {
    setStatus(err.message, true);
  }
});

$("geo-btn").addEventListener("click", () => {
  if (!navigator.geolocation) return setStatus("Geolocation not supported", true);
  setStatus("Locating…");
  navigator.geolocation.getCurrentPosition(
    ({ coords }) =>
      load({ name: "My location", lat: coords.latitude, lon: coords.longitude }),
    () => setStatus("Location permission denied", true)
  );
});

$("unit-btn").addEventListener("click", () => {
  state.unit = state.unit === "celsius" ? "fahrenheit" : "celsius";
  $("unit-btn").textContent = state.unit === "celsius" ? "°F" : "°C";
  if (state.place) load(state.place);
});

// Initial view
load({ name: "New York, NY, US", lat: 40.7128, lon: -74.006 });
