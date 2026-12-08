// PlayerHub - zero dependency. Run: node server.js
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),zlib=require('zlib');
const PORT=process.env.PORT||3000,PASS=process.env.ADMIN_PASSWORD||'BG280201@11';
const DIR=path.join(__dirname,'data'),DBF=path.join(DIR,'db.json');
// Support both layouts: files in /public or directly in the project root.
const PUB=fs.existsSync(path.join(__dirname,'public'))?path.join(__dirname,'public'):__dirname;
fs.mkdirSync(DIR,{recursive:true});

let db={sources:[],domains:{mode:'off',list:[]},settings:{branding:'PlayerHub'},events:[]};
try{db=Object.assign(db,JSON.parse(fs.readFileSync(DBF,'utf8')))}catch{}
db.settings={branding:String(db.settings&&db.settings.branding||'PlayerHub')}; // drops old bridge settings
db.sources=(db.sources||[]).filter(s=>!/^bridge/.test(s.type||''));

let tm;const flush=()=>{clearTimeout(tm);try{fs.writeFileSync(DBF+'.tmp',JSON.stringify(db));fs.renameSync(DBF+'.tmp',DBF)}catch(e){console.error('save failed:',e.message)}};
const save=()=>{clearTimeout(tm);tm=setTimeout(flush,300)};
['SIGINT','SIGTERM'].forEach(s=>process.on(s,()=>{flush();process.exit(0)}));

const tokens=new Map(),fails={},TTL=12*36e5;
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
function stream(req,res,f){const st=fs.statSync(f),h={'Content-Type':mime[path.extname(f)],'Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff','Cache-Control':'public, max-age=3600'},r=/bytes=(\d*)-(\d*)/.exec(req.headers.range||'');
 if(r){const a=r[1]===''?Math.max(0,st.size-+r[2]):+r[1],b=r[1]===''||r[2]===''?st.size-1:Math.min(+r[2],st.size-1);if(a>b||a>=st.size){res.writeHead(416,{'Content-Range':'bytes */'+st.size});return res.end()}
  res.writeHead(206,Object.assign(h,{'Content-Range':`bytes ${a}-${b}/${st.size}`,'Content-Length':b-a+1}));return fs.createReadStream(f,{start:a,end:b}).pipe(res)}
 res.writeHead(200,Object.assign(h,{'Content-Length':st.size}));fs.createReadStream(f).pipe(res)}
const file=(req,res,f,h={})=>{try{const buf=fs.readFileSync(f),type=mime[path.extname(f)]||'text/plain',tag='"'+crypto.createHash('md5').update(buf).digest('hex').slice(0,16)+'"';
 const hd=Object.assign({'Content-Type':type,'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache',ETag:tag,Vary:'Accept-Encoding'},h);
 if(req.headers['if-none-match']===tag){res.writeHead(304,hd);return res.end()}
 if(/^text|svg|json|javascript/.test(type)&&/\bgzip\b/.test(req.headers['accept-encoding']||'')){hd['Content-Encoding']='gzip';res.writeHead(200,hd);return res.end(zlib.gzipSync(buf))}
 res.writeHead(200,hd);res.end(buf)}catch{res.writeHead(404);res.end('Not found')}};
const ip=req=>process.env.TRUST_PROXY?String(req.headers['x-forwarded-for']||'').split(',')[0].trim()||req.socket.remoteAddress:req.socket.remoteAddress;
const rl={};setInterval(()=>{for(const k in rl)delete rl[k]},6e4).unref();const limited=req=>(rl[ip(req)]=(rl[ip(req)]||0)+1)>240;
const safeEq=(a,b)=>{const x=crypto.createHash('sha256').update(String(a)).digest(),y=crypto.createHash('sha256').update(String(b)).digest();return crypto.timingSafeEqual(x,y)};
const httpsUrl=u=>{try{const z=new URL(String(u||'').trim());return z.protocol==='https:'||z.protocol==='http:'?z.href:''}catch{return ''}};

const clean=(s,keepUid)=>({uid:keepUid&&/^\w{1,16}$/.test(s.uid||'')?s.uid:crypto.randomUUID().slice(0,8),type:['movie','tv','anime'].includes(s.type)?s.type:'movie',id:String(s.id||'').trim(),season:String(s.season||'').trim(),episode:String(s.episode||'').trim(),title:String(s.title||'').trim().slice(0,80),poster:httpsUrl(s.poster),label:String(s.label||'Server').slice(0,40),kind:['hls','mp4','iframe'].includes(s.kind)?s.kind:'hls',url:httpsUrl(s.url),subtitle:httpsUrl(s.subtitle),priority:+s.priority||0,introStart:Math.max(0,+s.introStart||0),introEnd:Math.max(0,+s.introEnd||0),enabled:s.enabled!==false});
const find=(t,id,s,e)=>db.sources.filter(x=>x.enabled&&x.type===t&&x.id===String(id)&&(!x.season||x.season===String(s))&&(!x.episode||x.episode===String(e))).sort((a,b)=>a.priority-b.priority);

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
 if(p==='/api/public'&&m==='GET')return J(res,200,pub());
 if(p==='/api/library'&&m==='GET')return J(res,200,{branding:db.settings.branding,items:library()});
 if(p==='/api/sources'&&m==='GET'){const ref=q.get('ref')||req.headers.referer||'';if(!allowed(ref,req))return J(res,403,{error:'domain_not_allowed'});
  const t=q.get('type'),id=q.get('id'),s=q.get('season')||'',e=q.get('episode')||'';log('load',ref,`${t}/${id}${s?'/'+s:''}${e?'/'+e:''}`);
  const f=find(t,id,s,e),it=f.find(x=>x.introEnd>x.introStart);
  return J(res,200,{branding:db.settings.branding,title:(f.find(x=>x.title)||{}).title||'',intro:it?[it.introStart,it.introEnd]:null,next:nextEp(t,id,s,e),sources:f.map(x=>({label:x.label,kind:x.kind,url:x.url,subtitle:x.subtitle}))})}
 if(p==='/api/event'&&m==='POST'){const b=await body(req);if(['play','error'].includes(b.ev))log(b.ev,String(b.ref||''),String(b.media||'').slice(0,80));return J(res,200,{ok:1})}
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
  if(p==='/api/admin/data')return J(res,200,{sources:db.sources,domains:db.domains,settings:db.settings});
  if(p==='/api/admin/stats')return J(res,200,stats());
  if(p==='/api/admin/sources'&&m==='POST'){const s=clean(b);if(!s.id||!s.url)return J(res,400,{error:'ID and a valid http(s) URL are required'});db.sources.push(s);save();return J(res,200,s)}
  if(p==='/api/admin/import'&&m==='POST'){const a=(Array.isArray(b.sources)?b.sources:[]).map(x=>clean(x||{})).filter(s=>s.id&&s.url);db.sources.push(...a);save();return J(res,200,{added:a.length})}
  if((r=p.match(/^\/api\/admin\/sources\/(\w+)$/))){const i=db.sources.findIndex(x=>x.uid===r[1]);if(i<0)return J(res,404,{error:'not found'});
   if(m==='DELETE')db.sources.splice(i,1);else db.sources[i]=clean(Object.assign({},db.sources[i],b,{uid:db.sources[i].uid}),true);save();return J(res,200,{ok:1})}
  if(p==='/api/admin/domains'&&m==='PUT'){const l=(Array.isArray(b.list)?b.list:[]).map(x=>host(/^https?:\/\//i.test(String(x).trim())?String(x).trim():'https://'+String(x).trim())).filter((x,i,a)=>x&&a.indexOf(x)===i);
   db.domains={mode:['off','allow','block'].includes(b.mode)?b.mode:'off',list:l};save();return J(res,200,db.domains)}
  if(p==='/api/admin/settings'&&m==='PUT'){db.settings.branding=String(b.branding||'PlayerHub').trim().slice(0,40)||'PlayerHub';save();return J(res,200,db.settings)}
  if(p==='/api/admin/clear-events'&&m==='POST'){db.events=[];save();return J(res,200,{ok:1})}
  return J(res,404,{error:'not found'})}
 const sec={'X-Frame-Options':'SAMEORIGIN','Referrer-Policy':'strict-origin-when-cross-origin'};
 if(['/','/demo','/docs','/library'].includes(p))return file(req,res,path.join(PUB,'index.html'),sec);
 if(p==='/admin')return file(req,res,path.join(PUB,'admin.html'),{'X-Frame-Options':'DENY'});
 const f=path.join(PUB,path.normalize(p));
 if(f.startsWith(PUB+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile())return MEDIA.has(path.extname(f))?stream(req,res,f):file(req,res,f,sec);
 res.writeHead(404);res.end('Not found')
}catch(e){console.error(e);try{J(res,500,{error:'server_error'})}catch{}}}).listen(PORT,()=>console.log(`PlayerHub: http://localhost:${PORT}  |  Admin: /admin  (password: ${PASS})`));
