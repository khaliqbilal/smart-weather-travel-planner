// Featured cities around Vehari / Multan (Bilal's area). Vehari is the default.
const FEATURED_CITIES = [
  { name: 'Vehari', lat: 30.0444, lon: 72.3489 },
  { name: 'Multan', lat: 30.1575, lon: 71.5249 },
  { name: 'Burewala', lat: 30.1667, lon: 72.6833 },
  { name: 'Pakpattan', lat: 30.3436, lon: 73.3868 },
  { name: 'Sahiwal', lat: 30.6682, lon: 73.1114 },
  { name: 'Khanewal', lat: 30.3017, lon: 71.9321 },
  { name: 'Lodhran', lat: 29.5333, lon: 71.6333 },
  { name: 'Bahawalpur', lat: 29.3956, lon: 71.6836 },
];

function findFeaturedCity(name) {
  if (!name) return null;
  const wanted = String(name).trim().toLowerCase();
  return FEATURED_CITIES.find((c) => c.name.toLowerCase() === wanted) || null;
}

module.exports = { FEATURED_CITIES, findFeaturedCity };
