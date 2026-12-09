// PlayerHub - zero dependency. Run: node server.js
// Minimal .env loader (no dependency): KEY=value lines, real environment variables win.
try{for(const l of require('fs').readFileSync(require('path').join(__dirname,'.env'),'utf8').split(/\r?\n/)){const m=l.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);if(m&&!l.trim().startsWith('#')&&process.env[m[1]]===undefined)process.env[m[1]]=m[2].replace(/^(['"])(.*)\1$/,'$2')}}catch{}
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),zlib=require('zlib');
const PORT=+process.env.PORT||3000,GEN=!process.env.ADMIN_PASSWORD,PASS=process.env.ADMIN_PASSWORD||crypto.randomBytes(9).toString('base64url');
const DIR=path.join(__dirname,'data'),DBF=path.join(DIR,'db.json');
// Support both layouts: files in /public or directly in the project root.
const PUB=fs.existsSync(path.join(__dirname,'public'))?path.join(__dirname,'public'):__dirname;
fs.mkdirSync(DIR,{recursive:true});

let db={sources:[],domains:{mode:'off',list:[]},settings:{branding:'PlayerHub'},events:[]};
try{db=Object.assign(db,JSON.parse(fs.readFileSync(DBF,'utf8')))}catch{}
db.settings={branding:String(db.settings&&db.settings.branding||'PlayerHub'),tmdbKey:String(db.settings&&db.settings.tmdbKey||''),lang:String(db.settings&&db.settings.lang||'en-US')}; // drops old bridge settings
db.sources=(db.sources||[]).filter(s=>!/^bridge/.test(s.type||''));

let tm;const flush=()=>{clearTimeout(tm);try{fs.writeFileSync(DBF+'.tmp',JSON.stringify(db));fs.renameSync(DBF+'.tmp',DBF)}catch(e){console.error('save failed:',e.message)}};
const save=()=>{clearTimeout(tm);tm=setTimeout(flush,300)};
['SIGINT','SIGTERM'].forEach(s=>process.on(s,()=>{flush();process.exit(0)}));

const tokens=new Map(),fails={},TTL=12*36e5;
setInterval(()=>{const n=Date.now();for(const[k,v]of tokens)if(v<n)tokens.delete(k)},6e5).unref();
const J=(res,c,o)=>{res.writeHead(c,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(o))};
const body=req=>new Promise(resolve=>{
 let raw='',tooBig=false,done=false;
 const finish=value=>{if(done)return;done=true;resolve(value)};
 req.on('data',chunk=>{if(tooBig)return;raw+=chunk.toString('utf8');if(raw.length>2e6){tooBig=true;finish({})}});
 req.on('end',()=>{
  if(tooBig)return;
  if(!raw.trim())return finish({});
  try{return finish(JSON.parse(raw))}catch{}
  // Accept form-encoded requests too, for compatibility with hosting/proxies.
  try{return finish(Object.fromEntries(new URLSearchParams(raw).entries()))}catch{}
  finish({});
 });
 req.on('error',()=>finish({}));
 req.on('aborted',()=>finish({}));
});
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'').toLowerCase()}catch{return ''}};
const own=(ref,req)=>!!ref&&host(ref)===String(req.headers.host||'').split(':')[0].replace(/^www\./,'').toLowerCase();
const allowed=(ref,req)=>{const d=db.domains;if(own(ref,req)||d.mode==='off'||!d.list.length)return true;const h=host(ref);const m=!!h&&d.list.some(x=>h===x||h.endsWith('.'+x));return d.mode==='allow'?m:!m};
const log=(ev,ref,media)=>{db.events.push({t:Date.now(),ev,domain:host(ref)||'direct',media});if(db.events.length>5000)db.events.splice(0,1000);save()};
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.json':'application/json','.webmanifest':'application/manifest+json','.mp4':'video/mp4','.webm':'video/webm','.m3u8':'application/vnd.apple.mpegurl','.ts':'video/mp2t','.vtt':'text/vtt; charset=utf-8'};
const MEDIA=new Set(['.mp4','.webm','.m3u8','.ts']);
// Never expose server code, the database, dotfiles or project docs over HTTP.
const PUBLIC_JS=new Set(['sw.js','sdk.js']),BLOCKED_TOP=new Set(['data','node_modules','server.js','package.json','package-lock.json','readme.md','player.html','admin.html','index.html']);
const isPublic=rel=>{const parts=rel.split(path.sep);if(parts.some(x=>x.startsWith('.')))return false;if(BLOCKED_TOP.has(parts[0].toLowerCase()))return false;
 const ext=path.extname(rel).toLowerCase();if(ext==='.js')return PUBLIC_JS.has(rel);return !!mime[ext]&&ext!=='.json'}
const pipe=(rs,res)=>{rs.on('error',()=>res.destroy());res.on('close',()=>rs.destroy());rs.pipe(res)};
function stream(req,res,f){const st=fs.statSync(f),h={'Content-Type':mime[path.extname(f)]||'application/octet-stream','Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff','Cache-Control':'public, max-age=3600'},r=/bytes=(\d*)-(\d*)/.exec(req.headers.range||'');
 if(r){const a=r[1]===''?Math.max(0,st.size-+r[2]):+r[1],b=r[1]===''||r[2]===''?st.size-1:Math.min(+r[2],st.size-1);if(a>b||a>=st.size){res.writeHead(416,{'Content-Range':'bytes */'+st.size});return res.end()}
  res.writeHead(206,Object.assign(h,{'Content-Range':`bytes ${a}-${b}/${st.size}`,'Content-Length':b-a+1}));return pipe(fs.createReadStream(f,{start:a,end:b}),res)}
 res.writeHead(200,Object.assign(h,{'Content-Length':st.size}));pipe(fs.createReadStream(f),res)}
const fcache=new Map();
const file=(req,res,f,h={})=>{try{const st=fs.statSync(f);let c=fcache.get(f);
 if(!c||c.m!==st.mtimeMs){const buf=fs.readFileSync(f),type=mime[path.extname(f)]||'application/octet-stream';c={m:st.mtimeMs,buf,type,tag:'"'+crypto.createHash('md5').update(buf).digest('hex').slice(0,16)+'"',gz:null};if(buf.length<5e6)fcache.set(f,c)}
 const hd=Object.assign({'Content-Type':c.type,'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache',ETag:c.tag,Vary:'Accept-Encoding'},h);
 if(req.headers['if-none-match']===c.tag){res.writeHead(304,hd);return res.end()}
 if(/^text|svg|json|javascript/.test(c.type)&&/\bgzip\b/.test(req.headers['accept-encoding']||'')){c.gz=c.gz||zlib.gzipSync(c.buf);hd['Content-Encoding']='gzip';res.writeHead(200,hd);return res.end(c.gz)}
 res.writeHead(200,hd);res.end(c.buf)}catch{res.writeHead(404);res.end('Not found')}};
const ip=req=>process.env.TRUST_PROXY?String(req.headers['x-forwarded-for']||'').split(',')[0].trim()||req.socket.remoteAddress:req.socket.remoteAddress;
const rl={};setInterval(()=>{for(const k in rl)delete rl[k]},6e4).unref();const limited=req=>(rl[ip(req)]=(rl[ip(req)]||0)+1)>240;
const safeEq=(a,b)=>{const x=crypto.createHash('sha256').update(String(a)).digest(),y=crypto.createHash('sha256').update(String(b)).digest();return crypto.timingSafeEqual(x,y)};
const httpsUrl=u=>{try{const z=new URL(String(u||'').trim());return z.protocol==='https:'||z.protocol==='http:'?z.href:''}catch{return ''}};

/* ---------- URL templates, subtitles, quality variants ---------- */
// A source URL may contain {id} {season} {episode}, e.g. https://cdn.example.com/{id}/s{season}e{episode}/master.m3u8
const tplUrl=u=>{u=String(u||'').trim();if(!u)return '';if(/\{/.test(u)){const t=u.replace(/\{(id|season|episode)\}/g,'1');return httpsUrl(t)&&!/\{|\}/.test(t)?u:''}return httpsUrl(u)};
const fill=(u,id,s,e)=>String(u||'').replace(/\{(id|season|episode)\}/g,(_,k)=>k==='id'?encodeURIComponent(id):k==='season'?encodeURIComponent(s||'1'):encodeURIComponent(e||'1'));
const parseSubs=s=>{let a=s.subtitles;if(typeof a==='string')a=a.split('\n').map(l=>{l=l.trim();if(!l)return null;const i=l.indexOf('|');return i>0&&!/^https?:/i.test(l.slice(0,i))?{label:l.slice(0,i).trim(),url:l.slice(i+1).trim()}:{label:'',url:l}}).filter(Boolean);
 a=Array.isArray(a)?a:[];if(!a.length&&s.subtitle)a=[{label:'',url:s.subtitle}];
 return a.map(x=>({label:String(x&&(x.label||x.lang)||'Subtitles').slice(0,30),lang:String(x&&x.lang||'').slice(0,10),url:tplUrl(x&&x.url)})).filter(x=>x.url).slice(0,20)};
const parseVars=s=>(Array.isArray(s.variants)?s.variants:[]).map(v=>({label:String(v&&v.label||'').trim().slice(0,20),url:tplUrl(v&&v.url)})).filter(v=>v.label&&v.url).slice(0,10);

const clean=(s,keepUid)=>{const subs=parseSubs(s);return{uid:keepUid&&/^\w{1,16}$/.test(s.uid||'')?s.uid:crypto.randomUUID().slice(0,8),type:['movie','tv','anime'].includes(s.type)?s.type:'movie',id:String(s.id||'').trim(),season:String(s.season||'').trim(),episode:String(s.episode||'').trim(),title:String(s.title||'').trim().slice(0,80),poster:httpsUrl(s.poster),label:String(s.label||'Server').slice(0,40),kind:['hls','mp4','iframe'].includes(s.kind)?s.kind:'hls',url:tplUrl(s.url),subtitle:subs[0]?subs[0].url:'',subtitles:subs,variants:parseVars(s),priority:+s.priority||0,introStart:Math.max(0,+s.introStart||0),introEnd:Math.max(0,+s.introEnd||0),enabled:s.enabled!==false}};
const safeSet=()=>({branding:db.settings.branding,lang:db.settings.lang,tmdb:!!tkey(),tmdbEnv:!!process.env.TMDB_API_KEY});
const find=(t,id,s,e)=>db.sources.filter(x=>x.enabled&&x.type===t&&x.id===String(id)&&(!x.season||x.season===String(s))&&(!x.episode||x.episode===String(e))).sort((a,b)=>a.priority-b.priority);

/* ---------- TMDB ---------- */
const TMDB_BASE=process.env.TMDB_BASE||'https://api.themoviedb.org/3';
const tkey=()=>process.env.TMDB_API_KEY||db.settings.tmdbKey||'';
const tc=new Map();
async function tmdb(p,params={}){const k=tkey();if(!k)throw new Error('no_tmdb_key');
 const {timeout,...rest}=params,u=new URL(TMDB_BASE+p);u.searchParams.set('language',db.settings.lang||'en-US');for(const[a,b]of Object.entries(rest))u.searchParams.set(a,b);
 const h={Accept:'application/json'};if(k.length>40)h.Authorization='Bearer '+k;else u.searchParams.set('api_key',k);
 const ck=u.pathname+u.search,c=tc.get(ck);if(c&&c.e>Date.now())return c.v;
 const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),timeout||7000);
 try{const r=await fetch(u,{headers:h,signal:ctl.signal});if(!r.ok){const err=new Error('tmdb_'+r.status);err.status=r.status;throw err}
  const v=await r.json();tc.set(ck,{v,e:Date.now()+216e5});if(tc.size>600)tc.delete(tc.keys().next().value);return v}finally{clearTimeout(to)}}
const img=(p,s)=>p?'https://image.tmdb.org/t/p/'+s+p:'';
const yr=d=>d?String(d).slice(0,4):'';
const has=(t,id)=>db.sources.some(x=>x.enabled&&x.type===t&&x.id===String(id));
const normMovie=m=>({id:String(m.id),type:'movie',title:m.title||'',original_title:m.original_title||'',tagline:m.tagline||'',overview:m.overview||'',year:yr(m.release_date),release_date:m.release_date||'',runtime:m.runtime||0,rating:+(m.vote_average||0).toFixed(1),genres:(m.genres||[]).map(g=>g.name),poster:img(m.poster_path,'w500'),backdrop:img(m.backdrop_path,'w1280'),imdb_id:m.imdb_id||''});
const normTv=t=>({id:String(t.id),type:'tv',title:t.name||'',original_title:t.original_name||'',tagline:t.tagline||'',overview:t.overview||'',year:yr(t.first_air_date),release_date:t.first_air_date||'',runtime:(t.episode_run_time||[])[0]||0,rating:+(t.vote_average||0).toFixed(1),genres:(t.genres||[]).map(g=>g.name),poster:img(t.poster_path,'w500'),backdrop:img(t.backdrop_path,'w1280'),status:t.status||'',seasons:(t.seasons||[]).filter(s=>s.season_number>0&&s.episode_count>0).map(s=>({season:s.season_number,name:s.name,episodes:s.episode_count,poster:img(s.poster_path,'w342'),air_date:s.air_date||''}))});
async function metaFor(t,id){if(t==='anime'||!tkey()||!/^\d+$/.test(String(id)))return null;try{const d=await tmdb('/'+t+'/'+id,{timeout:3500});return t==='movie'?normMovie(d):normTv(d)}catch{return null}}
async function nextFor(t,id,s,e){
 if(t==='tv'&&tkey()&&s&&e&&/^\d+$/.test(String(id))){try{const info=normTv(await tmdb('/tv/'+id,{timeout:3500})),cur=info.seasons.find(x=>x.season===+s);let c=null;
  if(cur&&+e<cur.episodes)c=[+s,+e+1];else{const n=info.seasons.filter(x=>x.season>+s).sort((a,b)=>a.season-b.season)[0];if(n)c=[n.season,1]}
  return c&&find(t,id,c[0],c[1]).length?{s:String(c[0]),e:String(c[1])}:null}catch{}}
 return nextEp(t,id,s,e)}

/* ---------- Developer API  /api/v1/* (public, CORS enabled, read-only) ---------- */
const CORS={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'86400'};
const V=(res,c,o)=>{res.writeHead(c,Object.assign({'Content-Type':'application/json','Cache-Control':c===200?'public, max-age=60':'no-store'},CORS));res.end(JSON.stringify(o))};
const baseUrl=req=>process.env.PUBLIC_URL||((process.env.TRUST_PROXY&&req.headers['x-forwarded-proto'])||'http')+'://'+req.headers.host;
const embedPath=(t,id,s,e)=>'/embed/'+t+'/'+encodeURIComponent(id)+(t==='tv'?'/'+(s||1)+'/'+(e||1):t==='anime'?'/'+(e||s||1):'');
async function v1(req,res,p,q){
 if(req.method==='OPTIONS'){res.writeHead(204,CORS);return res.end()}
 if(req.method!=='GET')return V(res,405,{error:'method_not_allowed'});
 const ref=req.headers.origin||req.headers.referer||'';if(ref&&!allowed(ref,req))return V(res,403,{error:'domain_not_allowed'});
 const base=baseUrl(req);let r;
 try{
  if(/^\/api\/v1\/status\/?$/.test(p))return V(res,200,{name:db.settings.branding,version:'1.0',tmdb:!!tkey(),types:['movie','tv','anime']});
  if(/^\/api\/v1\/search\/?$/.test(p)){const s=(q.get('q')||'').trim();if(!s)return V(res,400,{error:'missing_query'});const type=['movie','tv'].includes(q.get('type'))?q.get('type'):'multi';
   const d=await tmdb('/search/'+type,{query:s,page:Math.max(1,+q.get('page')||1),include_adult:'false'});
   return V(res,200,{page:d.page,total_pages:d.total_pages,results:(d.results||[]).map(x=>({x,t:x.media_type||type})).filter(o=>o.t==='movie'||o.t==='tv').map(({x,t})=>({id:String(x.id),type:t,title:x.title||x.name||'',year:yr(x.release_date||x.first_air_date),overview:x.overview||'',rating:+(x.vote_average||0).toFixed(1),poster:img(x.poster_path,'w342'),available:has(t,x.id),embed:base+embedPath(t,x.id)}))})}
  if((r=p.match(/^\/api\/v1\/(movie|tv)\/(\d+)\/?$/))){const t=r[1],d=await tmdb('/'+t+'/'+r[2]),o=t==='movie'?normMovie(d):normTv(d);o.available=has(t,r[2]);o.embed=base+embedPath(t,r[2]);return V(res,200,o)}
  if((r=p.match(/^\/api\/v1\/tv\/(\d+)\/season\/(\d+)\/?$/))){const d=await tmdb('/tv/'+r[1]+'/season/'+r[2]);
   return V(res,200,{id:r[1],season:d.season_number,name:d.name||'',overview:d.overview||'',poster:img(d.poster_path,'w342'),episodes:(d.episodes||[]).map(x=>({episode:x.episode_number,name:x.name||'',overview:x.overview||'',runtime:x.runtime||0,air_date:x.air_date||'',still:img(x.still_path,'w300'),available:find('tv',r[1],r[2],x.episode_number).length>0,embed:base+embedPath('tv',r[1],r[2],x.episode_number)}))})}
  if((r=p.match(/^\/api\/v1\/availability\/(movie|tv|anime)\/([^\/]+)\/?$/))){const f=find(r[1],decodeURIComponent(r[2]),q.get('season')||'',q.get('episode')||'');return V(res,200,{available:f.length>0,servers:f.map(x=>({label:x.label,kind:x.kind}))})}
  if((r=p.match(/^\/api\/v1\/embed\/(movie|tv|anime)\/([^\/]+)(?:\/(\d+))?(?:\/(\d+))?\/?$/))){const pq=q.toString(),url=base+embedPath(r[1],decodeURIComponent(r[2]),r[3],r[4])+(pq?'?'+pq:'');
   return V(res,200,{url,iframe:`<iframe src="${url.replace(/"/g,'&quot;')}" width="100%" height="100%" frameborder="0" allowfullscreen allow="autoplay; fullscreen; picture-in-picture"></iframe>`})}
  return V(res,404,{error:'not_found'})
 }catch(e){
  if(e.message==='no_tmdb_key')return V(res,503,{error:'tmdb_not_configured'});
  if(e.status===404)return V(res,404,{error:'not_found'});
  return V(res,502,{error:'tmdb_error'})}}

function nextEp(t,id,s,e){if(t==='movie'||!e)return null;const L=db.sources.filter(x=>x.enabled&&x.type===t&&x.id===String(id)&&x.episode),has=(a,b)=>L.some(x=>(x.season||'')===String(a)&&+x.episode===b);
 if(has(s,+e+1))return{s:String(s),e:String(+e+1)};if(t==='tv'&&has(+s+1,1))return{s:String(+s+1),e:'1'};return null}
function library(){const m=new Map();for(const x of db.sources){if(!x.enabled)continue;const k=x.type+'/'+x.id;let o=m.get(k);if(!o){o={type:x.type,id:x.id,title:'',poster:'',eps:[]};m.set(k,o)}
 if(!o.title&&x.title)o.title=x.title;if(!o.poster&&x.poster)o.poster=x.poster;if(x.episode&&!o.eps.some(z=>z.s===x.season&&z.e===x.episode))o.eps.push({s:x.season,e:x.episode})}
 return[...m.values()].map(o=>(o.title=o.title||o.id,o.eps.sort((a,b)=>(+a.s||0)-(+b.s||0)||+a.e-+b.e),o))}
function pub(){const keys=new Set(db.sources.filter(s=>s.enabled).map(s=>s.type+'/'+s.id)),seen=new Set(),show=[];
 for(const s of db.sources){const k=s.type+'/'+s.id;if(!s.enabled||!s.poster||seen.has(k))continue;seen.add(k);show.push({type:s.type,id:s.id,title:s.title||s.id,poster:s.poster});if(show.length>=9)break}
 return{branding:db.settings.branding,titles:keys.size,servers:db.sources.filter(s=>s.enabled).length,views:db.events.filter(e=>e.ev==='load').length,showcase:show}}
function stats(){const now=Date.now(),D=864e5,L=db.events.filter(e=>e.ev==='load'),cnt=(arr,k)=>Object.entries(arr.reduce((m,e)=>(m[e[k]]=(m[e[k]]||0)+1,m),{})).sort((a,b)=>b[1]-a[1]).slice(0,10);
 const days=[...Array(7)].map((_,i)=>{const d=new Date(now-(6-i)*D).toISOString().slice(0,10);return[d,L.filter(e=>new Date(e.t).toISOString().slice(0,10)===d).length]});
 return{total:L.length,today:L.filter(e=>now-e.t<D).length,plays:db.events.filter(e=>e.ev==='play').length,errors:db.events.filter(e=>e.ev==='error').length,sources:db.sources.length,domains:cnt(L,'domain'),media:cnt(L,'media'),days,recent:db.events.slice(-30).reverse()}}

http.createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://x'),p=u.pathname,m=req.method,q=u.searchParams;let r;
 if(m==='GET'&&(r=p.match(/^\/embed\/(movie|tv|anime)\/([^\/]+)(?:\/(\d+))?(?:\/(\d+))?\/?$/))){
  const ref=req.headers.referer||'';
  if(!allowed(ref,req)){res.writeHead(403,{'Content-Type':'text/html; charset=utf-8'});return res.end('<body style="background:#000;color:#fff;font:16px sans-serif;display:grid;place-items:center;height:100vh;margin:0">This domain is not allowed to use this player.</body>')}
  const h={};if(db.domains.mode==='allow'&&db.domains.list.length)h['Content-Security-Policy']="frame-ancestors 'self' "+db.domains.list.map(d=>`https://${d} https://*.${d}`).join(' ');
  return file(req,res,path.join(PUB,'player.html'),h)}
 if(p.startsWith('/api/')&&!p.startsWith('/api/admin/')&&limited(req))return J(res,429,{error:'rate_limited'});
 if(p.startsWith('/api/v1/'))return v1(req,res,p,q);
 if(p==='/api/discover'&&m==='GET'){
  const type=q.get('type')==='tv'?'tv':'movie';
  const page=Math.max(1,Math.min(5,+q.get('page')||1));
  const d=await tmdb('/trending/'+type+'/week',{page});
  const items=(d.results||[]).filter(x=>x.poster_path).map(x=>({
   id:String(x.id),type,title:x.title||x.name||'',year:yr(x.release_date||x.first_air_date),
   overview:x.overview||'',rating:+(x.vote_average||0).toFixed(1),
   poster:img(x.poster_path,'w342'),backdrop:img(x.backdrop_path,'w780'),
   available:has(type,x.id)
  }));
  return J(res,200,{type,page,items});
 }
 if(p==='/api/public'&&m==='GET')return J(res,200,Object.assign(pub(),{tmdb:!!tkey()}));
 if(p==='/api/library'&&m==='GET'){const items=library();
  if(tkey())await Promise.all(items.filter(x=>x.type!=='anime'&&/^\d+$/.test(x.id)&&(!x.poster||x.title===x.id)).slice(0,60).map(async x=>{const d=await metaFor(x.type,x.id);if(!d)return;if(x.title===x.id)x.title=d.title||x.title;if(!x.poster)x.poster=d.poster}));
  return J(res,200,{branding:db.settings.branding,items})}
 if(p==='/api/sources'&&m==='GET'){const ref=q.get('ref')||req.headers.referer||'';if(!allowed(ref,req))return J(res,403,{error:'domain_not_allowed'});
  const t=q.get('type'),id=q.get('id');if(!['movie','tv','anime'].includes(t)||!id)return J(res,400,{error:'bad_request',sources:[]});const s=q.get('season')||'',e=q.get('episode')||'';log('load',ref,`${t}/${id}${s?'/'+s:''}${e?'/'+e:''}`);
  const f=find(t,id,s,e),it=f.find(x=>x.introEnd>x.introStart),[meta,next]=await Promise.all([metaFor(t,id),nextFor(t,id,s,e)]);
  return J(res,200,{branding:db.settings.branding,title:(f.find(x=>x.title)||{}).title||(meta&&meta.title)||'',meta,intro:it?[it.introStart,it.introEnd]:null,next,
   sources:f.map(x=>({label:x.label,kind:x.kind,url:fill(x.url,id,s,e),subtitle:x.subtitle?fill(x.subtitle,id,s,e):'',subtitles:(x.subtitles||[]).map(z=>({label:z.label,lang:z.lang,url:fill(z.url,id,s,e)})),variants:(x.variants||[]).map(v=>({label:v.label,url:fill(v.url,id,s,e)}))}))})}
 if(p==='/api/event'&&m==='POST'){const b=await body(req);if(['play','error'].includes(b.ev))log(b.ev,String(b.ref||'').slice(0,300),String(b.media||'').slice(0,80));return J(res,200,{ok:1})}
 if(p==='/api/admin/login'&&m==='POST'){
  const ipa=ip(req);
  if((fails[ipa]||0)>=8)return J(res,429,{ok:false,error:'Too many attempts. Try again in 10 minutes.'});
  const b=await body(req),password=String(b.password??b.pass??'');
  if(safeEq(password,PASS)){
   const t=crypto.randomBytes(32).toString('hex');
   tokens.set(t,Date.now()+TTL);fails[ipa]=0;
   return J(res,200,{ok:true,token:t,accessToken:t,sessionToken:t,expiresIn:TTL});
  }
  fails[ipa]=(fails[ipa]||0)+1;
  setTimeout(()=>{fails[ipa]=Math.max(0,(fails[ipa]||0)-1)},6e5);
  return J(res,401,{ok:false,error:'Wrong password'});
 }
 if(p.startsWith('/api/admin/')){const tk=req.headers['x-token'],ex=tokens.get(tk);if(!ex||ex<Date.now()){tokens.delete(tk);return J(res,401,{error:'unauthorized'})}
  const b=m==='GET'||m==='DELETE'?{}:await body(req);
  if(p==='/api/admin/data')return J(res,200,{sources:db.sources,domains:db.domains,settings:safeSet()});
  if(p==='/api/admin/tmdb'&&m==='GET'){if(!tkey())return J(res,400,{error:'Add your TMDB API key in Settings first'});const d=await metaFor(q.get('type'),q.get('id'));return d?J(res,200,d):J(res,404,{error:'Not found on TMDB'})}
  if(p==='/api/admin/stats')return J(res,200,stats());
  if(p==='/api/admin/sources'&&m==='POST'){const s=clean(b);if(!s.id||!s.url)return J(res,400,{error:'ID and a valid http(s) URL are required'});db.sources.push(s);save();return J(res,200,s)}
  if(p==='/api/admin/import'&&m==='POST'){const a=(Array.isArray(b.sources)?b.sources:[]).map(x=>clean(x||{})).filter(s=>s.id&&s.url);db.sources.push(...a);save();return J(res,200,{added:a.length})}
  if((r=p.match(/^\/api\/admin\/sources\/(\w+)$/))){const i=db.sources.findIndex(x=>x.uid===r[1]);if(i<0)return J(res,404,{error:'not found'});
   if(m==='DELETE')db.sources.splice(i,1);else db.sources[i]=clean(Object.assign({},db.sources[i],b,{uid:db.sources[i].uid}),true);save();return J(res,200,{ok:1})}
  if(p==='/api/admin/domains'&&m==='PUT'){const l=(Array.isArray(b.list)?b.list:[]).map(x=>host(/^https?:\/\//i.test(String(x).trim())?String(x).trim():'https://'+String(x).trim())).filter((x,i,a)=>x&&a.indexOf(x)===i);
   db.domains={mode:['off','allow','block'].includes(b.mode)?b.mode:'off',list:l};save();return J(res,200,db.domains)}
  if(p==='/api/admin/settings'&&m==='PUT'){db.settings.branding=String(b.branding||'PlayerHub').trim().slice(0,40)||'PlayerHub';if(typeof b.tmdbKey==='string'&&b.tmdbKey.trim())db.settings.tmdbKey=b.tmdbKey.trim();if(b.clearTmdb)db.settings.tmdbKey='';if(typeof b.lang==='string'&&/^[a-z]{2}(-[A-Z]{2})?$/.test(b.lang.trim()))db.settings.lang=b.lang.trim();tc.clear();save();
   let ok=null;if(tkey()){try{await tmdb('/configuration');ok=true}catch{ok=false}}return J(res,200,Object.assign(safeSet(),{tmdbOk:ok}))}
  if(p==='/api/admin/clear-events'&&m==='POST'){db.events=[];save();return J(res,200,{ok:1})}
  return J(res,404,{error:'not found'})}
 const sec={'X-Frame-Options':'SAMEORIGIN','Referrer-Policy':'strict-origin-when-cross-origin','X-Content-Type-Options':'nosniff'};
 if(['/','/demo','/docs','/library'].includes(p))return file(req,res,path.join(PUB,'index.html'),sec);
 if(p==='/admin')return file(req,res,path.join(PUB,'admin.html'),{'X-Frame-Options':'DENY'});
 let rel;try{rel=decodeURIComponent(p)}catch{rel=''}
 const f=path.join(PUB,path.normalize(rel));
 if(rel&&!rel.includes('\0')&&f.startsWith(PUB+path.sep)&&isPublic(path.relative(PUB,f))&&fs.existsSync(f)&&fs.statSync(f).isFile())return MEDIA.has(path.extname(f))?stream(req,res,f):file(req,res,f,sec);
 res.writeHead(404);res.end('Not found')
}catch(e){console.error(e);try{J(res,500,{error:'server_error'})}catch{}}}).listen(PORT,()=>{console.log(`PlayerHub: http://localhost:${PORT}  |  Admin: /admin`);if(GEN)console.warn('[admin] ADMIN_PASSWORD is not set. Temporary password for this run: '+PASS+'  (set ADMIN_PASSWORD to keep one)');if(!tkey())console.warn('[tmdb] No TMDB key yet. Set TMDB_API_KEY or add it in Admin > Settings.')});
