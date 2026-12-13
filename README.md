# Harry Mofoka — Interactive macOS & iOS Portfolio

An interactive macOS desktop and iOS mobile developer portfolio built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, **Zustand**, and **GSAP**.

## Highlights
- **Adaptive Desktop & Mobile OS Experience:** Draggable windows, dock, control center, Light/Dark theme tokens, Finder, Safari, Terminal (`xterm.js`), Weather, Maps, Music, Apple TV, Siri, and Contact apps.
- **Hardened Server APIs:** `/api/groq/chat`, `/api/groq/speech`, `/api/groq/transcribe`, and `/api/contact` enforce same-origin validation, per-IP sliding-window rate limiting (`429` + `Retry-After`), input validation, and Content-Security-Policy headers.
- **Deterministic Offline-Safe Data:** Weather (`wttr.in` + deterministic forecast utilities in `src/module/shared/data/weatherUtils.jsx`), Maps (Nominatim geocoding + Google Maps embed), Apple TV (built-in catalog with optional live TMDB shelves), and Contact form with offline `localStorage` outbox fallback.
- **SSR & Accessibility:** Semantic initial SSR portfolio summary, keyboard-accessible theme selectors, and scoped context menus that preserve native browser menus inside inputs and links.

## Environment Variables
Copy `.env.example` to `.env.local`:

| Variable | Required | Purpose |
| --- | --- | --- |
| `SITE_URL` | Optional | Canonical production URL for metadata/sitemap |
| `GROQ_API_KEY` | Optional | Server-side Groq API key for Siri chat/transcription |
| `NEXT_PUBLIC_GROQ_TTS_ENABLED` | Optional | Set `"true"` to enable Groq Orpheus voice output |
| `NEXT_PUBLIC_JAMENDO_CLIENT_ID` | Optional | Public Jamendo client ID for Music app streaming |
| `NEXT_PUBLIC_TMDB_API_KEY` | Optional | Public TMDB key for live Apple TV trending shelves |
| `NEXT_PUBLIC_WEATHER_API_URL` | Optional | Weather endpoint (defaults to `https://wttr.in`) |
| `NEXT_PUBLIC_NOMINATIM_API_URL` | Optional | Geocoding endpoint (defaults to `https://nominatim.openstreetmap.org`) |
| `CONTACT_WEBHOOK_URL` | Optional | Webhook URL to forward `POST /api/contact` inquiries |

## Scripts
```bash
npm install
npm run dev      # Local development server
npm run lint     # ESLint check
npm test         # Automated test suite (node:test)
npm run build    # Production Next.js build
```

## Documentation
- [Architecture Guide](docs/ARCHITECTURE.md)
- [MIT License](LICENSE)
