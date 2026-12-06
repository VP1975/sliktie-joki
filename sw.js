importScripts('puck-index.js?v=44', 'puck-corrections.js?v=46', 'puck-pronunciation.js?v=47', 'puck-revision48.js?v=48', 'puck-revision49.js?v=49', 'puck-revision50.js?v=50', 'puck-revision51.js?v=51', 'puck-revision52.js?v=52', 'puck-revision53.js?v=53', 'puck-revision54.js?v=54', 'puck-revision55.js?v=55', 'puck-revision56.js?v=56', 'puck-revision57.js?v=57', 'puck-revision58.js?v=58');
const CACHE = 'sliktie-joki-v27';
const VOICE_CACHE = 'sliktie-joki-voice-44';
const SCOPE = new URL(self.registration.scope);
const VOICE_PATH = new URL('tts-puck-44/', SCOPE).pathname;
const ASSETS = [
  '', 'index.html', 'style.css?v=44', 'app.js?v=57', 'jokes-data.js?v=58',
  'read-aloud-data.js?v=58', 'puck-index.js?v=44', 'puck-corrections.js?v=46', 'puck-pronunciation.js?v=47',
  'puck-revision48.js?v=48', 'puck-revision49.js?v=49', 'puck-revision50.js?v=50', 'puck-revision51.js?v=51', 'puck-revision52.js?v=52', 'puck-revision53.js?v=53', 'puck-revision54.js?v=54', 'puck-revision55.js?v=55', 'puck-revision56.js?v=56', 'puck-revision57.js?v=57', 'puck-revision58.js?v=58', 'pwa-voice.js?v=58', 'html2canvas-1.4.1.min.js',
  'manifest.json', 'icon-192.png', 'icon-512.png',
  'sounds/joke_reveal.mp3', 'sounds/sound_1_sparkle.mp3', 'sounds/sound_2_click.mp3',
  'sounds/sound_2_rimshot.mp3', 'sounds/sound_2_typewriter.mp3', 'sounds/sound_3_boing.mp3',
  'sounds/sound_3_chime.mp3', 'sounds/sound_3_laser.mp3', 'sounds/sound_3_rise.mp3',
  'sounds/sound_4_ding.mp3', 'sounds/sound_4_drum.mp3', 'sounds/sound_4_pop.mp3',
  'sounds/sound_5_whoosh.mp3'
].map(path => new Request(new URL(path, SCOPE), {cache:'reload'}));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => /^sliktie-joki-v\d+$/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

function audioResponse(blob, range) {
  const headers = {'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(blob.size)};
  if (!range) return new Response(blob,{headers});
  const match = /^bytes=(\d*)-(\d*)$/i.exec(range);
  const invalid = () => new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
  if (!match || (!match[1] && !match[2])) return invalid();
  const start = match[1] ? Number(match[1]) : Math.max(0, blob.size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]),blob.size-1) : blob.size-1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= blob.size || start > end) return invalid();
  headers['Content-Length'] = String(end-start+1);
  headers['Content-Range'] = 'bytes '+start+'-'+end+'/'+blob.size;
  return new Response(blob.slice(start,end+1),{status:206,headers});
}

async function serveVoice(request, url, item) {
  const [pack, start, size] = item;
  const revision58 = pack === -11;
  const revision57 = pack === -10;
  const revision56 = pack === -9;
  const revision55 = pack === -8;
  const revision54 = pack === -7;
  const revision53 = pack === -6;
  const revision52 = pack === -5;
  const revision51 = pack === -4;
  const revision50 = pack === -3;
  const revision49 = pack === -2;
  const revision48 = pack === -1;
  const latest = pack >= 5;
  const corrected = pack === 4;
  const packName = revision58 ? 'puck58-audio.mp3' : revision57 ? 'puck57-audio.mp3' : revision56 ? 'puck56-audio.mp3' : revision55 ? 'puck55-pron.mp3' : revision54 ? 'puck54-pron.mp3' : revision53 ? 'puck53-pauses.mp3' : revision52 ? 'puck52-pron.mp3' : revision51 ? 'puck51-pron.mp3' : revision50 ? 'puck50-pron.mp3' : revision49 ? 'puck49-pron.mp3' : revision48 ? 'puck48-pron.mp3' : latest ? PUCK_PRONUNCIATION_PACKS[pack-5][0] : corrected ? 'puck46-full.mp3' : 'puck44-'+pack+'.mp3';
  const packSize = revision58 ? PUCK_REV58_SIZE : revision57 ? PUCK_REV57_SIZE : revision56 ? PUCK_REV56_SIZE : revision55 ? PUCK_REV55_SIZE : revision54 ? PUCK_REV54_SIZE : revision53 ? PUCK_REV53_SIZE : revision52 ? PUCK_REV52_SIZE : revision51 ? PUCK_REV51_SIZE : revision50 ? PUCK_REV50_SIZE : revision49 ? PUCK_REV49_SIZE : revision48 ? PUCK_REV48_SIZE : latest ? PUCK_PRONUNCIATION_PACKS[pack-5][1] : corrected ? PUCK_CORRECTIONS_SIZE : PUCK_PACK_SIZES[pack];
  const packUrl = new URL(packName,SCOPE).href;
  const clipKey = new URL(url.pathname, SCOPE);
  if (revision58 || revision57 || revision56 || revision55 || revision54 || revision53 || revision52 || revision51 || revision50 || revision49 || revision48 || latest || corrected) clipKey.searchParams.set('rev', revision58 ? '58' : revision57 ? '57' : revision56 ? '56' : revision55 ? '55' : revision54 ? '54' : revision53 ? '53' : revision52 ? '52' : revision51 ? '51' : revision50 ? '50' : revision49 ? '49' : revision48 ? '48' : latest ? '47' : '46');
  const range = request.headers.get('Range');
  let cache, stored, full;
  try {
    cache = await caches.open(VOICE_CACHE);
    stored = await cache.match(clipKey.href);
    if (!stored) full = await cache.match(packUrl);
  } catch (_) {}
  if (stored) return audioResponse(await stored.blob(),range);
  if (full) return audioResponse((await full.blob()).slice(start,start+size),range);
  try {
    const end = start+size-1;
    const response = await fetch(packUrl,{headers:{Range:'bytes='+start+'-'+end},signal:request.signal});
    let data;
    if (response.status === 206 && response.headers.get('Content-Range') === 'bytes '+start+'-'+end+'/'+packSize) {
      data = await response.blob();
    } else if (response.status === 200) {
      // Some static servers ignore Range. Accept only a complete pack of the expected size.
      const file = await response.blob();
      if (file.size !== packSize) throw new Error('Audio pack length');
      data = file.slice(start,start+size);
      if (cache) try { await cache.put(packUrl,audioResponse(file)); } catch (_) {}
    } else throw new Error('Audio pack response');
    if (data.size !== size) throw new Error('MP3 segment length');
    if (cache && response.status === 206) try { await cache.put(clipKey.href,audioResponse(data)); } catch (_) {}
    return audioResponse(data,range);
  } catch (_) { return new Response(null,{status:503}); }
}

async function serveApp(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request,{ignoreSearch:request.mode === 'navigate'});
  if (cached) return cached;
  try { return await fetch(request); }
  catch (_) {
    if (request.mode === 'navigate') return await cache.match(new URL('index.html',SCOPE));
    return new Response(null,{status:503});
  }
}

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  // Contact submissions and navigation outside this app retain their normal behavior.
  if (req.method !== 'GET' || url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
  const match = url.pathname.startsWith(VOICE_PATH) && /^(\d+|sample)\.mp3$/.exec(url.pathname.slice(VOICE_PATH.length));
  if (match && Object.prototype.hasOwnProperty.call(PUCK_INDEX,match[1])) {
    event.respondWith(serveVoice(req,url,(PUCK_REV58[match[1]] && [-11, ...PUCK_REV58[match[1]]]) || (PUCK_REV57[match[1]] && [-10, ...PUCK_REV57[match[1]]]) || (PUCK_REV56[match[1]] && [-9, ...PUCK_REV56[match[1]]]) || (PUCK_REV55[match[1]] && [-8, ...PUCK_REV55[match[1]]]) || (PUCK_REV54[match[1]] && [-7, ...PUCK_REV54[match[1]]]) || (PUCK_REV53[match[1]] && [-6, ...PUCK_REV53[match[1]]]) || (PUCK_REV52[match[1]] && [-5, ...PUCK_REV52[match[1]]]) || (PUCK_REV51[match[1]] && [-4, ...PUCK_REV51[match[1]]]) || (PUCK_REV50[match[1]] && [-3, ...PUCK_REV50[match[1]]]) || (PUCK_REV49[match[1]] && [-2, ...PUCK_REV49[match[1]]]) || (PUCK_REV48[match[1]] && [-1, ...PUCK_REV48[match[1]]]) || PUCK_PRONUNCIATION[match[1]] || PUCK_CORRECTIONS[match[1]] || PUCK_INDEX[match[1]]));
  } else if (req.mode === 'navigate' || ASSETS.some(asset => asset.url === url.href)) {
    event.respondWith(serveApp(req));
  }
});
