# Seed.ai hackathon demo

A mobile-friendly web demo based on the Seed.ai Figma file. It is built with plain HTML, CSS, and browser JavaScript, plus a small Node server for the AI endpoints. It has no third-party packages.

## Run locally

Requires Node.js 18 or newer.

```sh
node server.mjs
```

Open `http://localhost:3000`.

The app starts in demo mode. Farmer access is available without sign-up. Use the role menu to preview farmer, agro-dealer, and extension worker views.

## Enable live AI

Set `OPENAI_API_KEY` in the server environment. The key stays on the server and is never exposed to the browser. `OPENAI_MODEL` defaults to `gpt-4.1-mini`.

For local development, copy `.env.example` to `.env` and add your key there. The server reads `.env` locally. On Render, add `OPENAI_API_KEY` in the service environment settings; `render.yaml` defines the service and model variable.

## Deploy on Render

1. Push this folder to a GitHub repository.
2. In Render, create a new **Blueprint** and connect that repository.
3. Render reads `render.yaml`; set `OPENAI_API_KEY` in the service environment if live AI is needed.
4. Wait for the service deploy, open its public URL, and try the guest flow on a phone.

## Demo behavior and integration gaps

- The displayed Kano/Kaduna map and contacts are illustrative demo data, not live locations or directions. Contact confirmation saves a request to History; there are no verified phone numbers yet.
- The seed checker recognizes the sample tag `SD-2026-0421` (also `0421`) and checks for label fields reflected in sections 31–32 of the National Agricultural Seeds Council Act, 2019. It is not connected to the NASC / National Seed Tracker records and does not verify tag authenticity or certify legal compliance. NASC describes the National Seed Tracker as supporting barcode tags and seed source verification; access to that official system is required for a genuine lookup.
- Chat and crop photo analysis use live AI only when a server API key is configured. Without it, the app shows demo guidance.
- History and field reports are stored in the current browser's local storage. This starter has no shared database, user accounts, or multi-device sync.
- Use only synthetic contact, farm, and report data in the demo. Add an authoritative seed registry, verified location source, secure accounts, and persistent backend storage before real-world use.
