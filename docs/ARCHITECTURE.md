# Architecture — Interactive macOS / iOS Portfolio

## Stack
- **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4
- **State:** Zustand + Immer (`src/store/window.js`)
- **Animations & Interactions:** GSAP + Draggable, xterm.js, react-pdf

## Module Layout
- `src/app/api/groq/*` — Rate-limited, same-origin-protected server routes for Siri chat, speech, and Whisper voice transcription
- `src/app/api/contact/route.js` — Validated, honeypot-protected inquiry endpoint with optional `CONTACT_WEBHOOK_URL` delivery
- `src/lib/api-guard.js` — Shared per-IP sliding-window rate limiter and origin verifier
- `src/module/desktop/` & `src/module/mobile/` — Adaptive desktop macOS & mobile iOS workspaces
- `src/module/shared/` — Consolidated cross-platform modules (including deterministic `weatherUtils.jsx` and `GlobalAudio`)
- `tests/portfolio.test.mjs` — Automated Node.js unit & regression tests
