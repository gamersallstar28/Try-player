// Caches the site shell so it opens fast and works offline. Never touches /api, /embed, or video.
const V='vidpro-ios-poster-scroll-fix-v3',SHELL=['/','/library','/style.css','/icon.svg'],SKIP=/^\/(api|embed)|\.(mp4|webm|m3u8|ts|vtt)$/i;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('range')||SKIP.test(u.pathname))return;
 e.respondWith((async()=>{const c=await caches.open(V),hit=await c.match(r);
  const net=fetch(r).then(res=>{if(res.ok&&res.status===200)c.put(r,res.clone()).catch(()=>{});return res}).catch(()=>null);
  if(hit){net.catch(()=>{});return hit}           // instant from cache, refresh in background
  const res=await net;if(res)return res;
  if(r.mode==='navigate'){const home=await c.match('/');if(home)return home}
  return new Response('Offline',{status:503,statusText:'Offline',headers:{'Content-Type':'text/plain'}})})())});
