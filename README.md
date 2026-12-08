# PlayerHub
Embeddable video player + admin panel. No dependencies, only Node.js 16+.

    node server.js              # http://localhost:3000
    ADMIN_PASSWORD=secret PORT=8080 node server.js

- Site: `/` `/demo` `/docs`   |  Admin: `/admin` (default password: BG280201@11, change it!)
- Embed: `<iframe src="https://YOURDOMAIN/embed/movie/ID" allowfullscreen></iframe>`
- Add sources in Admin > Sources (HLS .m3u8, MP4, or an iframe page). Optional title and poster URL show up on the home page.
- Use only content you own or are licensed to stream (your own videos, public domain, Creative Commons, open movies).
- Deploy on any VPS/Render/Railway/Fly. Keep `data/` on persistent storage. Put HTTPS in front (Caddy/Nginx/Cloudflare).
- Player parameters: `branding`, `loading` (1-3), `server`, `back`, `subtitles`, `color`, `autoplay`.
