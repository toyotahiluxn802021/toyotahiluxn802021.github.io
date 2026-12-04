# Selah — Progressive Web App (PWA)

Selah is an offline-first Christian daily prayer, Examen, Scripture reading, intercession, and historic creed companion.

## What's Inside
- `index.html` — App shell with PWA manifest, Apple touch icons, and safe-area viewport support
- `styles.css` — Sanctuary (light) & Vespers (dark) themes, responsive mobile/desktop layout
- `app.js` — Interactive logic, `localStorage` persistence, Web Audio chime, and service worker registration
- `manifest.webmanifest` — Web App Manifest for installing on iOS, Android, macOS, Windows, and Linux
- `sw.js` — Offline-first Service Worker caching the entire app shell
- `icons/icon-192.png` & `icons/icon-512.png` — App launcher icons

## Run Locally
Because Service Workers require HTTP/HTTPS (not `file://`), serve the folder with any static server:

```bash
python3 -m http.server 8080
```
Then open `http://localhost:8080` in Chrome, Edge, or Safari.

## Deploy & Install on Your Phone or Desktop
1. Upload the contents of this folder to any static host with HTTPS (such as **GitHub Pages**, **Cloudflare Pages**, **Netlify**, or **Vercel**).
2. Open the site URL:
   - **Desktop (Chrome / Edge)**: Click the **Install App** button in the top bar (or the install icon in the address bar).
   - **Android (Chrome)**: Tap **Install App** or open the browser menu → **Install app**.
   - **iPhone / iPad (Safari)**: Tap **Share** → **Add to Home Screen**.
