import { useCallback, useEffect, useState } from 'react';
import PlacesMap from './components/PlacesMap.jsx';

const FEATURED = ['Vehari', 'Multan', 'Burewala', 'Pakpattan', 'Sahiwal', 'Khanewal', 'Lodhran', 'Bahawalpur'];

function formatDistance(m) {
  if (m === null || m === undefined) return '';
  return m < 1000 ? `${m} m away` : `${(m / 1000).toFixed(1)} km away`;
}

export default function App() {
  const [query, setQuery] = useState('Vehari');
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const loadPlan = useCallback(async (cityName) => {
    setLoading(true);
    setError('');
    setSelectedId(null);
    try {
      const res = await fetch(`/api/plan?city=${encodeURIComponent(cityName)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
      setPlan(data);
    } catch (err) {
      setPlan(null);
      setError(
        err.message === 'Failed to fetch'
          ? 'Backend is not running. Please start the backend first (see README), then refresh this page.'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlan('Vehari'); // Vehari is the default city
  }, [loadPlan]);

  const onSearch = (e) => {
    e.preventDefault();
    if (query.trim()) loadPlan(query.trim());
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 to-emerald-50 text-slate-800">
      <header className="mx-auto max-w-6xl px-4 pt-8 pb-4 text-center">
        <h1 className="text-3xl font-bold text-sky-900 sm:text-4xl">
          Smart Weather-Based Travel &amp; Activity Planner
        </h1>
        <p className="mt-2 text-slate-600">
          Live weather decides the plan: indoor, outdoor or mixed places near your city.
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Bilal Khaliq (SP24-BCS-027) &amp; Muhammad Saad Khalid (SP24-BCS-129) · Submitted to Dr. Waseem Akram
        </p>
        {plan && (
          <span
            className={`mt-3 inline-block rounded-full px-3 py-1 text-sm font-semibold ${
              plan.mode === 'live' ? 'bg-emerald-600 text-white' : 'bg-amber-400 text-slate-900'
            }`}
          >
            {plan.mode === 'live' ? 'LIVE mode — real APIs' : 'DEMO mode — sample data'}
          </span>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-10">
        <form onSubmit={onSearch} className="mx-auto flex max-w-xl gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a city, e.g. Vehari"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 shadow-sm focus:border-sky-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-sky-700 px-5 py-3 font-semibold text-white shadow-sm hover:bg-sky-800 disabled:opacity-60"
          >
            {loading ? 'Loading…' : 'Plan'}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {FEATURED.map((city) => (
            <button
              key={city}
              onClick={() => {
                setQuery(city);
                loadPlan(city);
              }}
              className={`rounded-full px-3 py-1 text-sm shadow-sm ${
                plan?.city?.name === city
                  ? 'bg-sky-700 text-white'
                  : 'bg-white text-sky-800 hover:bg-sky-50'
              }`}
            >
              {city}
            </button>
          ))}
        </div>

        {plan?.notice && (
          <div className="mx-auto mt-5 max-w-3xl rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {plan.notice}
          </div>
        )}

        {error && (
          <div className="mx-auto mt-6 max-w-3xl rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-800">
            {error}
          </div>
        )}

        {loading && !plan && (
          <p className="mt-10 text-center text-slate-500">Loading weather and places…</p>
        )}

        {plan && (
          <div className="mt-6 grid gap-6 lg:grid-cols-5">
            <section className="space-y-6 lg:col-span-2">
              <div className="rounded-2xl bg-white p-5 shadow">
                <h2 className="text-xl font-bold">
                  {plan.city.name} — {plan.weather.condition}
                </h2>
                <p className="capitalize text-slate-500">{plan.weather.description}</p>
                <p className="mt-3 text-5xl font-bold text-sky-800">
                  {Math.round(plan.weather.tempC)}°C
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
                  <div className="rounded-lg bg-sky-50 p-2">
                    <p className="font-bold">{Math.round(plan.weather.feelsLikeC)}°C</p>
                    <p className="text-slate-500">Feels like</p>
                  </div>
                  <div className="rounded-lg bg-sky-50 p-2">
                    <p className="font-bold">{plan.weather.humidity}%</p>
                    <p className="text-slate-500">Humidity</p>
                  </div>
                  <div className="rounded-lg bg-sky-50 p-2">
                    <p className="font-bold">{plan.weather.windKmh} km/h</p>
                    <p className="text-slate-500">Wind</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-sky-800 p-5 text-white shadow">
                <h3 className="text-lg font-bold">{plan.decision.title}</h3>
                <p className="mt-1 text-sky-100">{plan.decision.reason}</p>
                <p className="mt-3 text-xs text-sky-200">
                  How it works: OpenWeatherMap gives the weather → our backend decides indoor/outdoor →
                  Geoapify Places returns matching places within {(plan.radiusM / 1000).toFixed(0)} km.
                </p>
              </div>

              <div className="rounded-2xl bg-white p-5 shadow">
                <h3 className="mb-3 text-lg font-bold">
                  Suggested places ({plan.places.length})
                </h3>
                {plan.places.length === 0 ? (
                  <p className="text-slate-500">
                    No places found near this city yet. Try a bigger nearby city, for example Multan.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {plan.places.map((place) => (
                      <li key={place.id}>
                        <button
                          onClick={() => setSelectedId(place.id)}
                          className={`w-full rounded-xl border px-3 py-2 text-left ${
                            selectedId === place.id
                              ? 'border-sky-600 bg-sky-50'
                              : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <span className="font-semibold">{place.name}</span>
                          <span className="block text-sm text-slate-500">
                            {place.category} · {formatDistance(place.distanceM)}
                          </span>
                          {place.address && (
                            <span className="block text-xs text-slate-400">{place.address}</span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            <section className="lg:col-span-3">
              <div className="h-[520px] overflow-hidden rounded-2xl bg-white p-2 shadow">
                <PlacesMap
                  city={plan.city}
                  places={plan.places}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                />
              </div>
              <p className="mt-2 text-center text-sm text-slate-500">
                Click a place in the list to see it on the map.
              </p>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
