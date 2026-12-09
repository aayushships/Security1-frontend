# Security1 Frontend

React and TypeScript frontend for the [Security1 Spring Boot backend](https://github.com/aayushships/Security1).

## Features

- User registration
- JWT login
- Protected dashboard route
- Role display
- Room listing
- Admin-only room creation
- Responsive UI

## Setup

1. Start the Spring Boot backend on port `8080`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:5173`.

Vite proxies `/user` and `/rooms` to `http://localhost:8080`, so the browser does not need direct cross-origin requests during local development.

For a deployed frontend, copy `.env.example` to `.env` and set `VITE_API_URL` to the public backend URL. The backend must permit that frontend origin in its CORS configuration.
