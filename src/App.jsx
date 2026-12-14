import React, { useEffect, useState } from 'react';
import countries from 'i18n-iso-countries';
import english from 'i18n-iso-countries/langs/en.json';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLocationDot, faTemperatureArrowDown, faTemperatureArrowUp } from '@fortawesome/free-solid-svg-icons';

countries.registerLocale(english);

function fahrenheit(kelvin) {
  return Math.round((kelvin - 273.15) * 9 / 5 + 32) + '°F';
}

function Weather({ data }) {
  const { name, main, sys, weather: [conditions] } = data;
  const country = countries.getName(sys?.country, 'en') || sys?.country || 'Unavailable';
  return (
    <section className="weather-panel card mt-4" aria-label="Weather result">
      <div className="card-body">
        <div className="d-flex align-items-center gap-2">
          {/^\d{2}[dn]$/.test(conditions.icon) && <img src={'https://openweathermap.org/img/wn/' + conditions.icon + '@2x.png'} alt="" width="72" height="72" />}
          <div>
            <p className="display-5 mb-0 fw-semibold">{fahrenheit(main.temp)}</p>
            <h2 className="h5 mb-0"><FontAwesomeIcon icon={faLocationDot} className="me-2" />{name}</h2>
          </div>
        </div>
        <dl className="row mt-4 mb-0">
          <dt className="col-6"><FontAwesomeIcon icon={faTemperatureArrowDown} className="me-2" />Low</dt>
          <dd className="col-6">{fahrenheit(main.temp_min)}</dd>
          <dt className="col-6"><FontAwesomeIcon icon={faTemperatureArrowUp} className="me-2" />High</dt>
          <dd className="col-6">{fahrenheit(main.temp_max)}</dd>
          <dt className="col-6">Conditions</dt>
          <dd className="col-6 text-capitalize">{conditions.description}</dd>
          <dt className="col-6">Country</dt>
          <dd className="col-6">{country}</dd>
        </dl>
      </div>
    </section>
  );
}

export default function App() {
  const [input, setInput] = useState('');
  const [query, setQuery] = useState(null);
  const [result, setResult] = useState({ data: null, error: '', loading: false });

  useEffect(() => {
    if (!query) return undefined;
    const controller = new AbortController();

    async function fetchWeather() {
      try {
        const params = new URLSearchParams({ city: query.city });
        const response = await fetch('/api/weather?' + params, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message);
        if (!data.main || !data.weather?.length) throw new Error('Weather data is unavailable for this location.');
        if (!controller.signal.aborted) setResult({ data, error: '', loading: false });
      } catch (error) {
        if (controller.signal.aborted) return;
        setResult({ data: null, error: error.message || 'Could not load weather.', loading: false });
      }
    }

    fetchWeather();
    return () => controller.abort();
  }, [query]);

  function submit(event) {
    event.preventDefault();
    const city = input.trim();
    if (!city) return;
    setResult({ data: null, error: '', loading: true });
    setQuery({ city });
  }

  return (
    <main className="container weather-app py-5">
      <h1>Current Weather</h1>
      <form onSubmit={submit} className="mt-4">
        <label className="form-label" htmlFor="city">Location</label>
        <div className="input-group">
          <input className="form-control" id="city" value={input} placeholder="Los Angeles, US"
            onChange={(event) => setInput(event.target.value)} maxLength={120} required />
          <button className="btn btn-primary" disabled={!input.trim()}>Search</button>
        </div>
      </form>
      {result.loading && <p className="mt-3" role="status">Loading weather…</p>}
      {result.error && <p className="alert alert-danger mt-3" role="alert">{result.error}</p>}
      {result.data && <Weather data={result.data} />}
    </main>
  );
}
