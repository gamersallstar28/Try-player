# StreameX Player

Node.js + built-in HTTP server. Run with `node server.js`. Default admin password is `admin123`; set `ADMIN_PASSWORD` in the environment before deployment.

## CNCVerse catalog integration
- Admin → Bridge shows the integration status.
- Browse Catalogs lists all 15 catalog definitions from `cncverse-manifest.json`.
- Backend supports the Stremio-compatible `catalog` and `meta` endpoints.
- Catalog metadata does not grant streaming rights. Add only video URLs you own or are licensed to distribute under Admin → Sources. HLS and MP4 are supported. No third-party DRM or access-control bypass is included.
- Set `CNCVERSE_BRIDGE_URL` or update the Bridge base URL in Admin → Settings. It must be HTTPS and end with `/`.

## Data
`data/db.json` stores admin-added sources and settings. Keep this folder during updates. The previous demo seed file and sample test movie entries have been removed.
