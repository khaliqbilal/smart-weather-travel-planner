# Smart Weather-Based Travel & Activity Planner

A web application that suggests places to visit based on the current weather
in a city. The backend first calls the **OpenWeatherMap API** for live
weather and coordinates, applies decision logic to choose indoor, outdoor or
mixed activities, then calls the **Geoapify Places API** with those
categories — so the output of the first API becomes the input of the second.

## Features

- Live weather for any searched city, with featured cities from the
  Vehari/Multan area (Vehari is the default)
- Weather-based activity decision (indoor / outdoor / mixed) with a reason
- Suggested places from Geoapify, shown on a Leaflet map
- Radius expansion for small cities (5 km → 10 km → 20 km → 30 km) until
  enough places are found
- 10-minute result caching and clear error states
- Demo mode with clearly labelled sample data when API keys are not set,
  so the full flow can be shown without keys; live mode when keys are added
- API keys stay only in the backend `.env` file, never in the frontend

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Leaflet
- **Backend:** Node.js, Express
- **APIs:** OpenWeatherMap, Geoapify Places

## How to Run

1. Install Node.js (LTS) from https://nodejs.org
2. Copy `backend/.env.example` to `backend/.env` and add your own free
   OpenWeatherMap and Geoapify API keys (skip this to run in demo mode).
3. Start the backend:

   ```bash
   cd backend
   npm install
   npm start
   ```

4. In a second terminal, start the frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

5. Open http://localhost:5173 in your browser.
   On Windows you can also double-click `run.bat`.

## Author

**Bilal Khaliq**
