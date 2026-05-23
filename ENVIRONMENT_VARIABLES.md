# Environment Variables

## Current (Frontend-Only Mode)

No environment variables are required for the frontend-only demo. All data is served from local mock JSON files.

---

## When Backend Is Connected

Create a `.env.local` file in the project root:

```env
# Backend API base URL
VITE_API_BASE_URL=https://api.yourdomain.com/api/v1

# Optional: Feature flags
VITE_ENABLE_REAL_TIME=false
VITE_ENABLE_MFA=false

# Optional: Monitoring
VITE_SENTRY_DSN=your-sentry-dsn-here
```

---

## Variable Reference

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_BASE_URL` | YES (with backend) | — | Backend API base URL |
| `VITE_ENABLE_REAL_TIME` | NO | false | Enable WebSocket real-time updates |
| `VITE_ENABLE_MFA` | NO | false | Enable MFA login flow |
| `VITE_SENTRY_DSN` | NO | — | Sentry error tracking DSN |

---

## Notes

- All frontend env vars must be prefixed with `VITE_` to be exposed to the browser (Vite convention)
- Never put secrets (API keys, database passwords) in frontend env vars
- `.env.local` is gitignored by default — never commit it
- For CI/CD, set env vars in your platform's environment settings (Vercel, Netlify, GitHub Actions)
