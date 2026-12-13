require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { FEATURED_CITIES, findFeaturedCity } = require('./cities');
const { decideActivity } = require('./decision');
const { demoWeatherFor, demoPlacesFor } = require('./demoData');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const OPENWEATHER_KEY = process.env.OPENWEATHER_API_KEY || '';
const GEOAPIFY_KEY = process.env.GEOAPIFY_API_KEY || '';
const hasLiveKeys = Boolean(OPENWEATHER_KEY && GEOAPIFY_KEY);

// Simple in-memory cache: same city again within 10 minutes = instant reply,
// and fewer calls to the two APIs.
const cache = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000;

function cacheGet(key) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.value;
  cache.delete(key);
  return null;
}
function cacheSet(key, value) {
  cache.set(key, { at: Date.now(), value });
}

// ---------- API 1: OpenWeatherMap (current weather) ----------
async function fetchLiveWeather(cityName) {
  const url =
    'https://api.openweathermap.org/data/2.5/weather' +
    `?q=${encodeURIComponent(cityName)},PK&units=metric&appid=${OPENWEATHER_KEY}`;
  const res = await fetch(url);
  if (res.status === 404) {
    const err = new Error(`City "${cityName}" was not found. Please check the spelling.`);
    err.status = 404;
    throw err;
  }
  if (!res.ok) throw new Error(`OpenWeatherMap returned ${res.status}`);
  const data = await res.json();
  return {
    city: { name: data.name, lat: data.coord.lat, lon: data.coord.lon },
    weather: {
      condition: data.weather?.[0]?.main || 'Unknown',
      description: data.weather?.[0]?.description || '',
      tempC: data.main.temp,
      feelsLikeC: data.main.feels_like,
      humidity: data.main.humidity,
      windKmh: Math.round((data.wind?.speed || 0) * 3.6),
    },
  };
}

// ---------- API 2: Geoapify Places ----------
// The categories come from the weather decision, and the coordinates come
// from API 1's response. That is the API chaining in this project.
async function fetchLivePlaces(city, categories) {
  // Small cities may have few places nearby, so expand the radius step by
  // step until we have enough results (or reach the maximum radius).
  const radii = [5000, 10000, 20000, 30000];
  let places = [];
  let usedRadius = radii[0];

  for (const radius of radii) {
    usedRadius = radius;
    const url =
      'https://api.geoapify.com/v2/places' +
      `?categories=${encodeURIComponent(categories.join(','))}` +
      `&filter=circle:${city.lon},${city.lat},${radius}` +
      `&bias=proximity:${city.lon},${city.lat}` +
      `&limit=20&apiKey=${GEOAPIFY_KEY}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Geoapify returned ${res.status}`);
    const data = await res.json();
    places = (data.features || [])
      .filter((f) => f.properties && f.properties.name)
      .map((f) => ({
        id: f.properties.place_id,
        name: f.properties.name,
        category: (f.properties.categories || [])[0] || 'place',
        address: f.properties.formatted || f.properties.address_line2 || '',
        lat: f.properties.lat,
        lon: f.properties.lon,
        distanceM: f.properties.distance ?? null,
      }));
    if (places.length >= 6) break; // enough results, stop expanding
  }
  return { places, radiusM: usedRadius };
}

function buildDemoPlan(city, notice) {
  const weather = demoWeatherFor(city);
  const decision = decideActivity(weather);
  return {
    mode: 'demo',
    notice,
    city,
    weather,
    decision,
    places: demoPlacesFor(city, decision.mood),
    radiusM: 5000,
  };
}

// ---------- Routes ----------
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    mode: hasLiveKeys ? 'live' : 'demo',
    openWeatherKeyPresent: Boolean(OPENWEATHER_KEY),
    geoapifyKeyPresent: Boolean(GEOAPIFY_KEY),
  });
});

app.get('/api/cities', (req, res) => {
  res.json({ cities: FEATURED_CITIES, defaultCity: 'Vehari' });
});

app.get('/api/plan', async (req, res) => {
  const cityName = String(req.query.city || 'Vehari').trim();
  if (!cityName) return res.status(400).json({ error: 'Please enter a city name.' });

  const cacheKey = cityName.toLowerCase();
  const cached = cacheGet(cacheKey);
  if (cached) return res.json({ ...cached, cached: true });

  const featured = findFeaturedCity(cityName);

  if (!hasLiveKeys) {
    if (!featured) {
      return res.status(404).json({
        error:
          'Demo mode only covers the featured cities (Vehari, Multan, Burewala, Pakpattan, Sahiwal, Khanewal, Lodhran, Bahawalpur). Add free API keys in backend/.env to search any city live.',
      });
    }
    const plan = buildDemoPlan(
      featured,
      'Demo mode: API keys are not added yet, so this is sample data to show the full flow. Add keys in backend/.env for live weather and real places.'
    );
    cacheSet(cacheKey, plan);
    return res.json(plan);
  }

  try {
    // Step 1: weather from OpenWeatherMap.
    const { city, weather } = await fetchLiveWeather(cityName);
    // Step 2: our backend decides indoor / outdoor / mixed from that weather.
    const decision = decideActivity(weather);
    // Step 3: Geoapify Places, using the decision categories + city coordinates.
    const { places, radiusM } = await fetchLivePlaces(city, decision.categories);
    const plan = { mode: 'live', notice: null, city, weather, decision, places, radiusM };
    cacheSet(cacheKey, plan);
    return res.json(plan);
  } catch (err) {
    if (err.status === 404) return res.status(404).json({ error: err.message });
    // Live call failed (internet/key problem). If it is a featured city we can
    // still show the flow in clearly labelled demo mode instead of crashing.
    if (featured) {
      const plan = buildDemoPlan(
        featured,
        'Live APIs could not be reached, so demo sample data is shown instead. Check internet connection and API keys for live mode.'
      );
      return res.json(plan);
    }
    return res.status(502).json({
      error: 'Live weather/places services could not be reached. Please check internet and API keys, then try again.',
    });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
  console.log(hasLiveKeys ? 'Mode: LIVE (both API keys found)' : 'Mode: DEMO (add keys in backend/.env for live mode)');
});
