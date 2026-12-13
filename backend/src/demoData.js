// Clearly labelled DEMO data.
// Used only when API keys are missing or a live API call fails, so the full
// flow (city -> weather -> decision -> places -> map) can still be shown in
// class. The UI and API response always say "demo" in this mode; this data
// is never presented as live weather.

// Different featured cities get different demo weather so every branch of
// the decision logic can be demonstrated.
const DEMO_WEATHER = {
  Vehari: { condition: 'Clear', description: 'clear sky (demo)', tempC: 29, feelsLikeC: 31, humidity: 38, windKmh: 11 },
  Multan: { condition: 'Clear', description: 'very hot and sunny (demo)', tempC: 41, feelsLikeC: 44, humidity: 24, windKmh: 14 },
  Burewala: { condition: 'Clouds', description: 'scattered clouds (demo)', tempC: 27, feelsLikeC: 28, humidity: 45, windKmh: 9 },
  Pakpattan: { condition: 'Rain', description: 'light rain (demo)', tempC: 23, feelsLikeC: 23, humidity: 78, windKmh: 16 },
  Sahiwal: { condition: 'Clear', description: 'clear sky (demo)', tempC: 26, feelsLikeC: 27, humidity: 40, windKmh: 10 },
  Khanewal: { condition: 'Clouds', description: 'broken clouds (demo)', tempC: 30, feelsLikeC: 32, humidity: 42, windKmh: 12 },
  Lodhran: { condition: 'Clear', description: 'hot and sunny (demo)', tempC: 39, feelsLikeC: 42, humidity: 26, windKmh: 13 },
  Bahawalpur: { condition: 'Clear', description: 'clear sky (demo)', tempC: 31, feelsLikeC: 33, humidity: 30, windKmh: 12 },
};

const DEMO_PLACE_TEMPLATES = {
  indoor: [
    ['City Museum (demo)', 'entertainment.museum'],
    ['Central Shopping Mall (demo)', 'commercial.shopping_mall'],
    ['Old Town Cafe (demo)', 'catering.cafe'],
    ['Family Restaurant (demo)', 'catering.restaurant'],
    ['Heritage Gallery (demo)', 'entertainment.museum'],
    ['City Food Street (demo)', 'catering.restaurant'],
  ],
  outdoor: [
    ['City Park (demo)', 'leisure.park'],
    ['Historic Gate (demo)', 'tourism.sights'],
    ['River View Point (demo)', 'tourism.attraction'],
    ['Canal Park (demo)', 'leisure.park'],
    ['Old Fort Point (demo)', 'tourism.sights'],
    ['Lake Side Park (demo)', 'leisure.park'],
  ],
  mixed: [
    ['City Park (demo)', 'leisure.park'],
    ['City Museum (demo)', 'entertainment.museum'],
    ['Old Town Cafe (demo)', 'catering.cafe'],
    ['Historic Gate (demo)', 'tourism.sights'],
    ['Central Shopping Mall (demo)', 'commercial.shopping_mall'],
    ['Canal Park (demo)', 'leisure.park'],
  ],
};

function demoWeatherFor(city) {
  return DEMO_WEATHER[city.name] || {
    condition: 'Clear', description: 'clear sky (demo)', tempC: 28, feelsLikeC: 29, humidity: 40, windKmh: 10,
  };
}

function demoPlacesFor(city, mood) {
  const templates = DEMO_PLACE_TEMPLATES[mood] || DEMO_PLACE_TEMPLATES.mixed;
  // Small offsets around the city centre so markers spread out on the map.
  const offsets = [
    [0.008, 0.006], [-0.006, 0.01], [0.012, -0.008],
    [-0.011, -0.007], [0.004, -0.014], [-0.014, 0.003],
  ];
  return templates.map(([name, category], i) => {
    const [dLat, dLon] = offsets[i % offsets.length];
    const lat = city.lat + dLat;
    const lon = city.lon + dLon;
    const distanceM = Math.round(Math.hypot(dLat * 111000, dLon * 97000));
    return {
      id: `demo-${city.name}-${i}`,
      name: `${city.name} ${name}`,
      category,
      address: `${city.name} (demo sample place)`,
      lat,
      lon,
      distanceM,
    };
  });
}

module.exports = { demoWeatherFor, demoPlacesFor };
