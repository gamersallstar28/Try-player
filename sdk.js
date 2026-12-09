/*! VidPro SDK — embed the player, listen to events, control playback, call the metadata API.
 *
 *   <script src="https://YOURDOMAIN/sdk.js"></script>
 *   const p = VidPro.embed('#player', { type: 'tv', id: 1399, season: 1, episode: 1, color: 'e50914' });
 *   p.on('time', ({ t, d }) => console.log(t, d));
 *   p.episode(1, 2);
 *
 *   const api = VidPro.api();            // uses the host this script was loaded from
 *   api.search('breaking bad').then(console.log);
 */
(function (g) {
  'use strict';
  var script = document.currentScript;
  var ORIGIN = script && script.src ? new URL(script.src).origin : location.origin;

  function query(o, skip) {
    var p = new URLSearchParams();
    Object.keys(o).forEach(function (k) {
      if (skip.indexOf(k) < 0 && o[k] !== undefined && o[k] !== null && o[k] !== '') p.set(k, o[k]);
    });
    var s = p.toString();
    return s ? '?' + s : '';
  }

  /** Build an embed URL. opts: type, id, season, episode + any player parameter (color, autoplay, server, subtitles, ...) */
  function url(o) {
    var host = (o.host || ORIGIN).replace(/\/$/, ''), t = o.type || 'movie';
    var u = host + '/embed/' + t + '/' + encodeURIComponent(o.id);
    if (t === 'tv') u += '/' + (o.season || 1) + '/' + (o.episode || 1);
    else if (t === 'anime') u += '/' + (o.episode || 1);
    return u + query(o, ['host', 'type', 'id', 'season', 'episode', 'width', 'height']);
  }

  /** Create the iframe inside `target` (selector or element) and return a controller. */
  function embed(target, o) {
    var el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) throw new Error('VidPro: target not found');
    if (!o || o.id === undefined) throw new Error('VidPro: "id" is required');
    var host = (o.host || ORIGIN).replace(/\/$/, '');
    var f = document.createElement('iframe');
    f.src = url(o);
    f.allow = 'autoplay; fullscreen; picture-in-picture';
    f.allowFullscreen = true;
    f.style.cssText = 'width:' + (o.width || '100%') + ';height:' + (o.height || '100%') + ';border:0;background:#000';
    el.appendChild(f);

    var handlers = {};
    function emit(name, data) { (handlers[name] || []).slice().forEach(function (fn) { try { fn(data); } catch (e) { console.error(e); } }); }
    function onMsg(e) {
      if (e.source !== f.contentWindow || !e.data || e.data.type !== 'player') return;
      emit(e.data.event, e.data);
      emit('*', e.data);
    }
    g.addEventListener('message', onMsg);
    function cmd(c, extra) {
      if (f.contentWindow) f.contentWindow.postMessage(Object.assign({ type: 'player-cmd', cmd: c }, extra || {}), host);
    }
    var api = {
      iframe: f,
      on: function (n, fn) { (handlers[n] = handlers[n] || []).push(fn); return api; },
      off: function (n, fn) { handlers[n] = (handlers[n] || []).filter(function (x) { return x !== fn; }); return api; },
      play: function () { cmd('play'); }, pause: function () { cmd('pause'); },
      seek: function (s) { cmd('seek', { value: s }); },
      mute: function () { cmd('mute'); }, unmute: function () { cmd('unmute'); },
      volume: function (v) { cmd('volume', { value: v }); },
      speed: function (v) { cmd('speed', { value: v }); },
      next: function () { cmd('next'); },
      episode: function (season, episode) { cmd('episode', { season: season, episode: episode }); },
      server: function (n) { cmd('server', { value: n }); },
      destroy: function () { g.removeEventListener('message', onMsg); f.remove(); handlers = {}; }
    };
    return api;
  }

  /** Metadata / availability API wrapper. */
  function api(host) {
    host = (host || ORIGIN).replace(/\/$/, '');
    function get(path, params) {
      var qs = params ? query(params, []) : '';
      return fetch(host + '/api/v1' + path + qs).then(function (r) {
        return r.json().then(function (j) { if (!r.ok) { var e = new Error(j.error || 'request_failed'); e.status = r.status; throw e; } return j; });
      });
    }
    return {
      status: function () { return get('/status'); },
      search: function (q, type, page) { return get('/search', { q: q, type: type, page: page }); },
      movie: function (id) { return get('/movie/' + encodeURIComponent(id)); },
      tv: function (id) { return get('/tv/' + encodeURIComponent(id)); },
      season: function (id, n) { return get('/tv/' + encodeURIComponent(id) + '/season/' + n); },
      availability: function (type, id, season, episode) { return get('/availability/' + type + '/' + encodeURIComponent(id), { season: season, episode: episode }); },
      embedUrl: function (type, id, season, episode, params) {
        var p = '/embed/' + type + '/' + encodeURIComponent(id) + (season ? '/' + season : '') + (episode ? '/' + episode : '');
        return get(p, params);
      }
    };
  }

  g.VidPro = { embed: embed, url: url, api: api, origin: ORIGIN };
  g.PlayerHub = g.VidPro; // backward-compatible alias for old embeds
})(window);
