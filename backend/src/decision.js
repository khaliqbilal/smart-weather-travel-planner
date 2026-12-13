// Weather -> activity decision.
// This is the "brain" between the two APIs: OpenWeatherMap output goes in,
// and Geoapify place categories come out.

const INDOOR_CATEGORIES = [
  'entertainment.museum',
  'commercial.shopping_mall',
  'catering.cafe',
  'catering.restaurant',
];
const OUTDOOR_CATEGORIES = ['leisure.park', 'tourism.attraction', 'tourism.sights'];
const MIXED_CATEGORIES = [
  'leisure.park',
  'tourism.attraction',
  'entertainment.museum',
  'catering.cafe',
];

function decideActivity(weather) {
  const condition = String(weather.condition || '').toLowerCase();
  const temp = Number(weather.tempC);
  const feels = Number(weather.feelsLikeC ?? weather.tempC);

  if (['rain', 'drizzle', 'thunderstorm', 'snow'].includes(condition)) {
    return {
      mood: 'indoor',
      title: 'Indoor plan',
      reason: `It is ${condition} right now, so indoor places are safer and more comfortable.`,
      categories: INDOOR_CATEGORIES,
    };
  }
  if (temp >= 38 || feels >= 42) {
    return {
      mood: 'indoor',
      title: 'Indoor plan (very hot)',
      reason: `It feels like ${Math.round(feels)}°C, which is too hot for outdoor activity, so we suggest indoor places.`,
      categories: INDOOR_CATEGORIES,
    };
  }
  if (temp <= 12) {
    return {
      mood: 'indoor',
      title: 'Cosy indoor plan',
      reason: `It is cold (${Math.round(temp)}°C), so warm indoor places like cafes and museums are better.`,
      categories: INDOOR_CATEGORIES,
    };
  }
  if (condition === 'clear' && temp >= 18 && temp <= 34) {
    return {
      mood: 'outdoor',
      title: 'Outdoor plan',
      reason: `Clear sky and ${Math.round(temp)}°C is good weather, so parks and sights are a great choice.`,
      categories: OUTDOOR_CATEGORIES,
    };
  }
  return {
    mood: 'mixed',
    title: 'Mixed plan',
    reason: `The weather is ${condition || 'mild'} at ${Math.round(temp)}°C, so we show a mix of outdoor and indoor places.`,
    categories: MIXED_CATEGORIES,
  };
}

module.exports = { decideActivity };
