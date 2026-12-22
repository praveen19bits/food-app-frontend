# food-app-frontend

React + Vite frontend for [food-app](https://github.com/praveen19bits/food-app). Deployed
independently from the Spring Boot backend — see `food-app`'s `CorsConfig` for the
backend-side counterpart of this split.

## Local development

```bash
npm install
npm run dev
```

By default the dev server proxies `/api/*` to `http://localhost:8080` (the backend
running locally), so the browser sees everything as same-origin and no CORS
configuration is needed. Override with `VITE_PORT` / `SPRING_BOOT_PORT` env vars if
either service runs on a different port.

## Production build

```bash
VITE_API_BASE_URL=https://api.food-app.example.com npm run build
```

`VITE_API_BASE_URL` must point at the deployed backend; without it, API calls are
relative and only work behind a proxy that forwards `/api/*` to the backend. The build
output in `dist/` is a static site — serve it from any static host or via the included
`Dockerfile` (nginx, with SPA fallback for client-side routes).

Because the frontend and backend are different origins in production, requests are
sent with `credentials: 'include'` and the backend's `CorsConfig` must allow this
origin with credentials.
