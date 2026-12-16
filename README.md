# Seed.ai hackathon demo

A responsive multi-role prototype that restores the welcome and account entry flow, farmer tools, and dealer and extension worker workspaces from the supplied designs. Built with HTML, CSS, browser JavaScript, a small Node server, Leaflet maps, and ZXing QR decoding.

## Run locally

Requires Node.js 18 or newer.

```sh
npm install
npm start
```

Open `http://localhost:3000`. The server serves the public landing page at `/`, the welcome flow at `/welcome`, demo profiles at `/account?role=Farmer&mode=create`, and the main app at `/app`.

The farmer tools work without an account. Create a local demo profile to preview Farmer, Agro-dealer, Extension worker, or Organisation flows. These profiles are stored in the current browser's `localStorage`; this is not secure authentication or shared storage. Use fictional details and do not use real passwords or sensitive personal data.

## Features in this prototype

- Public landing page and role chooser, local demo create/sign-in flows, profile view, and role-specific dashboards.
- Farmer dashboard, seed-tag form and QR scanner, crop-photo guidance, tutor chat, activity history, and location lookup.
- Interactive Leaflet map with pan/zoom, sample contact pins, search/filter, and an optional browser location marker.
- Agro-dealer inventory preview and extension worker dashboard with a three-step field report.
- AI tutor and crop-photo API routes. With no API key, the app returns demo guidance; with a server-side key, the Node service requests a response from the configured model.

## Camera and map requirements

Camera scanning and browser location require a secure context: use `localhost` while developing or deploy on HTTPS. A visitor also has to grant camera or location permission. QR scanning uses ZXing, with the browser `BarcodeDetector` as a fallback. Users can instead upload a QR image or type the printed tag number.

The Leaflet map fetches visible tiles from the standard OpenStreetMap tile service and displays its attribution. That community tile service has a usage policy; for a public or high-traffic product, choose a tile provider with terms that fit your usage or host an appropriate tile service. Do not prefetch tiles or use this service as an offline map.

The pins and directory cards currently use fictional sample data around Kano and Kaduna. User location only centers the map; it does not establish nearby verified businesses. Replace the sample contacts with a maintained, permissioned directory including real coordinates, current contact details, and a way to verify listings.

## What remains for production

- **Authentication and shared profiles:** add a backend, persistent database, password hashing or a trusted identity provider, session handling, and role-based authorization. The current local demo forms do not authenticate anyone.
- **Official seed-tag verification:** obtain authorized access to NASC / Seed Tracker records (or another official registry), document its schema and permitted use, and implement a server-side lookup. This UI only reads QR text and compares it with a tiny illustrative sample; it does not confirm that a label or seed lot is genuine. The public seed company directory is linked as a reference and is not treated as an API.
- **Trusted map listings:** source and maintain verified dealer/extension contacts and coordinates, set a consent and update process, and use an appropriate tile provider for expected traffic.
- **AI services:** set `OPENAI_API_KEY` as a secret in the server environment if you want tutor and image-analysis responses. Do not commit the key or place it in browser code. Review the API provider's billing and data handling before sending user photos or messages.

## Enable live AI

For local development, copy `.env.example` to `.env` and add your key. The server reads `.env`; the key stays server-side. `OPENAI_MODEL` defaults to `gpt-4.1-mini`.

On Render, configure `OPENAI_API_KEY` in the service's Environment settings if live AI is needed. Without it, the app remains in demo mode.

## Deploy on Render

The included `render.yaml` uses `npm install` and `node server.mjs`. Connect the updated repository to the existing Render service (or create a new web service), deploy the branch you intend to demo, and wait for `/api/status` to respond. Open the root URL to see the landing page and test `/welcome` and `/app` on a phone. Camera and location need the HTTPS Render URL and browser permission.

Do not assume this local project copy has changed GitHub or the running Render service; those only change after you commit/push the updated source and redeploy it.
