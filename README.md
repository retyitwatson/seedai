# Seed.ai

Seed.ai brings seed label checks, crop guidance, local support, and extension field reporting into one responsive application.

## Run locally

Requires Node.js 18 or newer.

```sh
npm install
npm start
```

Open `http://localhost:3000`. The public landing page is at `/`, the welcome and account flow is at `/welcome`, and the application is at `/app`.

## Included features

- Public landing page, welcome screen, and account flows for farmers, agro-dealers, extension workers, and organisations.
- Farmer dashboard, seed-tag QR reader, manual tag lookup, crop photo capture or upload, farming tutor, activity history, and location-aware map.
- Extension worker workspace with a Reports menu item and a three-step field report.
- Agro-dealer workspace and profile management.
- Leaflet map with pan and zoom. Listings appear when a verified contact directory is configured.

## Integrations and data

The scanner reads QR text and provides a label checklist. It does not confirm seed certification. The Seed Portal company directory is linked as a public reference; no QR-to-lot verification service is integrated. Refer to the official Seed Portal and NASC records when confirming a seed lot.

Profiles and reports are stored in the current browser. Add a backend and identity provider before relying on accounts or shared records. The map requires a maintained directory of verified local contacts.

The tutor and crop photo review use the `/api/chat` and `/api/diagnose` routes. Configure `OPENAI_API_KEY` in the server environment to enable live AI responses; without it, the app returns general guidance.

Camera and browser location require HTTPS or `localhost`, plus visitor permission. QR reading uses ZXing or the browser's `BarcodeDetector`. The map uses OpenStreetMap tiles and attribution.

## Deploy on Render

The included `render.yaml` runs `npm install` and `node server.mjs`. Connect the repository to a Render web service and deploy the intended branch. Set `OPENAI_API_KEY` in Render's Environment settings only if live AI responses are needed.
