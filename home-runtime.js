const O=location.origin,$=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function show(){const p=location.pathname,k=p==='/demo'?'demo':p==='/library'?'library':'home';['home','library','demo'].forEach(x=>$(x).hidden=x!==k);
 document.querySelectorAll('nav a[data-p]').forEach(a=>{const on=a.dataset.p===p;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});if(p==='/docs')requestAnimationFrame(()=>$('docs').scrollIntoView());else scrollTo(0,0)}
function go(p){history.pushState(0,'',p);show()}
document.addEventListener('click',e=>{const a=e.target.closest('a[data-p]');if(a&&!document.getElementById('__next')&&!e.metaKey&&!e.ctrlKey){e.preventDefault();go(a.dataset.p)}});onpopstate=show;

async function copy(text,btn){if(!btn)return;let ok=false;try{await navigator.clipboard.writeText(text);ok=true}catch{const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();try{ok=document.execCommand('copy')}catch{}t.remove()}if($('copyStatus')&&!$('demo').hidden)$('copyStatus').textContent=ok?'Copied to clipboard.':'Clipboard unavailable. Select and copy the code manually.';if(!ok)return;const u=btn.querySelector('use');if(!u)return;const old=u.getAttribute('href');u.setAttribute('href','#ok');setTimeout(()=>u.setAttribute('href',old),1400)}
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>copy($(b.dataset.copy).textContent,b));

function build(){const t=$('type').value,i=encodeURIComponent($('cid').value.trim()||'0');let u=O+'/embed/'+t+'/'+i;
 if(t==='tv')u+='/'+(+$('ss').value||1)+'/'+(+$('ee').value||1);if(t==='anime')u+='/'+(+$('ee').value||1);
 const q=new URLSearchParams(),v=e=>$(e).value.trim();
 if(v('br'))q.set('branding',v('br'));if(v('ld')!=='2')q.set('loading',v('ld'));if(v('sv'))q.set('server',v('sv'));if($('bk').value==='False')q.set('back','false');
 if(v('ap')==='true')q.set('autoplay','true');if(v('an')==='false')q.set('autonext','false');if(v('start')!==''&&Number(v('start'))>=0)q.set('start',v('start'));if(v('sb'))q.set('subtitles',v('sb'));if(v('co'))q.set('color',v('co').replace('#',''));const s=q.toString();return u+(s?'?'+s:'')}
function syncEmbed(){const u=build();$('url').textContent=u;$('embedCode').textContent='<iframe src="'+u.replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'" width="100%" style="aspect-ratio:16/9;border:0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="VidPro player"></iframe>';}
function load(){const u=build();syncEmbed();$('copyStatus').textContent='Loading preview…';$('pv').hidden=false;$('pv').src=u;$('pv').scrollIntoView({behavior:'smooth',block:'center'})}
$('go').onclick=load;$('cu').onclick=()=>copy(build(),$('cu'));['type','cid','ss','ee','br','ld','sv','bk','sb','co','ap','an','start'].forEach(i=>$(i).addEventListener('input',syncEmbed));$('copyEmbed').onclick=()=>copy($('embedCode').textContent,$('copyEmbed'));$('openPlayer').onclick=()=>window.open(build(),'_blank','noopener');function resetConfig(){for(const [k,v] of Object.entries({type:'movie',cid:'vidpro-demo',ss:'1',ee:'1',br:'',ld:'2',sv:'',bk:'True',sb:'',co:'',ap:'false',an:'true',start:''}))$(k).value=v;$('type').dispatchEvent(new Event('change'));syncEmbed();} $('resetConfig').onclick=()=>{resetConfig();$('pv').src='about:blank';$('pv').hidden=true};$('demoPreset').onclick=()=>{resetConfig();load()};$('seriesPreset').onclick=()=>{resetConfig();$('type').value='tv';$('cid').value='vidpro-demo-series';$('type').dispatchEvent(new Event('change'));load()};
addEventListener('message',e=>{if(e.origin!==O||e.source!==$('pv').contentWindow||!e.data||e.data.type!=='player')return;const d=e.data;if(d.event==='ready')$('copyStatus').textContent='Player ready · '+d.servers+' source(s)';if(d.event==='nosource')$('copyStatus').textContent='No authorized source is registered for this media.';});
$('type').addEventListener('change',()=>{const t=$('type').value;$('se').hidden=t==='movie';$('ss').hidden=t==='anime'});$('type').dispatchEvent(new Event('change'));syncEmbed();

$('c1').textContent=`<iframe src="${O}/embed/movie/vidpro-demo"\n  width="100%" height="100%"\n  frameborder="0" allowfullscreen></iframe>`;
$('c2').textContent=`Movie:   ${O}/embed/movie/{tmdbId}\nTV:      ${O}/embed/tv/{tmdbId}/{season}/{episode}\nAnime:   ${O}/embed/anime/{id}/{episode}\n\nExample: ${O}/embed/movie/550`;
$('c5').textContent=`GET /api/v1/status\nGET /api/v1/search?q=breaking+bad&type=tv     (type: movie | tv, optional)\nGET /api/v1/movie/{tmdbId}                   metadata + available + embed URL\nGET /api/v1/tv/{tmdbId}                      metadata + seasons\nGET /api/v1/tv/{tmdbId}/season/{n}           episodes, stills, available\nGET /api/v1/availability/{type}/{id}?season=1&episode=1\nGET /api/v1/embed/{type}/{id}[/{s}/{e}]?color=e50914   -> { url, iframe }\n\nAll responses are JSON with CORS enabled. Example:\nfetch('${O}/api/v1/movie/550').then(r => r.json()).then(console.log)`;
$('c6').textContent=`<div id="player" style="aspect-ratio:16/9"></div>\n<script src="${O}/sdk.js"><\/script>\n<script>\n  const p = VidPro.embed('#player', { type: 'tv', id: 1399, season: 1, episode: 1, color: 'e50914' });\n  p.on('time', ({ t, d }) => console.log(t, d));\n  p.on('episode', e => console.log('now at', e.season, e.episode));\n  p.episode(1, 2);   // also: play() pause() seek(s) mute() volume(v) speed(x) next() server(n)\n\n  const api = VidPro.api();\n  api.search('fight club').then(r => console.log(r.results));\n<\/script>`;
$('c4').textContent=`const frame = document.querySelector('iframe');\nframe.contentWindow.postMessage({ type: 'player-cmd', cmd: 'seek', value: 90 }, new URL(frame.src).origin);\n// cmd: play, pause, seek, mute, unmute, volume, speed, next, episode {season, episode}, server {value}`;
$('c3').textContent=`window.addEventListener('message', (e) => {\n  if (e.origin === '${O}' && e.data?.type === 'player') {\n    console.log(e.data.event, e.data); // play, pause, ended, time, back\n  }\n});`;

fetch('/api/public').then(r=>r.json()).then(()=>{const b='VidPro';document.title=b+' — Embeddable Video Player Platform';$('wm').textContent=b;$('wm').style.fontSize='min(120px,'+Math.max(7,Math.min(19,170/b.length))+'vw)'}).catch(()=>{});

/* Endless poster conveyor: repeat complete sequences far enough to cover each lane
   at every point in the cycle. The loop distance is exactly one sequence height. */
(async function heroPosters(){
 const host=$('heroPosterMotion');
 const showMessage=(message)=>{let n=host.querySelector('.motion-message');if(!n){n=document.createElement('div');n.className='motion-message';host.appendChild(n)}n.textContent='';const t=document.createElement('b');t.textContent='Playback Lab';const m=document.createElement('p');m.textContent='Local demo available without a TMDB key.';const a=document.createElement('a');a.className='btn o sm';a.href='/demo';a.textContent='Test The Player';const detail=document.createElement('small');detail.textContent=message;n.append(t,m,a,detail)};
 try{
  const responses=await Promise.all([fetch('/api/discover?type=movie',{cache:'no-store'}),fetch('/api/discover?type=tv',{cache:'no-store'})]);
  if(responses.some(r=>!r.ok))throw new Error('TMDB_DISCOVER_HTTP_'+responses.map(r=>r.status).join('_'));
  const [m,t]=await Promise.all(responses.map(r=>r.json()));
  const all=[];const a=m.items||[],b=t.items||[];
  for(let i=0;all.length<30&&(i<a.length||i<b.length);i++){if(a[i])all.push({...a[i],kind:'MOVIE'});if(b[i])all.push({...b[i],kind:'TV SERIES'})}
  if(!all.length){showMessage('TMDB posters unavailable. Check the TMDB_API_KEY environment variable in Render.');return}
  const lanes=[host.querySelector('.lane-one'),host.querySelector('.lane-two'),host.querySelector('.lane-three')];
  lanes.forEach((lane,laneIndex)=>{
   const track=lane&&lane.querySelector('.poster-track');if(!track)return;
   const picks=all.filter((_,i)=>i%3===laneIndex);if(!picks.length)return;
   const cards=picks.map(x=>`<article class="motion-poster" role="img" aria-label="${esc(x.title)} poster" style="background-image:url('${encodeURI(x.poster||'').replace(/'/g,'%27')}')"><span class="motion-title">${esc(x.title)}<small>${x.kind}</small></span></article>`).join('');
   const sequence=document.createElement('div');sequence.className='poster-sequence';sequence.innerHTML=cards;
   track.replaceChildren(sequence);
   track.style.display='flex';track.style.flexDirection='column';track.style.alignItems='stretch';track.style.width='100%';track.style.gap='0';
  });
  host.classList.add('is-loaded');
  const durations=[44000,51000,47000];
  const state=lanes.map((lane,index)=>({lane,track:lane&&lane.querySelector('.poster-track'),index,distance:0,progress:0,speed:0}));
  let raf=0,last=0,visible=document.visibilityState!=='hidden';
  const measure=()=>{
   state.forEach(s=>{
    const seq=s.track&&s.track.querySelector('.poster-sequence');if(!seq)return;
    const next=seq.getBoundingClientRect().height;
    if(!Number.isFinite(next)||next<=0)return;
    const laneHeight=s.lane?s.lane.clientHeight:0;
    // Always keep enough exact copies to cover the full viewport throughout one cycle.
    const needed=Math.max(2,Math.ceil((laneHeight+next)/next)+1);
    while(s.track.children.length<needed){const copy=seq.cloneNode(true);copy.setAttribute('aria-hidden','true');s.track.appendChild(copy)}
    while(s.track.children.length>needed)s.track.removeChild(s.track.lastElementChild);
    const fraction=s.distance>0?s.progress/s.distance:0;
    s.distance=next;s.progress=(((fraction%1)+1)%1)*next;s.speed=next/(durations[s.index]/1000);
    s.track.style.animation='none';s.track.style.webkitAnimation='none';
    s.track.style.transition='none';s.track.style.willChange='transform';
   });
   paint();
  };
  const paint=()=>{
   state.forEach(s=>{
    if(!s.track||!s.distance)return;
    const y=s.index===1?-s.distance+s.progress:-s.progress;
    s.track.style.transform=`translate3d(0,${y}px,0)`;
   });
  };
  const tick=(now)=>{
   raf=0;if(!visible)return;
   if(!last)last=now;
   const dt=Math.min((now-last)/1000,0.1);last=now;
   state.forEach(s=>{if(s.distance>0)s.progress=(s.progress+s.speed*dt)%s.distance});
   paint();raf=requestAnimationFrame(tick);
  };
  const start=()=>{if(!visible||raf)return;last=0;raf=requestAnimationFrame(tick)};
  const stop=()=>{if(raf)cancelAnimationFrame(raf);raf=0;last=0};
  requestAnimationFrame(()=>requestAnimationFrame(()=>{measure();start()}));
  const resizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(()=>measure()):null;
  if(resizeObserver)state.forEach(s=>{if(s.track){const seq=s.track.querySelector('.poster-sequence');if(seq)resizeObserver.observe(seq);if(s.lane)resizeObserver.observe(s.lane)}});
  document.addEventListener('visibilitychange',()=>{visible=document.visibilityState!=='hidden';if(visible){measure();start()}else stop()});
  window.addEventListener('pageshow',()=>{visible=document.visibilityState!=='hidden';measure();start()});
  window.addEventListener('orientationchange',()=>setTimeout(measure,250),{passive:true});
  window.addEventListener('resize',()=>{clearTimeout(window.__posterLoopMeasure);window.__posterLoopMeasure=setTimeout(measure,120)},{passive:true});
 }catch(e){console.error('Hero poster loop failed:',e);showMessage('Cannot load movie posters right now. Please refresh the page.')}
})();
/* Poster lanes run automatically; click-to-pause controls removed. */
/* library */
let LIB=[];const kindName={movie:'Movie',tv:'TV',anime:'Anime'};
const embedUrl=(it,ep)=>'/embed/'+it.type+'/'+encodeURIComponent(it.id)+(it.type==='tv'?'/'+((ep&&ep.s)||1)+'/'+((ep&&ep.e)||1):it.type==='anime'?'/'+((ep&&ep.e)||1):'')+'?autonext=true&back=false';
function drawLib(){const t=$('lq').value.trim().toLowerCase(),L=LIB.filter(x=>!t||x.title.toLowerCase().includes(t));$('lempty').hidden=!!L.length;$('lempty').textContent=t?'No titles match "'+$('lq').value.trim()+'".':'No titles are available yet.';
 $('lib').innerHTML=L.map((x,i)=>`<button class="poster lp${x.poster?'':' np'}" data-i="${LIB.indexOf(x)}" data-l="${esc([...x.title][0]||'?').toUpperCase()}" aria-label="Play ${esc(x.title)}" style="${x.poster?`background-image:url('${encodeURI(x.poster).replace(/'/g,'%27')}')`:''}"><span>${esc(x.title)}<small>${kindName[x.type]}${x.eps&&x.eps.length?' · '+x.eps.length+' ep':''}</small></span></button>`).join('')}
$('lq').oninput=drawLib;
$('lib').onclick=e=>{const b=e.target.closest('.lp');if(b)openItem(LIB[+b.dataset.i])};
let lastFocus=null;
function openItem(it){lastFocus=document.activeElement;$('modal').hidden=false;$('mx').focus();document.body.style.overflow='hidden';$('mt').textContent=it.title;const eps=it.eps||[];
 $('me').innerHTML=eps.length>1?eps.map((z,k)=>`<button class="chip" data-k="${k}">${it.type==='tv'?'S'+(z.s||1)+' · ':''}E${z.e}</button>`).join(''):'';
 const go=k=>{$('mf').src=embedUrl(it,eps[k]);document.querySelectorAll('#me .chip').forEach((c,j)=>c.classList.toggle('on',j===k))};
 $('me').onclick=e=>{const c=e.target.closest('.chip');if(c)go(+c.dataset.k)};go(0)}
function closeM(){$('modal').hidden=true;$('mf').src='about:blank';document.body.style.overflow='';if(lastFocus&&lastFocus.focus)lastFocus.focus()}
$('mx').onclick=closeM;$('modal').onclick=e=>{if(e.target.id==='modal')closeM()};addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('modal').hidden)closeM()});
$('lib').innerHTML=Array(6).fill('<div class="poster sk"></div>').join('');
fetch('/api/library').then(r=>r.json()).then(d=>{LIB=d.items||[];drawLib()}).catch(()=>{$('lib').innerHTML='';$('lempty').hidden=false;$('lempty').textContent='Could not load the library. Refresh to try again.'});
if('serviceWorker' in navigator){const register=()=>navigator.serviceWorker.register('/sw.js').catch(()=>{});if(document.readyState==='complete')register();else addEventListener('load',register,{once:true})}
show();
