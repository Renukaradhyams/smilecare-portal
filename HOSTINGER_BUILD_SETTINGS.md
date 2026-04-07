# Hostinger Build Settings Review (GitHub Import)

Use these settings for repository **smilecare-portal** when deploying the frontend to:

- `https://aradhyanextgenlabs.online`

## Recommended values

| Setting | Value |
|---|---|
| Framework preset | `Vite` |
| Branch | `main` |
| Node version | `22.x` (frontend build). `20.x` is also safe if available. |
| Root directory | `./` |
| Build command | `npm run build:ci` |
| Output directory | `dist` |
| Install command | `npm ci --include=dev --legacy-peer-deps` |

## Environment variables to add

Also set:

```env
NPM_CONFIG_PRODUCTION=false
NPM_CONFIG_LEGACY_PEER_DEPS=true
```


Add this in the Hostinger dashboard (Project → Environment Variables):

```env
VITE_API_BASE_URL=https://aradhyanextgenlabs.online/api
```

Without this variable, frontend requests may go to localhost in production.

Build note: `vite.config.ts` imports `@vitejs/plugin-react-swc`, so build environments must install build-time packages (do not omit dev/build deps).

## Important architecture note

This GitHub/Vite deploy setting publishes only the **frontend**.
Your **Express backend** (`server/index.js`) must run separately (VPS + PM2 + Nginx reverse proxy), as described in `HOSTINGER_DEPLOYMENT.md`.

## Quick post-deploy checks

1. Open `https://aradhyanextgenlabs.online` and verify pages load.
2. Open browser devtools Network tab and confirm API calls go to `https://aradhyanextgenlabs.online/api/...`.
3. Verify backend health from server side:
   ```bash
   curl -I http://127.0.0.1:5000/
   pm2 status
   ```


## If Vite is set up, how does Express run?

Vite build/deploy runs only the frontend static files (`dist/`).
The Express API runs as a separate process on the VPS.

Flow:
1. Browser loads frontend from Hostinger/Nginx (`/`).
2. Frontend calls `https://aradhyanextgenlabs.online/api/...` using `VITE_API_BASE_URL`.
3. Nginx forwards `/api/*` to Express at `http://127.0.0.1:5000`.
4. PM2 keeps Express alive and restarts it on reboot/crash.

Commands on VPS:
```bash
cd /var/www/smilecare-portal/server
npm ci
pm2 start index.js --name smilecare-api
pm2 save
pm2 startup
```

Nginx route needed:
```nginx
location /api/ {
  proxy_pass http://127.0.0.1:5000/api/;
}
```

So: **Vite != backend runtime**. Vite serves frontend; PM2+Node runs Express.
