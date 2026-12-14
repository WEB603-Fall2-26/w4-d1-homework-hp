import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'OPENWEATHER_');
  const apiKey = env.OPENWEATHER_API_KEY;
  function attachWeatherApi(server) {
    server.middlewares.use('/api/weather', async (req, res) => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');

      function send(status, data) {
        res.statusCode = status;
        res.end(JSON.stringify(data));
      }

      if (req.method !== 'GET') return send(405, { message: 'Method unavailable.' });
      const city = new URL(req.url, 'http://localhost').searchParams.get('city')?.trim();
      if (!city || city.length > 120) return send(400, { message: 'Enter a valid location.' });
      if (!apiKey) return send(503, { message: 'Add OPENWEATHER_API_KEY to .env and restart the app.' });

      try {
        const url = new URL('https://api.openweathermap.org/data/2.5/weather');
        url.search = new URLSearchParams({ q: city, appid: apiKey, units: 'standard' });
        const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
        if (response.status === 404) return send(404, { message: 'Location not found. Try a city and country code.' });
        if (response.status === 401) return send(503, { message: 'OpenWeather did not accept the configured API key.' });
        if (!response.ok) return send(502, { message: 'OpenWeather is temporarily unavailable.' });
        return send(200, await response.json());
      } catch {
        return send(502, { message: 'Could not reach OpenWeather. Try again.' });
      }
    });
  }

  return {
    plugins: [{
      name: 'local-weather-api',
      configureServer: attachWeatherApi,
      configurePreviewServer: attachWeatherApi
    }]
  };
});
