# VidPro Player Platform v2.0

Native Next.js 16 **App Router** platform for embedding a video player in other websites. No custom Node HTTP server, classic HTML application or separate frontend/backend process. React renders the pages; scoped browser media controllers handle HTMLMediaElement, HLS, captions, Web Audio and iframe messaging. These client modules are bundled by Next.js, not separate script downloads. The public JavaScript SDK is intentionally a standalone static asset for use by external sites.

## Start

Use Node.js 22 LTS or newer. In the extracted `VidPro` directory:

```sh
npm install
npm run dev
```

Visit http://localhost:3000 and choose **Test The Player**, then Movie Demo or Series Demo. Local MP4 demos and English/Filipino captions work without external credentials once the application runs. To deploy a production build:

```sh
npm run build
npm start
```

Render or other Node hosting: build command `npm install && npm run build`, start command `npm start`. Set Node 22 or newer. Set `PUBLIC_URL` to the deployed HTTPS origin when behind a proxy. This is not a static-export site; it uses server route handlers. No separate API service is required.

## Structure

- `app/(site)`: homepage, demo, documentation and library. The original homepage headline, description and promotional estimates are restored, with an explicit note that the estimates are not verified.
- `app/(embed)/embed/[...parts]`: native dynamic embed page for movies, series and anime.
- `app/api/[...parts]/route.js`: read-only Next.js API route handler. `lib/catalog.mjs` implements catalog and TMDB lookups.
- `components/`: React UI; `lib/player-client.js` and `lib/platform-client.js`: mounted client controllers with cleanup, browser media APIs and lazy-bundled hls.js.
- `styles/`: separate site and player styles; `public/`: demo MP4/VTT, icon, SDK, manifest and a legacy cache cleanup worker.
- `data/sources.json`: bundled demo catalog. `examples/sources.json`: disabled sample configuration for content you have permission to distribute.

## Embed URLs

```text
/embed/movie/vidpro-demo
/embed/tv/vidpro-demo-series/1/1
/embed/movie/{tmdbId}
/embed/tv/{tmdbId}/{season}/{episode}
/embed/anime/{id}/{episode}
```

```html
<iframe src="https://YOURDOMAIN/embed/movie/vidpro-demo"
  width="100%" style="aspect-ratio:16/9;border:0"
  allow="autoplay; fullscreen; picture-in-picture" allowfullscreen
  title="VidPro Player"></iframe>
```

The demo configuration page generates the URL and iframe HTML. Optional parameters: `branding`, `loading`, `server`, `back`, `subtitles`, `color`, `autoplay`, `autonext`, `start`, `muted`. Full examples and SDK instructions are on `/docs`. Parent-window messaging uses the known referrer origin; host pages that suppress referrers may not receive SDK events or remote control. Use a normal origin-bearing referrer policy with trusted hosts.

## API

Public, read-only endpoints: `/api/v1/status`, `/api/v1/search?q=...`, `/api/v1/movie/{id}`, `/api/v1/tv/{id}`, `/api/v1/tv/{id}/season/{n}`, `/api/v1/availability/{type}/{id}`, `/api/v1/embed/{type}/{id}`, `/api/sources`, `/api/discover`, `/api/library`, `/api/public`. Developer API enables CORS. Playback source URLs are browser-visible and should not be treated as secrets. Server-side event tracking and all previous account/management functions are gone. Player events for external SDK integration remain local browser messages.

## Source setup (no management interface)

Copy `.env.example` to `.env.local` if using TMDB or deployment configuration. A TMDB API key/read access token provides only metadata and posters, never playable videos. The project includes only local test videos; the original promotional catalog figures are not evidence of playable inventory. Register only licensed/owned video sources. Edit `data/sources.json` directly before rebuilding or set `VIDPRO_SOURCE_FILE` to an absolute path to a JSON array based on `examples/sources.json`; restart after changes. External config is merged with the bundled demo rows. `type`, `id`, `season`, `episode`, `label`, `kind` (`mp4`, `hls`, `iframe`), `url`, `variants`, `subtitles`, `priority`, `introStart/End`, `outroStart/End`, `cors`, and `enabled` are supported. Template placeholders `{id}`, `{season}`, `{episode}` are substituted. `cors:true` requires the media provider to allow CORS. Do not include API keys in public URLs.

Embed pages accept cross-site framing by default. Optionally set `VIDPRO_FRAME_ANCESTORS` to comma-separated HTTPS origins before building to restrict iframe embedding with CSP (e.g. `https://example.com,https://*.example.com`). This is deployment configuration only, not a user access/account system, and does not protect publicly visible source URLs. For private content, use the provider's authorized playback mechanism and separate appropriate authentication; no private access system is supplied. Deploy behind a rate-limiting reverse proxy for public high-traffic use. The catalog includes a basic process-local cap on TMDB upstream requests; it is not distributed rate limiting.

## Player functionality and limitations

The v1.1 media engine is migrated into the Next.js client bundle to minimize regressions: MP4/HLS, server/quality switching, HLS adaptive bitrate, captions, local SRT/VTT upload, delay/style, compatible audio tracks, speed, Web Audio boost, aspect ratio, brightness, mirror, loop, PiP, fullscreen, saved positions, restart, episode selector, next countdown, keyboard shortcuts and mobile gestures. Availability varies by browser/source. iOS may restrict volume/fullscreen/PiP; native Safari HLS may not expose manual quality or track controls. MP4 does not provide true adaptive bitrate; iframe sources are controlled by the external provider. Local browser storage may be partitioned across host sites or unavailable. No DRM, scraping, unverified external providers, cross-device accounts, pinch zoom, thumbnail previews or long-press speed gesture are included. No claim of browser-tested playback in this delivery.

## Tests

`npm test` invokes the same server-side catalog implementation using standard Node Request/Response (no dependency installation required on Node 22). `npm run test:http` requires a running Next.js app, and checks actual HTTP routes, static media ranges and private-file isolation. `TESTING.md` explains what was and was not verified.
