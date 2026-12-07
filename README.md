# AI Boat Photo (Boat Booth)

A trade-show kiosk: a visitor picks a boat experience, snaps a webcam photo, and the xAI Grok Imagine API places them into a photoreal scene on the water, then animates it into a short shareable video.

## Stack

- pnpm workspaces, Node.js 22+, TypeScript
- Frontend: React + Vite (`artifacts/boat-booth`)
- Backend: Express 5 (`artifacts/api-server`)
- Image/video generation: xAI Grok Imagine API (`grok-imagine-image-2.0`, `grok-imagine-video-1.5`)
- Generation storage: in-memory (no database configured in this checkout)

## Setup

```powershell
pnpm install
```

Create `artifacts/api-server/.env` (see `.env.example`) with:

```
XAI_API_KEY=your-key-here
PORT=5000
```

## Run

```powershell
pnpm --filter @workspace/api-server run dev
```

```powershell
pnpm --filter @workspace/boat-booth run dev
```

The frontend's Vite dev server proxies `/api/*` to the backend on port 5000. Set `PORT` and `BASE_PATH` env vars for the frontend (e.g. `PORT=5173`, `BASE_PATH=/`).

## Where things live

- Scene definitions + prompt templates: `artifacts/api-server/src/lib/scenes.ts`
- xAI Grok client (image edit + image-to-video): `artifacts/api-server/src/lib/grok.ts`
- In-memory generation store: `artifacts/api-server/src/lib/store.ts`
- Routes: `artifacts/api-server/src/routes/{scenes,generations,booth}.ts`
- Frontend kiosk: `artifacts/boat-booth/src/` (home attract screen + multi-step create flow)
- Frontend API client: `artifacts/api-client-react/src/index.ts`

## Known limitations

- Generations are stored in memory only; they're lost on server restart. The original design called for Postgres + Drizzle, but no database is configured in this checkout.
- No auth/rate limiting on the API routes — fine for a supervised kiosk, not for a public endpoint.
