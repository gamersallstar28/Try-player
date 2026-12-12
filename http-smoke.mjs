// Run against an already started Next.js instance: npm run test:http
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://localhost:3000';
async function get(p,status=200,opts={}){const r=await fetch(base+p,opts);assert.equal(r.status,status,p);return r}
const json=async p=>(await get(p)).json();
for(const p of ['/','/demo','/docs','/library'])assert.match(await(await get(p)).text(),/Test The Player/);
assert.match(await(await get('/')).text(),/Biggest and Fastest/);
for(const p of ['/embed/movie/vidpro-demo','/embed/tv/vidpro-demo-series/1/1','/embed/anime/123/1']){const r=await get(p);assert.equal(r.headers.get('x-frame-options'),null);assert.match(await r.text(),/Player settings/)}
await get('/embed/movie/123/1',404);assert.equal((await json('/api/v1/status')).version,'2.0');
assert.equal((await json('/api/sources?type=movie&id=vidpro-demo')).sources.length,2);
for(const f of ['test-540.mp4','test-360.mp4']){const r=await get('/demo-media/'+f,206,{headers:{Range:'bytes=0-1023'}});assert.match(r.headers.get('content-range'),/^bytes 0-1023\//);assert.equal((await r.arrayBuffer()).byteLength,1024)}
assert.match(await(await get('/demo-media/en.vtt')).text(),/^WEBVTT/);await get('/sdk.js');
for(const p of ['/admin','/api/admin/settings','/api/admin/login','/api/event','/data/sources.json','/.env.example','/package.json','/server.js','/lib/catalog.mjs'])await get(p,404);
console.log('HTTP smoke tests passed (not browser playback).');
