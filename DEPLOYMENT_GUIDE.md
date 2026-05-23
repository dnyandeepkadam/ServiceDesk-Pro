# Deployment Guide

## Prerequisites

- Node.js 18+
- npm 9+

---

## Build

```bash
npm install
npm run build
```

Output is in `dist/` directory.

---

## Deploy to Vercel

1. Import repository to [vercel.com](https://vercel.com)
2. Framework preset: **Vite**
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add environment variables in Vercel dashboard

**Automatic deploys:** Push to `main` branch triggers deploy.

### vercel.json (for SPA routing)
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

---

## Deploy to Netlify

1. Connect repository at [netlify.com](https://netlify.com)
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Add environment variables in Netlify dashboard

### netlify.toml
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

## Environment Variables

Copy `.env.example` to `.env.local` for local development.

For production deployments, set environment variables in the hosting platform dashboard.

See `ENVIRONMENT_VARIABLES.md` for the full list.

---

## Running Locally

```bash
npm install
npm run dev
# App runs at http://localhost:5173
```

---

## TypeScript Check

```bash
npm run typecheck
```

---

## Lint

```bash
npm run lint
```
