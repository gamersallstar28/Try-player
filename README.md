# VidPro

Embeddable video player + developer API. No dependencies, Node.js 18+.

    TMDB_API_KEY=xxxx node server.js      # http://localhost:3000

| Env var | Purpose |
|---|---|
| `PORT` | Default 3000 |
| `PUBLIC_URL` | Public base URL used in API responses, e.g. `https://vidpro.com` |
| `TRUST_PROXY` | Set when behind Nginx/Caddy/Cloudflare so IPs and https are read from `X-Forwarded-*` |

## Content policy
VidPro plays **only sources you add yourself**: your own videos, licensed content, public domain, Creative Commons. It does not scrape or resell third-party streams, and there is no built-in fallback to any outside streaming site. A title with no source shows its TMDB poster and a "no authorized source" screen.

## Universal embed URL
    /embed/movie/{tmdbId}
    /embed/tv/{tmdbId}/{season}/{episode}
    /embed/anime/{id}/{episode}
    <iframe src="https://YOURDOMAIN/embed/movie/550" allowfullscreen allow="autoplay; fullscreen; picture-in-picture"></iframe>

Parameters: `autoplay`, `muted`, `start`, `server`, `subtitles` (label/lang or `off`), `color`, `branding`, `loading` (1-3), `back`, `autonext`.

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

JS SDK: `<script src="https://YOURDOMAIN/sdk.js"></script>` then `VidPro.embed('#el', {type:'tv', id:1399, season:1, episode:1})`, with `.on('time'|'play'|'pause'|'ended'|'episode'|'nosource'|'ready', fn)`, `.play() .pause() .seek(s) .mute() .volume(v) .speed(x) .next() .episode(s,e) .server(n)`, and `VidPro.api().search(...)`.

## Deploy
Any VPS/Render/Railway/Fly with persistent storage for `data/`. Put HTTPS in front (Caddy/Nginx/Cloudflare).


## VidPro TMDB discovery cards

The homepage now loads weekly trending movie and TV cards through the server endpoint `/api/discover`. TMDB credentials are read only by the Node.js server; they are never embedded in browser JavaScript.


TMDB image URLs use the `https://image.tmdb.org/t/p/` image host and sized poster paths. This product uses the TMDB API but is not endorsed or certified by TMDB.


## Frontend reference implementation

The landing page uses an original dark-blue cinematic layout inspired by common embeddable-player platform landing pages: a large API/player headline, a floating collage of TMDB posters, animated horizontal poster shelves, and clear Demo / Documentation navigation. It does not copy another site's source code or branding.



## Render deployment note

Set `TMDB_API_KEY` in Render → your Web Service → Environment, then trigger a Manual Deploy. The key must be the TMDB v3 API key and must never be committed to GitHub. The home-page hero fetches `/api/discover` for both movies and TV; if the endpoint fails, the hero now displays a visible diagnostic instead of remaining blank. The service-worker cache version was bumped so updated frontend assets are refreshed after deployment.


## Poster animation tuning
The hero TMDB poster lanes use continuous linear GPU-friendly translate3d motion: lane 1 takes 72 seconds per loop, lane 2 takes 88 seconds, and lane 3 takes 78 seconds. Decorative shine sweeps are slowed to 13–14 seconds. Reduced-motion preferences remain respected.


## External playback providers (VidPro)

VidPro now builds external provider embeds automatically:
- Movies: VidStuck first, VidLink as fallback.
- TV episodes: VidStuck first, VidLink as fallback.
- Anime: VidLink (MAL ID, episode, and optional `subOrDub=sub|dub`).

The provider pages are loaded inside the existing VidPro iframe player. For movie/TV, the player waits up to 30 seconds for a documented playback/progress message; if none arrives, it attempts the next provider. This is a best-effort fallback only: neither provider documentation guarantees a playback-error event, so a provider that loads but silently fails may not be detectable immediately. The timeout may also switch during unusually slow startup.

Anime example:
`/embed/anime/5/1/sub`

TV example:
`/embed/tv/1399/1/1`

Movie example:
`/embed/movie/299534`

No admin dashboard or admin-management endpoints were added.


### Demo sample video
The landing page's **Try VidPro Player** demo uses the public Sintel MP4 sample directly (`https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4`). This demo preview does not call VidStuck or VidLink. Normal movie/TV/anime playback routes continue to use the configured provider behavior.
