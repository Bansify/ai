# Bansify AI Workspace Guide

Bansify AI is a responsive, mobile-first developer and AI chat workspace aligned with **Bansify Accounts** (`accounts.bansify.com`) and **Bansify Pay** (`pay.bansify.com`), integrating with the Bansify AI Cloudflare Worker and GitHub repositories.

## Design Conventions
- **Material 3 Expressive tokens** matching Bansify Accounts & Pay: `#121118` dark / `#f7f5fa` light canvas, `#4b46c8` primary container, `#c2c0ff` dark primary accent, selectable accent presets (`indigo`, `ocean`, `emerald`, `amber`, `rose`, `violet`), scallop seal icons (`.bansify-seal`), rounded sticky drawer (`280px` / `80px` rail), and rounded-bottom topbar.
- **Single unified font**: **Space Grotesk** (`400`, `500`, `600`, `700`) everywhere — matching `accounts.bansify.com`. Do not introduce other font families.
- Fluid liquid layout using `app-container` and `--true-height` mobile height calculation.
- Strict user-select control (enabled inside inputs, textareas, and readable chat/transcript bodies).
- Dark/Light theme support synced via `data-theme` attribute and `<meta name="theme-color">`.

## Preview / Demo Mode (Non-Production Only)
- Implemented in `src/lib/demoMode.ts`.
- **Hard-blocked on production**: Always returns `false` on `bansify.com` and `*.bansify.com`.
- Active only on AI Studio preview hosts (`*.run.app`), localhost/Vite `DEV`, or explicit `VITE_DEMO_MODE=true` (when `demo=0` is not set).
- Provides fallback demo session, model catalogue, provider quotas, history threads, and simulated streaming replies without modifying production auth or API behavior.

## Core Features
1. **Bansify SSO & Account Switcher**: Shared `.bansify.com` session check via `/api/v1/me` and Bansify Accounts widget/sheet.
2. **Expressive AI Workspace**: Chat (`ChatV2`), History, Models, Studio (GitHub integration), Prompt Library, Local Scheduled Queue, Settings, and Ecosystem App Dock.
3. **GitHub Studio Tools**: Connect via OAuth or Personal Access Token (PAT), browse hierarchical file trees, edit code, and unpack/sync local `.zip` archives.
