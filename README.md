# Bansify AI

One product, two clients - this **Web App** (React 19 + Vite 6 + Tailwind 4) and a native **Android App** (Jetpack Compose) - both powered by **one Cloudflare Worker** (`worker/`)

## Architecture

```
apps/web (React, static)  ─┐
                           ├─→  worker/ (Cloudflare Worker, ONE API)
Android app (Compose)     ─┘      ├── D1: users, providers, models, cache, usage, feedback, user_memory
                                  ├── KV: answer cache (24h TTL) & rate limits
                                  └── Bansify Accounts (session JWT)
```

## Free-Tier Reality

Total free capacity across all configured providers (Groq ~1,000/day, Gemini Flash-Lite ~500/day, OpenRouter free ~50/day, Workers AI) is roughly **2,500-3,000 requests/day** - enough for **~200-400 daily active users**.

## Development

### Web App
```bash
npm install
npm run lint
npm run build
npm run dev
```

### Cloudflare Worker
```bash
cd worker
npm install
npm run lint
npm test
npm run dev
```

## UI Design System & Typography

- Aligned with **Bansify Accounts** (`accounts.bansify.com`) and **Bansify Pay** (`pay.bansify.com`) Material 3 Expressive design tokens (`#121118` dark canvas / `#f7f5fa` light canvas, `#4b46c8` primary container, `#c2c0ff` dark accent, scallop seal icons, pill navigation, rounded sticky drawer & topbar).
- Single unified font across the entire app: **Space Grotesk** (`400`, `500`, `600`, `700`), matching Bansify Accounts.

## AI Studio Preview / Demo Mode

- `src/lib/demoMode.ts` provides a strictly isolated preview mode (sample session, models, providers, history, and simulated streaming chat) so the complete workspace UI is visible in AI Studio and local development (`*.run.app`, `localhost`, `127.0.0.1`, Vite `DEV`).
- **Zero production impact**: `isDemoMode()` and `isDemoHostEligible()` unconditionally return `false` on `bansify.com` and `*.bansify.com` hosts, with no override possible.
- You can toggle between preview mode and the real sign-in screen directly inside AI Studio via `?demo=0` / `?demo=1` or the in-app **Preview mode · Sign-in screen** control.

