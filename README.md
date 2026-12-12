# VidPro 1.1 — Embeddable Player Platform

VidPro is a reusable video player with a developer API and JavaScript SDK. It is **not a streaming-content aggregator**. Supply your own videos, licensed streams or other authorized media. TMDB provides metadata only. The included original 75-second playback test signal has no third-party content and works without TMDB.

## Start on Windows / local development

Install Node.js 20.9 or newer (Node.js 22 is recommended). Extract the ZIP, open the `VidPro` folder, type `powershell` in File Explorer's address bar and press Enter.

**Quick demo — no package installation:**

```sh
npm run start:classic
```

Open `http://localhost:3000`, click **Test The Player**, then **Movie Demo** or **Series Demo**. The classic mode serves the same updated player runtime and API with HTML templates.

**Next.js mode:**

```sh
npm install
npm run dev
```

For production:

```sh
npm install
npm run build
npm run start:next
```

`npm start` selects the Next.js production build if `.next/BUILD_ID` exists, otherwise the classic runtime. Next.js 16 Pages Router uses React components in `components/` and page routes in `pages/`; the shared vanilla-JS playback engine and Node API remain to preserve existing behavior. This is an incremental migration, not a fully React-state-based rewrite. See `TESTING.md` for verification limits. The Next.js build must be run in an environment that can install dependencies. The custom Node server is intended for a VPS or Render/Railway with persistent storage, not a serverless/static export deployment.

## Embed URLs and SDK

```html
<iframe src="http://localhost:3000/embed/movie/vidpro-demo"
  width="100%" style="aspect-ratio:16/9;border:0"
  allow="autoplay; fullscreen; picture-in-picture" allowfullscreen
  title="VidPro player"></iframe>
```

Use your deployed HTTPS domain instead of localhost on another website.

- Movie: `/embed/movie/{tmdbId}`
- TV: `/embed/tv/{tmdbId}/{season}/{episode}`
- Anime: `/embed/anime/{id}/{episode}`
- Local movie demo: `/embed/movie/vidpro-demo`
- Local two-episode TV demo: `/embed/tv/vidpro-demo-series/1/1`

Parameters: `autoplay`, `muted`, `start`, `server`, `subtitles` (label/language or `off`), `color` (hex), `branding`, `loading` (1–3), `back`, `autonext`. Browser autoplay policies may require muted playback or a user gesture. Resume storage is best-effort and may be partitioned or blocked in third-party frames, notably on Safari. For explicit resume, set `start` or call the SDK seek method.

```html
<div id="player" style="aspect-ratio:16/9"></div>
<script src="https://YOURDOMAIN/sdk.js"></script>
<script>
  const player = VidPro.embed('#player', {type:'movie', id:'vidpro-demo'});
  player.on('ready', data => console.log(data));
  player.on('time', ({t,d}) => console.log(t,d));
  // Also: play(), pause(), seek(seconds), mute(), volume(0..1),
  // speed(rate), next(), episode(season,episode), server(number), destroy().
</script>
```

Events: `ready`, `play`, `pause`, `ended`, `time`, `next`, `episode`, `nosource`, `back`. For raw `postMessage`, validate the iframe's origin and window; send commands to the exact player origin. The SDK handles this for you. A Back event in an iframe is for the host website to handle, not a request to navigate the host automatically.

## Configure authorized sources

The original database was empty. This package includes six demo records (two renditions/sources for each of the movie and two sample episodes). These are local MP4 files, not actual remote servers. Remove demo records before a public launch if desired.

There is no public admin write API. Stop the server, copy `examples/sources.json`, edit the IDs, URL(s), quality variants and subtitles to use sources you control, set `enabled: true`, then run:

```sh
node tools/import-sources.js my-sources.json
```

The importer backs up `data/db.json` and rejects duplicate media/label combinations. You can also edit the database offline. For a template spanning a season, omit the episode field and use `{id}`, `{season}`, `{episode}` placeholders in the URL. Omit unused subtitle/variant arrays. Intro/outro timestamps are seconds and must match your actual video edit. Use HTTP(S) links authorized for external embedding. MP4 hosts should support byte-range requests; HLS manifests and segments must be CORS-accessible to the browser when using hls.js. Enable `cors: true` only if the source actually supports anonymous cross-origin access. Remote subtitle SRT conversion uses browser CORS; VTT tracks may also require compatible CORS headers. No proxy or access-control bypass is supplied. A provider iframe is controlled by that provider and does not expose its internals to VidPro.

## Player capabilities

Native MP4 and HLS playback (hls.js loaded on demand, or native browser support); MP4 rendition switching with position transfer; HLS auto/manual quality when a multivariant manifest is available; fallback across configured sources; spinner and HLS network recovery; HLS/native audio menu when tracks exist; subtitles with English/Filipino demo tracks, local SRT/VTT import, delay, size, text color and background opacity; skip intro/outro; timeline segment markers; next episode countdown; episode history/resume; settings persistence; aspect ratio, brightness, mirror, speed, loop, autoplay, Web Audio boost for same-origin/CORS-compatible sources, PiP, fullscreen, keyboard help, mobile seek/brightness/volume gestures. All browser features remain subject to browser support. Native Safari HLS may not expose manual rendition control; iOS may prevent programmatic volume and restrict fullscreen/PiP. Volume boost requires a user gesture and appropriate CORS. This release has no true MP4 adaptive-bitrate engine, thumbnail generation, pinch-to-zoom, long-press 2x, cross-device accounts, DRM, external provider integration or centralized watch-history dashboard. Local settings cannot guarantee synchronization across different host sites or devices.

## Developer API (read-only JSON / CORS)

- `GET /api/v1/status`
- `GET /api/v1/search?q=…&type=movie|tv`
- `GET /api/v1/movie/{id}` and `GET /api/v1/tv/{id}`
- `GET /api/v1/tv/{id}/season/{n}`
- `GET /api/v1/availability/{type}/{id}?season=&episode=`
- `GET /api/v1/embed/{type}/{id}[/{season}/{episode}]?color=…`

TMDB-backed endpoints require a valid server-side API credential. TMDB is not a video source. This product uses the TMDB API but is not endorsed or certified by TMDB.

## Deployment and security

Copy `.env.example` to `.env` (optional), or set hosting environment variables. Keep keys server-side; do not commit `.env`. `PORT` defaults to 3000, `PUBLIC_URL` sets the public base URL, `TRUST_PROXY=1` is for a correctly configured trusted reverse proxy, and `VIDPRO_DATA_DIR` points to writable persistent storage containing `db.json`. The included database starts with no secret credentials. On Render use build command `npm install && npm run build`, start command `npm run start:next`; install a compatible Node runtime. The classic mode can also be deployed with `npm run start:classic`.

`data/db.json` has a `domains` setting; default `off` permits embedding. Set `mode: "allow"` and `list: ["example.com"]` for a CSP `frame-ancestors` allowlist (HTTPS origins and subdomains). `block` is only a best-effort referrer check. These are embed restrictions, not authorization for the underlying media. Browser-visible stream URLs are not secrets; use your provider's authenticated or signed playback URLs where appropriate. The server has basic request rate limits, no production user/account authorization or DRM. Run an application security review before exposing private media or high-traffic deployments.

## Tests

Run `npm test` for dependency-free server smoke tests. Next.js requires `npm install` and `npm run build`. For browser behavior, open the local movie demo, try seeking, selecting 360p, switching Demo HD/SD, selecting Filipino, changing settings, refreshing and restarting; use the series demo for episode navigation. See `TESTING.md`.
