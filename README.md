# Week 4 Day 1 Homework · Current Weather

1. Open this folder in VS Code.
2. Copy `.env.example` to `.env` and fill in `OPENWEATHER_API_KEY` with your OpenWeather key.
3. Run `npm ci` and `npm start` and open http://localhost:3000.
4. Search for a city such as `Los Angeles, US`.

The React app fetches data from a local Vite endpoint. The endpoint contacts OpenWeather so the key stays on the server side. The app converts Kelvin to Fahrenheit and shows the location, country, condition, icon, and low/high values from the current-weather response. Use the local app server to run the lookup.

The screenshots below use simulated data. A live lookup requires an active OpenWeather key.

![Weather display from a simulated Los Angeles response](screenshots/sample-weather.png)

![Location-not-found result from a simulated response](screenshots/location-error.png)

Push this project to the class homework repository and use its URL for Week 4 Day 1 Homework in GAP.
