# Interview Prep

Interview Prep is a full-stack app that lets users create accounts, upload a resume, and generate a personalized interview report with Google Gemini. Reports are validated with Zod, stored in MongoDB, and available from the user's dashboard.

## Project layout

- `Frontend/` — React, Vite, and Sass client
- `Backend/` — Express API, MongoDB models, resume parsing, and Gemini integration

## Run locally

Use Node.js 20.19+ (or 22.12+) and MongoDB. Create the environment files from the examples:

```powershell
Copy-Item Backend/.env.example Backend/.env
Copy-Item Frontend/.env.example Frontend/.env
```

Set `MONGO_URI`, `JWT_SECRET`, and `GOOGLE_GENAI_API_KEY` in `Backend/.env`. Keep the Gemini key and JWT secret in the backend only. Then install and start each app in a separate terminal:

```powershell
cd Backend
npm ci
npm run dev
```

```powershell
cd Frontend
npm ci
npm run dev
```

The frontend runs on `http://localhost:5173`; Vite proxies `/api` to `http://localhost:8000` by default. Set `VITE_API_PROXY_TARGET` if your local backend uses a different address.

## Deploy

Deploy the backend as a Node.js web service and the frontend as a static site. Deploy MongoDB separately (for example, with a managed MongoDB service) and allow connections from the backend host.

### Backend service

Use `Backend/` as the service root, `npm ci` as the install command, and `npm start` as the start command. Configure these environment variables in the host dashboard:

- `MONGO_URI` — production MongoDB connection string
- `JWT_SECRET` — long, random secret used to sign session tokens
- `GOOGLE_GENAI_API_KEY` — Gemini API key; never put this in a frontend variable
- `CLIENT_ORIGINS` — exact frontend origin, such as `https://app.example.com` (comma-separated if you have more than one)
- `COOKIE_SECURE=true`
- `COOKIE_SAME_SITE=lax`
- `GOOGLE_GENAI_MODEL` — optional; defaults to the model configured in `Backend/src/services/ai.service.js`
- `PORT` — use the port supplied by the hosting platform

The backend exposes `GET /health` as a readiness check. It returns success only while MongoDB is connected.

### Frontend static site

Use `Frontend/` as the site root, `npm ci` as the install command, and `npm run build` as the build command. Publish the generated `dist/` directory. Set `VITE_API_URL` to the deployed API base URL before building, including `/api`, for example:

```text
VITE_API_URL=https://api.example.com/api
```

Configure the static host to serve `index.html` for unknown paths (SPA fallback). This is needed when refreshing a route such as `/report/<id>`.

For cookie-based login, use HTTPS and preferably put the frontend and API on subdomains of the same site (for example, `app.example.com` and `api.example.com`). The backend's `CLIENT_ORIGINS` must exactly match the frontend origin. Keep `COOKIE_SAME_SITE=lax` for this same-site setup.

## Report generation

The report endpoint is `POST /api/report/create`. It requires an authenticated session cookie and multipart fields `resume` (PDF, DOCX, or TXT), `selfDescription`, and `jobDescription`. Gemini output is checked against the report schema before it is saved. Reports can be listed at `GET /api/report/` and fetched at `GET /api/report/:reportId`; both endpoints are scoped to the signed-in user.

## Checks

```powershell
cd Frontend
npm run lint
npm run build
```

```powershell
cd Backend
node --check server.js
node --check src/app.js
```
