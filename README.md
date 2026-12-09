# PlayerHub

Embeddable video player + admin panel + developer API. No dependencies, Node.js 18+.

    TMDB_API_KEY=xxxx ADMIN_PASSWORD=secret node server.js      # http://localhost:3000

| Env var | Purpose |
|---|---|
| `ADMIN_PASSWORD` | Admin login. If unset, a random one is printed in the console on each start. |
| `TMDB_API_KEY` | TMDB v3 key or v4 Read Access Token. Can also be saved in Admin > Settings. |
| `PORT` | Default 3000 |
| `PUBLIC_URL` | Public base URL used in API responses, e.g. `https://playerhub.com` |
| `TRUST_PROXY` | Set when behind Nginx/Caddy/Cloudflare so IPs and https are read from `X-Forwarded-*` |

## Content policy
PlayerHub plays **only sources you add yourself**: your own videos, licensed content, public domain, Creative Commons. It does not scrape or resell third-party streams, and there is no built-in fallback to any outside streaming site. A title with no source shows its TMDB poster and a "no authorized source" screen.

## Universal embed URL
    /embed/movie/{tmdbId}
    /embed/tv/{tmdbId}/{season}/{episode}
    /embed/anime/{id}/{episode}
    <iframe src="https://YOURDOMAIN/embed/movie/550" allowfullscreen allow="autoplay; fullscreen; picture-in-picture"></iframe>

Parameters: `autoplay`, `muted`, `start`, `server`, `subtitles` (label/lang or `off`), `color`, `branding`, `loading` (1-3), `back`, `autonext`.

## Sources (Admin > Sources)
HLS (.m3u8), MP4 or iframe page, with priority (lower = first server). Extras:
- **TMDB lookup**: type the TMDB ID, "Fetch from TMDB" fills title + poster.
- **URL templates**: `https://cdn.example.com/{id}/s{season}e{episode}/master.m3u8` on one TV source covers every episode.
- **Multiple subtitles**: one per line, `English|https://…/en.vtt`.
- **MP4 quality variants** (bulk import JSON): `"variants":[{"label":"1080p","url":"…"},{"label":"720p","url":"…"}]`.
- Intro start/end for "Skip intro". Domain allow/block list per embedding site.

## Player features
Autoplay, fullscreen, PiP, speed, HLS auto/manual quality, subtitle track menu, resume, skip intro, +/-10s, keyboard shortcuts, lock-screen controls. TV: TMDB season/episode drawer (episodes without a source are greyed out), next-episode button with countdown that follows TMDB season order and only offers episodes you have a source for.

## Developer API (read-only, CORS enabled)
    GET /api/v1/status
    GET /api/v1/search?q=…&type=movie|tv
    GET /api/v1/movie/{id}                 GET /api/v1/tv/{id}
    GET /api/v1/tv/{id}/season/{n}
    GET /api/v1/availability/{type}/{id}?season=&episode=
    GET /api/v1/embed/{type}/{id}[/{s}/{e}]?color=…   -> { url, iframe }

JS SDK: `<script src="https://YOURDOMAIN/sdk.js"></script>` then `PlayerHub.embed('#el', {type:'tv', id:1399, season:1, episode:1})`, with `.on('time'|'play'|'pause'|'ended'|'episode'|'nosource'|'ready', fn)`, `.play() .pause() .seek(s) .mute() .volume(v) .speed(x) .next() .episode(s,e) .server(n)`, and `PlayerHub.api().search(...)`.

## Deploy
Any VPS/Render/Railway/Fly with persistent storage for `data/`. Put HTTPS in front (Caddy/Nginx/Cloudflare).


## PlayerHub TMDB discovery cards

The homepage now loads weekly trending movie and TV cards through the server endpoint `/api/discover`. TMDB credentials are read only by the Node.js server; they are never embedded in browser JavaScript.

Configure `TMDB_API_KEY` as a server environment variable, or save your key in Admin → Settings → TMDB API key. The Admin settings screen already supports either a TMDB v3 API key or a v4 Read Access Token. The homepage displays poster cards from TMDB and checks whether a matching streaming source has been added before opening the player.

TMDB image URLs use the `https://image.tmdb.org/t/p/` image host and sized poster paths. This product uses the TMDB API but is not endorsed or certified by TMDB.


## Frontend reference implementation

The landing page uses an original dark-blue cinematic layout inspired by common embeddable-player platform landing pages: a large API/player headline, a floating collage of TMDB posters, animated horizontal poster shelves, and clear Demo / Documentation / Admin navigation. It does not copy another site's source code or branding.

TMDB supplies metadata and poster artwork only. It does **not** supply playable video streams. Configure your own authorized HLS, MP4, or iframe sources in Admin → Sources before an embed can play.


## Render deployment note

Set `TMDB_API_KEY` in Render → your Web Service → Environment, then trigger a Manual Deploy. The key must be the TMDB v3 API key and must never be committed to GitHub. The home-page hero fetches `/api/discover` for both movies and TV; if the endpoint fails, the hero now displays a visible diagnostic instead of remaining blank. The service-worker cache version was bumped so updated frontend assets are refreshed after deployment.


## Poster animation tuning
The hero TMDB poster lanes use continuous linear GPU-friendly translate3d motion: lane 1 takes 72 seconds per loop, lane 2 takes 88 seconds, and lane 3 takes 78 seconds. Decorative shine sweeps are slowed to 13–14 seconds. Reduced-motion preferences remain respected.
