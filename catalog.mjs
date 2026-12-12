import fs from 'node:fs';
import path from 'node:path';
import bundled from '../data/sources.json' with { type: 'json' };
// Static source configuration; no account, session, management API, or telemetry.
const db={sources:bundled,settings:{branding:'VidPro',lang:process.env.TMDB_LANGUAGE||'en-US'}};
if(process.env.VIDPRO_SOURCE_FILE){
 const rows=JSON.parse(fs.readFileSync(path.resolve(process.env.VIDPRO_SOURCE_FILE),'utf8'));
 if(!Array.isArray(rows))throw new Error('VIDPRO_SOURCE_FILE must contain a source array');
 db.sources=[...bundled,...rows.filter(row=>!['vidpro-demo','vidpro-demo-series'].includes(String(row?.id)))];
}
// Only HTTP(S) media and bundled local demo assets; never fetch arbitrary source URLs server-side.
function safeMedia(u){if(typeof u!=='string')return false;if(/^\/demo-media\/[\w.-]+$/.test(u))return true;try{const parsed=new URL(u.replace(/\{(id|season|episode)\}/g,'1'));return ['http:','https:'].includes(parsed.protocol)&&!parsed.username&&!parsed.password}catch{return false}}
db.sources=db.sources.filter(x=>x&&['movie','tv','anime'].includes(x.type)&&['mp4','hls','iframe'].includes(x.kind)&&safeMedia(x.url)).map(x=>({...x,id:String(x.id),season:String(x.season||''),episode:String(x.episode||''),poster:typeof x.poster==='string'&&/^https?:\/\//i.test(x.poster)&&safeMedia(x.poster)?x.poster:'',enabled:x.enabled!==false,priority:Number(x.priority)||0,subtitles:(Array.isArray(x.subtitles)?x.subtitles:[]).filter(z=>z&&safeMedia(z.url)),variants:(Array.isArray(x.variants)?x.variants:[]).filter(z=>z&&safeMedia(z.url)),subtitle:safeMedia(x.subtitle)?x.subtitle:''}));
const J=(status,body)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const CORS={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'86400'};
const V=(status,body)=>Response.json(body,{status,headers:{...CORS,'Cache-Control':status===200?'public, max-age=60':'no-store'}});
const baseUrl=req=>{if(process.env.PUBLIC_URL)return new URL(process.env.PUBLIC_URL).origin;return new URL(req.url).origin};
const fill=(u,id,s,e)=>String(u||'').replace(/\{(id|season|episode)\}/g,(_,k)=>k==='id'?encodeURIComponent(id):k==='season'?encodeURIComponent(s||'1'):encodeURIComponent(e||'1'));
const find=(t,id,s,e)=>db.sources.filter(x=>x.enabled&&x.type===t&&x.id===String(id)&&(!x.season||x.season===String(s))&&(!x.episode||x.episode===String(e))).sort((a,b)=>a.priority-b.priority);

/* ---------- TMDB ---------- */
const TMDB_BASE='https://api.themoviedb.org/3';
const tkey=()=>process.env.TMDB_API_KEY||'';
const tc=new Map();let upstreamWindow=0,upstreamRequests=0;
async function tmdb(p,params={}){const k=tkey();if(!k)throw new Error('no_tmdb_key');
 const {timeout,...rest}=params,u=new URL(TMDB_BASE+p);u.searchParams.set('language',db.settings.lang||'en-US');for(const[a,b]of Object.entries(rest))u.searchParams.set(a,b);
 const h={Accept:'application/json'};if(k.length>40)h.Authorization='Bearer '+k;else u.searchParams.set('api_key',k);
 const ck=u.pathname+u.search,c=tc.get(ck);if(c&&c.e>Date.now())return c.v;
 const now=Date.now();if(now-upstreamWindow>=60000){upstreamWindow=now;upstreamRequests=0}if(++upstreamRequests>180){const err=new Error('metadata_rate_limited');err.status=429;throw err}
 const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),timeout||7000);
 try{const r=await fetch(u,{headers:h,signal:ctl.signal});if(!r.ok){const err=new Error('tmdb_'+r.status);err.status=r.status;throw err}
  const v=await r.json();tc.set(ck,{v,e:Date.now()+216e5});if(tc.size>600)tc.delete(tc.keys().next().value);return v}finally{clearTimeout(to)}}
const img=(p,s)=>p?'https://image.tmdb.org/t/p/'+s+p:'';
const yr=d=>d?String(d).slice(0,4):'';
const has=(t,id)=>db.sources.some(x=>x.enabled&&x.type===t&&x.id===String(id));
const normMovie=m=>({id:String(m.id),type:'movie',title:m.title||'',original_title:m.original_title||'',tagline:m.tagline||'',overview:m.overview||'',year:yr(m.release_date),release_date:m.release_date||'',runtime:m.runtime||0,rating:+(m.vote_average||0).toFixed(1),genres:(m.genres||[]).map(g=>g.name),poster:img(m.poster_path,'w500'),backdrop:img(m.backdrop_path,'w1280'),imdb_id:m.imdb_id||''});
const normTv=t=>({id:String(t.id),type:'tv',title:t.name||'',original_title:t.original_name||'',tagline:t.tagline||'',overview:t.overview||'',year:yr(t.first_air_date),release_date:t.first_air_date||'',runtime:(t.episode_run_time||[])[0]||0,rating:+(t.vote_average||0).toFixed(1),genres:(t.genres||[]).map(g=>g.name),poster:img(t.poster_path,'w500'),backdrop:img(t.backdrop_path,'w1280'),status:t.status||'',seasons:(t.seasons||[]).filter(s=>s.season_number>0&&s.episode_count>0).map(s=>({season:s.season_number,name:s.name,episodes:s.episode_count,poster:img(s.poster_path,'w342'),air_date:s.air_date||''}))});
const demoTv={id:'vidpro-demo-series',type:'tv',title:'VidPro Demo Series',overview:'Original local test signal repeated across two sample episodes.',seasons:[{season:1,name:'Season 1',episodes:2}],poster:'',backdrop:''};
async function metaFor(t,id){if(t==='tv'&&id==='vidpro-demo-series')return demoTv;if(t==='anime'||!tkey()||!/^\d+$/.test(String(id)))return null;try{const d=await tmdb('/'+t+'/'+id,{timeout:3500});return t==='movie'?normMovie(d):normTv(d)}catch{return null}}
async function nextFor(t,id,s,e){
 if(t==='tv'&&tkey()&&s&&e&&/^\d+$/.test(String(id))){try{const info=normTv(await tmdb('/tv/'+id,{timeout:3500})),cur=info.seasons.find(x=>x.season===+s);let c=null;
  if(cur&&+e<cur.episodes)c=[+s,+e+1];else{const n=info.seasons.filter(x=>x.season>+s).sort((a,b)=>a.season-b.season)[0];if(n)c=[n.season,1]}
  return c&&find(t,id,c[0],c[1]).length?{s:String(c[0]),e:String(c[1])}:null}catch{}}
 return nextEp(t,id,s,e)}

const embedPath=(t,id,s,e)=>'/embed/'+t+'/'+encodeURIComponent(id)+(t==='tv'?'/'+(s||1)+'/'+(e||1):t==='anime'?'/'+(e||s||1):'');
async function v1(req,p,q){
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:CORS});
 if(req.method!=='GET')return V(405,{error:'method_not_allowed'});
 const base=baseUrl(req);let r;
 try{
  if(/^\/api\/v1\/status\/?$/.test(p))return V(200,{name:db.settings.branding,version:'2.0',tmdb:!!tkey(),types:['movie','tv','anime']});
  if(/^\/api\/v1\/search\/?$/.test(p)){const s=(q.get('q')||'').trim();if(!s||s.length>200)return V(400,{error:'invalid_query'});const type=['movie','tv'].includes(q.get('type'))?q.get('type'):'multi';
   const d=await tmdb('/search/'+type,{query:s,page:Math.max(1,Math.min(500,Math.floor(+q.get('page')||1))),include_adult:'false'});
   return V(200,{page:d.page,total_pages:d.total_pages,results:(d.results||[]).map(x=>({x,t:x.media_type||type})).filter(o=>o.t==='movie'||o.t==='tv').map(({x,t})=>({id:String(x.id),type:t,title:x.title||x.name||'',year:yr(x.release_date||x.first_air_date),overview:x.overview||'',rating:+(x.vote_average||0).toFixed(1),poster:img(x.poster_path,'w342'),available:has(t,x.id),embed:base+embedPath(t,x.id)}))})}
  if(p==='/api/v1/movie/vidpro-demo')return V(200,{id:'vidpro-demo',type:'movie',title:'VidPro Playback Lab',available:has('movie','vidpro-demo'),embed:base+embedPath('movie','vidpro-demo')});
  if(p==='/api/v1/tv/vidpro-demo-series')return V(200,{...demoTv,available:true,embed:base+embedPath('tv','vidpro-demo-series')});
  if(p==='/api/v1/tv/vidpro-demo-series/season/1')return V(200,{id:'vidpro-demo-series',season:1,name:'Season 1',episodes:[1,2].map(episode=>({episode,name:'Playback Test '+episode,runtime:1,overview:'Local test video',still:'',available:true,embed:base+embedPath('tv','vidpro-demo-series',1,episode)}))});
  if((r=p.match(/^\/api\/v1\/(movie|tv)\/(\d+)\/?$/))){const t=r[1],d=await tmdb('/'+t+'/'+r[2]),o=t==='movie'?normMovie(d):normTv(d);o.available=has(t,r[2]);o.embed=base+embedPath(t,r[2]);return V(200,o)}
  if((r=p.match(/^\/api\/v1\/tv\/(\d+)\/season\/(\d+)\/?$/))){const d=await tmdb('/tv/'+r[1]+'/season/'+r[2]);
   return V(200,{id:r[1],season:d.season_number,name:d.name||'',overview:d.overview||'',poster:img(d.poster_path,'w342'),episodes:(d.episodes||[]).map(x=>({episode:x.episode_number,name:x.name||'',overview:x.overview||'',runtime:x.runtime||0,air_date:x.air_date||'',still:img(x.still_path,'w300'),available:find('tv',r[1],r[2],x.episode_number).length>0,embed:base+embedPath('tv',r[1],r[2],x.episode_number)}))})}
  if((r=p.match(/^\/api\/v1\/availability\/(movie|tv|anime)\/([^\/]+)\/?$/))){const id=decodeURIComponent(r[2]);if(!/^[\w-]{1,80}$/.test(id))return V(400,{error:'bad_request'});const f=find(r[1],id,q.get('season')||(r[1]==='tv'?'1':''),q.get('episode')||(r[1]==='movie'?'':'1'));return V(200,{available:f.length>0,servers:f.map(x=>({label:x.label,kind:x.kind}))})}
  if((r=p.match(/^\/api\/v1\/embed\/(movie|tv|anime)\/([^\/]+)(?:\/(\d+))?(?:\/(\d+))?\/?$/))){const id=decodeURIComponent(r[2]);if(!/^[\w-]{1,80}$/.test(id)||(r[1]==='movie'&&r[3])||(r[1]==='anime'&&r[4])||[r[3],r[4]].some(x=>x&&!/^[1-9]\d{0,5}$/.test(x)))return V(400,{error:'bad_request'});const pq=q.toString(),url=base+embedPath(r[1],id,r[3],r[4])+(pq?'?'+pq:'');
   return V(200,{url,iframe:`<iframe src="${url.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}" width="100%" height="100%" frameborder="0" allowfullscreen allow="autoplay; fullscreen; picture-in-picture"></iframe>`})}
  return V(404,{error:'not_found'})
 }catch(e){
  if(e.message==='no_tmdb_key')return V(503,{error:'tmdb_not_configured'});
  if(e.status===429)return V(429,{error:'metadata_rate_limited'});
  if(e.status===404)return V(404,{error:'not_found'});
  return V(502,{error:'tmdb_error'})}}

function nextEp(t,id,s,e){if(t==='movie'||!e)return null;const L=db.sources.filter(x=>x.enabled&&x.type===t&&x.id===String(id)&&x.episode),has=(a,b)=>L.some(x=>(x.season||'')===String(a)&&+x.episode===b);
 if(has(s,+e+1))return{s:String(s),e:String(+e+1)};if(t==='tv'&&has(+s+1,1))return{s:String(+s+1),e:'1'};return null}
function library(){const m=new Map();for(const x of db.sources){if(!x.enabled)continue;const k=x.type+'/'+x.id;let o=m.get(k);if(!o){o={type:x.type,id:x.id,title:'',poster:'',eps:[]};m.set(k,o)}
 if(!o.title&&x.title)o.title=x.title;if(!o.poster&&x.poster)o.poster=x.poster;if(x.episode&&!o.eps.some(z=>z.s===x.season&&z.e===x.episode))o.eps.push({s:x.season,e:x.episode})}
 return[...m.values()].map(o=>(o.title=o.title||o.id,o.eps.sort((a,b)=>(+a.s||0)-(+b.s||0)||+a.e-+b.e),o))}
function pub(){const keys=new Set(db.sources.filter(s=>s.enabled).map(s=>s.type+'/'+s.id)),seen=new Set(),show=[];
 for(const s of db.sources){const k=s.type+'/'+s.id;if(!s.enabled||!s.poster||seen.has(k))continue;seen.add(k);show.push({type:s.type,id:s.id,title:s.title||s.id,poster:s.poster});if(show.length>=9)break}
 return{branding:db.settings.branding,titles:keys.size,servers:db.sources.filter(s=>s.enabled).length,showcase:show}}

export async function handleApi(req){try{const u=new URL(req.url),p=u.pathname.replace(/\/$/,'')||'/',m=req.method,q=u.searchParams;
 if(p.startsWith('/api/v1/'))return await v1(req,p,q);
 if(!['/api/discover','/api/public','/api/library','/api/sources'].includes(p))return J(404,{error:'not_found'});
 if(m!=='GET')return J(405,{error:'method_not_allowed'});
 if(p==='/api/discover'&&m==='GET'){
  const type=q.get('type')==='tv'?'tv':'movie';
  const page=Math.max(1,Math.min(5,+q.get('page')||1));
  if(!tkey())return J(503,{error:'tmdb_not_configured',items:[]});const d=await tmdb('/trending/'+type+'/week',{page});
  const items=(d.results||[]).filter(x=>x.poster_path).map(x=>({
   id:String(x.id),type,title:x.title||x.name||'',year:yr(x.release_date||x.first_air_date),
   overview:x.overview||'',rating:+(x.vote_average||0).toFixed(1),
   poster:img(x.poster_path,'w342'),backdrop:img(x.backdrop_path,'w780'),
   available:has(type,x.id)
  }));
  return J(200,{type,page,items});
 }
 if(p==='/api/public'&&m==='GET')return J(200,Object.assign(pub(),{tmdb:!!tkey()}));
 if(p==='/api/library'&&m==='GET'){const items=library();
  if(tkey())await Promise.all(items.filter(x=>x.type!=='anime'&&/^\d+$/.test(x.id)&&(!x.poster||x.title===x.id)).slice(0,60).map(async x=>{const d=await metaFor(x.type,x.id);if(!d)return;if(x.title===x.id)x.title=d.title||x.title;if(!x.poster)x.poster=d.poster}));
  return J(200,{branding:db.settings.branding,items})}
 if(p==='/api/sources'&&m==='GET'){
  const t=q.get('type'),id=q.get('id');if(!['movie','tv','anime'].includes(t)||!id||!/^[\w-]{1,80}$/.test(id))return J(400,{error:'bad_request',sources:[]});const s=q.get('season')||(t==='tv'?'1':''),e=q.get('episode')||(t==='movie'?'':'1');if([s,e].some(n=>n&&!/^[1-9]\d{0,5}$/.test(n)))return J(400,{error:'bad_request',sources:[]});
  const f=find(t,id,s,e),it=f.find(x=>x.introEnd>x.introStart),ot=f.find(x=>x.outroEnd>x.outroStart),[meta,next]=await Promise.all([metaFor(t,id),nextFor(t,id,s,e)]);
  return J(200,{branding:db.settings.branding,title:(f.find(x=>x.title)||{}).title||(meta&&meta.title)||'',meta,intro:it?[it.introStart,it.introEnd]:null,outro:ot?[ot.outroStart,ot.outroEnd]:null,next,
   sources:f.map(x=>({label:x.label,kind:x.kind,cors:x.cors===true,url:fill(x.url,id,s,e),subtitle:x.subtitle?fill(x.subtitle,id,s,e):'',subtitles:(x.subtitles||[]).map(z=>({label:z.label,lang:z.lang,url:fill(z.url,id,s,e)})),variants:(x.variants||[]).map(v=>({label:v.label,url:fill(v.url,id,s,e)}))}))})}

 return J(404,{error:'not_found'});
}catch(e){if(e.message==='no_tmdb_key')return J(503,{error:'tmdb_not_configured'});return J(502,{error:'upstream_error'})}}
