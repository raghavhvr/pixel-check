# PixelGuard Agent

A Vercel-ready pre-implementation governance scanner for Floodlight tags, piggybacked pixels, GTM Custom HTML, affiliate pixels, and standalone marketing scripts.

## What it does

- Detects Floodlight tags and extracts `src`, `type`, `cat`, `ord`, and `u` variables.
- Separates main Floodlight risk from piggybacked/non-Google calls.
- Scans standalone pixels for suspicious JavaScript behavior.
- Extracts domains, URLs, iframes, images, scripts, and beacons.
- Flags eval, new Function, document.write, hidden iframes, redirects, storage/cookie access, fingerprinting signals, and PII-like parameters.
- Produces a 0-100 risk score and classifies as Approved / Needs Review / Blocked.

## Run locally

```powershell
npm install
npm run dev
```

Open:

```text
http://localhost:3000/scan
```

## Build

```powershell
npm run build
npm start
```

## Deploy to Vercel

```powershell
npm install -g vercel
vercel login
vercel
vercel --prod
```

## GitHub push

```powershell
git init
git add .
git commit -m "Initial PixelGuard Agent"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/pixelguard-agent.git
git push -u origin main
```

## Production upgrades

- Add Vercel KV/Postgres for shared scan history.
- Add controlled server-side URL resolution with strict timeout and blocklist.
- Add URLhaus / Google Safe Browsing / VirusTotal integrations.
- Add customer-specific allowlist and vendor registry.
- Add CM360 API integration to inspect dynamic tags tied to Floodlight activities.
