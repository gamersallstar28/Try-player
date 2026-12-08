# PlayerHub
Embeddable video player + admin panel. No dependencies, only Node.js 16+.

    node server.js              # http://localhost:3000
    ADMIN_PASSWORD=secret PORT=8080 node server.js

- Site: `/` `/demo` `/docs`   |  Admin: `/admin` (default password: `BG280201@11`; set `ADMIN_PASSWORD` in production)
- Embed: `<iframe src="https://YOURDOMAIN/embed/movie/ID" allowfullscreen></iframe>`
- Add sources in Admin > Sources (HLS .m3u8, MP4, or an iframe page). Optional title and poster URL show up on the home page.
- Use only content you own or are licensed to stream (your own videos, public domain, Creative Commons, open movies).
- Deploy on any VPS/Render/Railway/Fly. Keep `data/` on persistent storage. Put HTTPS in front (Caddy/Nginx/Cloudflare).
- Player parameters: `branding`, `loading` (1-3), `server`, `back`, `subtitles`, `color`, `autoplay`.


## VidLink integration

The player now automatically loads VidLink in its iframe when no custom source has been configured for a title:
- Movie: `https://vidlink.pro/movie/{tmdbId}`
- TV: `https://vidlink.pro/tv/{tmdbId}/{season}/{episode}`
- Anime: `https://vidlink.pro/anime/{MALid}/{number}/{subOrDub}`
- Anime fallback: append `?fallback=true`

Use the player's own embed URLs:
- `/embed/movie/{tmdbId}`
- `/embed/tv/{tmdbId}/{season}/{episode}`
- `/embed/anime/{MALid}/{number}?subOrDub=sub&fallback=true`

For anime, `subOrDub` accepts `sub` or `dub`; it defaults to `sub`. The `fallback` query parameter is optional and is only appended when set to `true`. Existing custom sources configured in the admin panel retain priority; VidLink is used when no custom source is available.


## Admin login troubleshooting
Deploy `server.js` and `admin.html` from the same updated project version. The login API returns a session token as `token` (also `accessToken` and `sessionToken` for compatibility). The admin page now reports whether the host returns a non-JSON response or a JSON response without a token. Default password: `BG280201@11`, unless `ADMIN_PASSWORD` is set in the hosting environment.
