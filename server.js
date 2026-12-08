// StreameX Player - zero dependency. Run: node server.js
const http=require('http'),https=require('https'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||3000,PASS=process.env.ADMIN_PASSWORD||'admin123';
const DBF=path.join(__dirname,'data','db.json'),PUB=path.join(__dirname,'public');
fs.mkdirSync(path.join(__dirname,'data'),{recursive:true});
let db={sources:[],domains:{mode:'off',list:[]},settings:{branding:'StreameX',bridgeBase:'https://cncverse.dpdns.org/u/p_posloru01uac1a/'},events:[]};
try{const o=JSON.parse(fs.readFileSync(DBF,'utf8'));db={...db,...o,settings:{...db.settings,...(o.settings||{})}}}catch{}
let tm;const flush=()=>{try{fs.writeFileSync(DBF+'.tmp',JSON.stringify(db));fs.renameSync(DBF+'.tmp',DBF)}catch(e){console.error('save failed',e.message)}};
const save=()=>{clearTimeout(tm);tm=setTimeout(flush,300)};
['SIGINT','SIGTERM'].forEach(s=>process.on(s,()=>{flush();process.exit(0)}));
const tokens=new Map(),fails={},TTL=12*36e5;
const J=(res,c,o)=>{res.writeHead(c,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(o))};
const body=req=>new Promise(r=>{let b='',dead=false;req.on('data',c=>{b+=c;if(b.length>2e6&&!dead){dead=true;req.destroy();r({})}});req.on('end',()=>{if(dead)return;try{r(JSON.parse(b||'{}'))}catch{r({})}});req.on('error',()=>r({}))});
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'').toLowerCase()}catch{return ''}};
const normDom=x=>{x=String(x||'').trim().toLowerCase();if(!x)return '';return host(x.includes('://')?x:'http://'+x)};
const allowed=ref=>{const d=db.domains;if(d.mode==='off'||!d.list.length)return true;const h=host(ref);const m=!!h&&d.list.some(x=>h===x||h.endsWith('.'+x));return d.mode==='allow'?m:!m};
const log=(ev,ref,media)=>{db.events.push({t:Date.now(),ev,domain:host(ref)||'direct',media});if(db.events.length>5000)db.events.splice(0,1000);save()};
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon'};
const file=(res,f,h={})=>{fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);return res.end('Not found')}res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'text/plain','X-Content-Type-Options':'nosniff',...h});res.end(d)})};
const bridgeBase=()=>{let b=String(process.env.CNCVERSE_BRIDGE_URL||db.settings.bridgeBase||'https://cncverse.dpdns.org/u/p_posloru01uac1a/').trim();if(!b.endsWith('/'))b+='/';return b};
const bridgeGet=rel=>new Promise((resolve,reject)=>{let u;try{u=new URL(rel,bridgeBase());if(u.protocol!=='https:')throw Error('Bridge URL must use HTTPS')}catch(e){return reject(e)};const req=https.get(u,{headers:{Accept:'application/json','User-Agent':'StreameX/1.0'}},r=>{let d='';r.setEncoding('utf8');r.on('data',c=>{d+=c;if(d.length>8e6)req.destroy(Error('Bridge response too large'))});r.on('end',()=>{if(r.statusCode<200||r.statusCode>=300)return reject(Error('Bridge HTTP '+r.statusCode));try{resolve(JSON.parse(d))}catch{reject(Error('Invalid Bridge JSON'))}})});req.setTimeout(12000,()=>req.destroy(Error('Bridge timeout')));req.on('error',reject)});
const bridgePath=(resource,type,id,extra={})=>{const q=new URLSearchParams();Object.entries(extra).forEach(([k,v])=>{if(v!==''&&v!==undefined&&v!==null)q.set(k,String(v))});return `${resource}/${encodeURIComponent(type)}/${encodeURIComponent(id)}${q.toString()?'/'+q.toString():''}.json`};
const safeUrl=u=>/^https?:\/\//i.test(u);
const clean=s=>({uid:s.uid||crypto.randomBytes(4).toString('hex'),type:['movie','tv','anime'].includes(s.type)?s.type:'movie',id:String(s.id||'').trim(),season:String(s.season||'').trim(),episode:String(s.episode||'').trim(),label:String(s.label||'Server').slice(0,40),kind:['hls','mp4','iframe'].includes(s.kind)?s.kind:'hls',url:String(s.url||'').trim(),subtitle:String(s.subtitle||'').trim(),priority:+s.priority||0,enabled:s.enabled!==false});
const find=(t,id,s,e)=>db.sources.filter(x=>x.enabled&&x.type===t&&x.id===String(id)&&(!x.season||x.season===String(s))&&(!x.episode||x.episode===String(e))).sort((a,b)=>a.priority-b.priority);
const okPass=p=>{const a=crypto.createHash('sha256').update(String(p||'')).digest(),b=crypto.createHash('sha256').update(PASS).digest();return crypto.timingSafeEqual(a,b)};
function stats(){const now=Date.now(),D=864e5,L=db.events.filter(e=>e.ev==='load'),cnt=(arr,k)=>Object.entries(arr.reduce((m,e)=>(m[e[k]]=(m[e[k]]||0)+1,m),{})).sort((a,b)=>b[1]-a[1]).slice(0,10);
 const days=[...Array(7)].map((_,i)=>{const d=new Date(now-(6-i)*D).toISOString().slice(0,10);return[d,L.filter(e=>new Date(e.t).toISOString().slice(0,10)===d).length]});
 return{total:L.length,today:L.filter(e=>now-e.t<D).length,plays:db.events.filter(e=>e.ev==='play').length,errors:db.events.filter(e=>e.ev==='error').length,sources:db.sources.length,domains:cnt(L,'domain'),media:cnt(L,'media'),days,recent:db.events.slice(-30).reverse()}}
const titles=t=>new Set(db.sources.filter(x=>x.type===t&&x.enabled).map(x=>x.id)).size;
http.createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://x'),p=u.pathname,m=req.method,q=u.searchParams;let r;
 if(m==='GET'&&(r=p.match(/^\/embed\/(movie|tv|anime)\/([^\/]+)(?:\/(\d+))?(?:\/(\d+))?\/?$/))){
  const ref=req.headers.referer||'',own=host(ref)===(req.headers.host||'').split(':')[0].toLowerCase();
  if(!own&&!allowed(ref)){res.writeHead(403,{'Content-Type':'text/html'});return res.end('<body style="background:#000;color:#fff;font:16px sans-serif;display:grid;place-items:center;height:100vh">This domain is not allowed to use this player.</body>')}
  const h={};if(db.domains.mode==='allow'&&db.domains.list.length)h['Content-Security-Policy']="frame-ancestors 'self' "+db.domains.list.map(d=>`https://${d}:* https://*.${d}:* http://${d}:* http://*.${d}:*`).join(' ');
  return file(res,path.join(PUB,'player.html'),h)}
 if(p==='/api/bridge/manifest'&&m==='GET'){try{return J(res,200,await bridgeGet('manifest.json'))}catch(e){try{const x=JSON.parse(fs.readFileSync(path.join(__dirname,'cncverse-manifest.json'),'utf8'));x._cached=true;return J(res,200,x)}catch{return J(res,502,{error:'bridge_unavailable',message:e.message})}}}
 if(p==='/api/bridge/catalog'&&m==='GET'){try{const type=q.get('type'),id=q.get('id');if(!type||!id)return J(res,400,{error:'type and catalog id required'});return J(res,200,await bridgeGet(bridgePath('catalog',type,id,{genre:q.get('genre')||'',search:q.get('search')||'',skip:q.get('skip')||''})))}catch(e){return J(res,502,{error:'catalog_unavailable',message:e.message})}}
 if(p==='/api/bridge/meta'&&m==='GET'){try{const type=q.get('type'),id=q.get('id');if(!type||!id)return J(res,400,{error:'type and item id required'});return J(res,200,await bridgeGet(bridgePath('meta',type,id)))}catch(e){return J(res,502,{error:'metadata_unavailable',message:e.message})}}
 if(p==='/api/public/stats'&&m==='GET')return J(res,200,{movies:titles('movie'),shows:titles('tv'),anime:titles('anime'),branding:db.settings.branding});
 if(p==='/api/sources'&&m==='GET'){const ref=q.get('ref')||'',own=host(ref)===(req.headers.host||'').split(':')[0].toLowerCase();if(!own&&!allowed(ref))return J(res,403,{error:'domain_not_allowed'});
  const t=q.get('type'),id=q.get('id'),s=q.get('season')||'',e=q.get('episode')||'';log('load',ref,`${t}/${id}${s?'/'+s:''}${e?'/'+e:''}`);
  return J(res,200,{branding:db.settings.branding,sources:find(t,id,s,e).map(x=>({label:x.label,kind:x.kind,url:x.url,subtitle:x.subtitle}))})}
 if(p==='/api/event'&&m==='POST'){const b=await body(req);if(['play','error'].includes(b.ev))log(b.ev,String(b.ref||''),String(b.media||'').slice(0,80));return J(res,200,{ok:1})}
 if(p==='/api/admin/login'&&m==='POST'){const ip=req.socket.remoteAddress;if((fails[ip]||0)>=8)return J(res,429,{error:'Too many attempts'});const b=await body(req);
  if(okPass(b.password)){const t=crypto.randomBytes(24).toString('hex');tokens.set(t,Date.now()+TTL);fails[ip]=0;return J(res,200,{token:t})}
  fails[ip]=(fails[ip]||0)+1;setTimeout(()=>{fails[ip]=Math.max(0,(fails[ip]||1)-1)},6e5);return J(res,401,{error:'Wrong password'})}
 if(p.startsWith('/api/admin/')){const tk=req.headers['x-token'],ex=tokens.get(tk);if(!ex||ex<Date.now()){tokens.delete(tk);return J(res,401,{error:'unauthorized'})}
  const b=m==='GET'||m==='DELETE'?{}:await body(req);
  if(p==='/api/admin/data')return J(res,200,{sources:db.sources,domains:db.domains,settings:db.settings,bridgeBase:bridgeBase(),providers:(JSON.parse(fs.readFileSync(path.join(__dirname,'cncverse-manifest.json'),'utf8')).catalogs||[])});
  if(p==='/api/admin/stats')return J(res,200,stats());
  if(p==='/api/admin/sources'&&m==='POST'){const s=clean(b);if(!s.id||!safeUrl(s.url))return J(res,400,{error:'ID and a valid http(s) URL are required'});db.sources.push(s);save();return J(res,200,s)}
  if(p==='/api/admin/import'&&m==='POST'){const a=(Array.isArray(b.sources)?b.sources:[]).map(clean).filter(s=>s.id&&safeUrl(s.url));db.sources.push(...a);save();return J(res,200,{added:a.length})}
  if((r=p.match(/^\/api\/admin\/sources\/(\w+)$/))){const i=db.sources.findIndex(x=>x.uid===r[1]);if(i<0)return J(res,404,{error:'not found'});
   if(m==='DELETE')db.sources.splice(i,1);else db.sources[i]=clean({...db.sources[i],...b,uid:db.sources[i].uid});save();return J(res,200,{ok:1})}
  if(p==='/api/admin/domains'&&m==='PUT'){db.domains={mode:['off','allow','block'].includes(b.mode)?b.mode:'off',list:(Array.isArray(b.list)?b.list:[]).map(normDom).filter((x,i,a)=>x&&a.indexOf(x)===i)};save();return J(res,200,db.domains)}
  if(p==='/api/admin/settings'&&m==='PUT'){db.settings.branding=String(b.branding||'StreameX').slice(0,40);if(b.bridgeBase){try{const z=new URL(String(b.bridgeBase));if(z.protocol!=='https:')throw Error();db.settings.bridgeBase=z.href.endsWith('/')?z.href:z.href+'/'}catch{return J(res,400,{error:'Bridge URL must be valid HTTPS'})}}save();return J(res,200,db.settings)}
  if(p==='/api/admin/clear-events'&&m==='POST'){db.events=[];save();return J(res,200,{ok:1})}
  return J(res,404,{error:'not found'})}
 if(p==='/browse')return file(res,path.join(PUB,'browse.html'));
 if(p==='/demo') {res.writeHead(302,{Location:'/'});return res.end()}
 if(['/','/docs'].includes(p))return file(res,path.join(PUB,'index.html'));
 if(p==='/admin')return file(res,path.join(PUB,'admin.html'));
 let dp;try{dp=decodeURIComponent(p)}catch{res.writeHead(400);return res.end('Bad request')}
 const f=path.join(PUB,path.normalize(dp));
 if(f.startsWith(PUB+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile())return file(res,f);
 res.writeHead(404);res.end('Not found')}catch(e){console.error(e);if(!res.headersSent)J(res,500,{error:'server_error'});else res.end()}}).listen(PORT,()=>console.log(`StreameX: http://localhost:${PORT}  |  Admin: /admin${PASS==='admin123'?'  (default password admin123 - CHANGE IT with ADMIN_PASSWORD)':''}`));
