export function lifecycle(){
 const abort=new AbortController(),timers=new Set(),intervals=new Set(),frames=new Set(),cleanups=[];let active=true;
 return {get active(){return active},
  on(target,event,fn,opts={}){target.addEventListener(event,fn,{...(typeof opts==='boolean'?{capture:opts}:opts),signal:abort.signal})},
  timeout(fn,ms){const id=window.setTimeout(()=>{timers.delete(id);if(active)fn()},ms);timers.add(id);return id},
  interval(fn,ms){const id=window.setInterval(()=>{if(active)fn()},ms);intervals.add(id);return id},
  frame(fn){const id=window.requestAnimationFrame(t=>{frames.delete(id);if(active)fn(t)});frames.add(id);return id},
  fetch(url,opts={}){return window.fetch(url,{...opts,signal:abort.signal})},
  add(fn){cleanups.push(fn)},
  dispose(){if(!active)return;active=false;abort.abort();timers.forEach(id=>window.clearTimeout(id));intervals.forEach(id=>window.clearInterval(id));frames.forEach(id=>window.cancelAnimationFrame(id));cleanups.reverse().forEach(fn=>{try{fn()}catch{}})}
 };
}
