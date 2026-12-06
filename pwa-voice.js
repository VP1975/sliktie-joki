/* global READ_ALOUD_DATA, JOKES_DATA, LS, showToast, html2canvas, PUCK_PACK_SIZES, PUCK_CORRECTIONS_SIZE, PUCK_CORRECTIONS, PUCK_PRONUNCIATION_PACKS, PUCK_PRONUNCIATION, PUCK_REV48, PUCK_REV48_SIZE, PUCK_REV49, PUCK_REV49_SIZE, PUCK_REV50, PUCK_REV50_SIZE, PUCK_REV51, PUCK_REV51_SIZE, PUCK_REV52, PUCK_REV52_SIZE, PUCK_REV53, PUCK_REV53_SIZE, PUCK_REV54, PUCK_REV54_SIZE, PUCK_REV55, PUCK_REV55_SIZE, PUCK_REV56, PUCK_REV56_SIZE, PUCK_REV57, PUCK_REV57_SIZE, PUCK_REV58, PUCK_REV58_SIZE */
'use strict';

const PwaVoice = (() => {
  const levels = [100, 85];
  const normalizeRate = value => {
    const n = typeof value === 'number' || typeof value === 'string' ? Number(value) : NaN;
    return n === 85 || [90, 80, 70, 60].includes(n) ? 85 : 100;
  };
  const base = new URL('tts-puck-44/', document.baseURI);
  const cacheName = 'sliktie-joki-voice-44';
  const completeMarker = new URL('complete-58', base).href;
  const previousMarkers = ['complete-57', 'complete-56', 'complete-55', 'complete-54', 'complete-53', 'complete-52', 'complete-51', 'complete-50', 'complete-49', 'complete-48', 'complete-47', 'complete-46', 'complete'].map(name => new URL(name,base).href);
  const packages = PUCK_PACK_SIZES.map((size,i) => ['puck44-' + i + '.mp3',size]);
  packages.push(['puck46-full.mp3',PUCK_CORRECTIONS_SIZE], ...PUCK_PRONUNCIATION_PACKS, ['puck48-pron.mp3', PUCK_REV48_SIZE], ['puck49-pron.mp3', PUCK_REV49_SIZE], ['puck50-pron.mp3', PUCK_REV50_SIZE], ['puck51-pron.mp3', PUCK_REV51_SIZE], ['puck52-pron.mp3', PUCK_REV52_SIZE], ['puck53-pauses.mp3', PUCK_REV53_SIZE], ['puck54-pron.mp3', PUCK_REV54_SIZE], ['puck55-pron.mp3', PUCK_REV55_SIZE], ['puck56-audio.mp3', PUCK_REV56_SIZE], ['puck57-audio.mp3', PUCK_REV57_SIZE], ['puck58-audio.mp3', PUCK_REV58_SIZE]);
  const packageUrl = name => new URL('../' + name,base).href;
  const rateKey = 'tts_rate_percent';
  const voiceKey = 'tts_voice_web';
  const byId = id => document.getElementById(id);
  const sample = 'sample';
  let active = null;
  let shareState = null;
  let saving = false;
  let download = null;
  let lastFocus;
  let rate = 100;
  let voice = 'puck';

  function audioUrl(id) {
    const url = new URL(id + '.mp3', base);
    if (PUCK_REV58[id]) url.searchParams.set('rev', '58');
    else if (PUCK_REV57[id]) url.searchParams.set('rev', '57');
    else if (PUCK_REV56[id]) url.searchParams.set('rev', '56');
    else if (PUCK_REV55[id]) url.searchParams.set('rev', '55');
    else if (PUCK_REV54[id]) url.searchParams.set('rev', '54');
    else if (PUCK_REV53[id]) url.searchParams.set('rev', '53');
    else if (PUCK_REV52[id]) url.searchParams.set('rev', '52');
    else if (PUCK_REV51[id]) url.searchParams.set('rev', '51');
    else if (PUCK_REV50[id]) url.searchParams.set('rev', '50');
    else if (PUCK_REV49[id]) url.searchParams.set('rev', '49');
    else if (PUCK_REV48[id]) url.searchParams.set('rev', '48');
    else if (PUCK_PRONUNCIATION[id]) url.searchParams.set('rev', '47');
    else if (PUCK_CORRECTIONS[id]) url.searchParams.set('rev', '46');
    return url.href;
  }

  function voices() {
    return window.speechSynthesis ? window.speechSynthesis.getVoices().filter(v => /^lv(?:[-_]|$)/i.test(v.lang)) : [];
  }

  function syncVoiceOptions() {
    const select = byId('tts-voice');
    const current = voices();
    select.length = 2;
    current.forEach(v => select.add(new Option(v.name + (v.localService ? ' · bezsaistē' : ''), 'voice:' + v.voiceURI)));
    if (!Array.from(select.options).some(o => o.value === voice)) select.add(new Option('Saglabātā balss nav pieejama — izmanto Puck', voice));
    select.value = voice;
  }

  function updateLabels() {
    const button = byId('btn-tts');
    const testing = active && active.id === sample;
    button.textContent = active && !testing ? 'Aptur lasīšanu' : 'Nolasi man skaļi!';
    button.classList.toggle('reading', Boolean(active && !testing));
    byId('tts-preview').textContent = testing ? 'Apturēt paraugu' : 'Noklausīties paraugu';
  }

  function stop() {
    const prior = active;
    active = null;
    if (prior && prior.audio) {
      prior.audio.pause();
      prior.audio.removeAttribute('src');
      prior.audio.load();
    }
    if (prior && prior.browser && window.speechSynthesis) window.speechSynthesis.cancel();
    updateLabels();
  }

  function playBrowser(job) {
    const available = voices();
    const selected = voice.startsWith('voice:') ? available.find(v => 'voice:' + v.voiceURI === voice) : available.find(v => v.localService) || available[0];
    if (!selected || !window.SpeechSynthesisUtterance || !READ_ALOUD_DATA[job.id]) return false;
    const u = new SpeechSynthesisUtterance(READ_ALOUD_DATA[job.id]);
    u.lang = selected.lang;
    u.voice = selected;
    u.rate = rate / 100;
    u.onend = () => { if (active === job) stop(); };
    u.onerror = () => {
      if (active !== job) return;
      if (job.preferBrowser) playPuck(job);
      else { stop(); showToast('Balss nav pieejama. Bezsaistē vispirms lejupielādē Puck ierakstus.'); }
    };
    job.browser = true;
    try { window.speechSynthesis.speak(u); return true; }
    catch (_) { job.browser = false; return false; }
  }

  function playPuck(job) {
    job.browser = false;
    if (!navigator.serviceWorker || !navigator.serviceWorker.controller) {
      if (!job.preferBrowser && playBrowser(job)) return;
      stop();
      showToast('Puck vēl tiek sagatavots. Mēģini vēlreiz pēc brīža.');
      return;
    }
    const a = new Audio(audioUrl(job.id));
    job.audio = a;
    const onError = () => {
      if (active !== job || job.audio !== a) return;
      job.audio = null;
      a.pause();
      a.removeAttribute('src');
      a.load();
      if (!job.preferBrowser && playBrowser(job)) return;
      stop();
      showToast('Puck ieraksts nav pieejams. Pieslēdz internetu vai lejupielādē audio iestatījumos.');
    };
    a.preload = 'auto';
    a.preservesPitch = true;
    if ('webkitPreservesPitch' in a) a.webkitPreservesPitch = true;
    a.defaultPlaybackRate = rate / 100;
    a.playbackRate = rate / 100;
    a.addEventListener('ended', () => { if (active === job) stop(); }, { once: true });
    a.addEventListener('error', onError, { once: true });
    try {
      const play = a.play();
      if (play) play.catch(onError);
    } catch (_) { onError(); }
  }

  function toggle(id) {
    if (!Object.prototype.hasOwnProperty.call(READ_ALOUD_DATA, id)) return;
    if (active && active.id === id) return stop();
    stop();
    const job = {id, preferBrowser: voice !== 'puck'};
    active = job;
    updateLabels();
    if (!job.preferBrowser || !playBrowser(job)) playPuck(job);
  }

  async function renderOffline() {
    const btn = byId('tts-offline');
    const status = byId('tts-offline-status');
    if (!window.caches || !navigator.serviceWorker) {
      btn.disabled = true;
      status.textContent = 'Šis pārlūks neatbalsta balss ierakstu saglabāšanu bezsaistē.';
      return;
    }
    if (saving) return;
    const cache = await caches.open(cacheName);
    const ready = Boolean(await cache.match(completeMarker));
    const needsUpdate = !ready && (await Promise.all(previousMarkers.map(url => cache.match(url)))).some(Boolean);
    const missing = (await Promise.all(packages.map(async ([name,size]) => (await cache.match(packageUrl(name))) ? 0 : size))).reduce((a,b) => a+b,0);
    const mb = Math.ceil(missing / 1000000);
    if (saving) return;
    btn.textContent = ready ? 'Pārbaudīt bezsaistes audio' : (needsUpdate ? 'Atjaunināt Puck audio bezsaistē' : 'Lejupielādēt Puck audio bezsaistē');
    status.textContent = ready ? 'Visi Puck ieraksti saglabāti šajā pārlūkā.' : 'Aptuveni ' + mb + ' MB. Lejupielādē vienreiz, vēlams Wi‑Fi tīklā.';
  }

  async function saveOffline() {
    if (saving) { if (download) download.abort(); return; }
    if (!navigator.serviceWorker.controller) {
      showToast('Bezsaistes režīms vēl tiek sagatavots. Mēģini pēc brīža.');
      return;
    }
    const btn = byId('tts-offline');
    const status = byId('tts-offline-status');
    const controller = new AbortController();
    const total = packages.reduce((n,[,size]) => n+size,0);
    let done = 0;
    saving = true;
    download = controller;
    btn.textContent = 'Apturēt lejupielādi';
    status.textContent = 'Saglabāti 0 / ' + (total / 1000000).toFixed(1) + ' MB.';
    try {
      const cache = await caches.open(cacheName);
      await cache.delete(completeMarker);
      for (const [name,size] of packages) {
        const url = packageUrl(name);
        const cached = await cache.match(url);
        if (!cached) {
          const response = await fetch(url,{signal:controller.signal});
          if (response.status !== 200) throw new Error('Audio pack unavailable');
          const data = await response.blob();
          if (data.size !== size) throw new Error('Audio pack incomplete');
          await cache.put(url,new Response(data,{headers:{'Content-Type':'audio/mpeg'}}));
        }
        if (controller.signal.aborted) { showToast('Lejupielāde apturēta.'); return; }
        done += size;
        status.textContent = 'Saglabāti ' + (done / 1000000).toFixed(1) + ' / ' + (total / 1000000).toFixed(1) + ' MB.';
      }
      await cache.put(completeMarker,new Response('complete'));
      showToast('Puck audio pieejams bezsaistē.');
    } catch (_) { showToast(controller.signal.aborted ? 'Lejupielāde apturēta.' : 'Lejupielāde pārtrūka. Atkārtojot turpināsies no saglabātā.'); }
    finally { saving = false; download = null; renderOffline().catch(() => {}); }
  }

  function shareOpen(joke) {
    if (!joke) return;
    lastFocus = document.activeElement;
    shareState = {joke, file:null, busy:false};
    byId('share-format').hidden = false;
    byId('share-progress').textContent = '';
    byId('share-file-actions').hidden = true;
    const modal = byId('share-modal');
    modal.classList.add('open');
    if ('inert' in byId('app')) byId('app').inert = true;
    byId('share-text').focus();
  }

  function shareClose() {
    shareState = null;
    byId('share-modal').classList.remove('open');
    if ('inert' in byId('app')) byId('app').inert = false;
    if (lastFocus) lastFocus.focus();
  }

  async function shareText() {
    if (!shareState) return;
    const joke = shareState.joke;
    const text = 'Joks #' + joke.id + '\n' + joke.text + '\n\n— Sliktie joki 30+';
    if (navigator.share) {
      try { await navigator.share({title:'Sliktais joks',text}); shareClose(); return; }
      catch (err) { if (err.name === 'AbortError') return; }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(text);
      else {
        const temp = document.createElement('textarea');
        temp.value = text;
        byId('share-modal').appendChild(temp);
        temp.select();
        const copied = document.execCommand('copy');
        temp.remove();
        if (!copied) throw new Error('clipboard');
      }
      shareClose();
      showToast('Nokopēts!');
    } catch (_) { showToast('Neizdevās nokopēt tekstu.'); }
  }

  async function imageBlob() {
    const card = byId('joke-card');
    const width = card.getBoundingClientRect().width;
    const canvas = await html2canvas(card, {
      backgroundColor: getComputedStyle(document.body).backgroundColor,
      scale: Math.min(window.devicePixelRatio || 1, 2), logging: false,
      onclone: doc => {
        const clonedCard = doc.getElementById('joke-card');
        const text = doc.getElementById('joke-scroll');
        doc.getElementById('card-actions').remove();
        // Capture an unconstrained card, not the visible portion of a scrolling screen.
        doc.body.appendChild(clonedCard);
        Object.assign(clonedCard.style, {
          position: 'absolute', top: '0', left: '0', width: width + 'px', height: 'auto',
          maxHeight: 'none', margin: '0', paddingBottom: '20px',
          animation: 'none', transition: 'none', opacity: '1', transform: 'none'
        });
        Object.assign(text.style, {flex: 'none', height: 'auto', maxHeight: 'none', overflow: 'visible'});
        text.scrollTop = 0;
        doc.getElementById('joke-text').style.overflowWrap = 'break-word';
      }
    });
    return new Promise((resolve,reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG')), 'image/png'));
  }

  async function prepareFile(kind) {
    const job = shareState;
    if (!job || job.busy) return;
    job.busy = true;
    byId('share-progress').textContent = 'Sagatavo failu…';
    try {
      let blob;
      if (kind === 'audio') {
        const res = await fetch(audioUrl(job.joke.id));
        if (!res.ok || !/^audio\/(?:mpeg|mp3)/i.test(res.headers.get('Content-Type') || '')) throw new Error('MP3');
        blob = await res.blob();
      } else blob = await imageBlob();
      if (shareState !== job) return;
      const name = 'Sliktie-joki-' + job.joke.id + (kind === 'audio' ? '.mp3' : '.png');
      const type = kind === 'audio' ? 'audio/mpeg' : 'image/png';
      let file;
      if (typeof File === 'function') file = new File([blob],name,{type});
      job.file = {blob,name,file};
      let supported = false;
      try { supported = !!(file && navigator.share && navigator.canShare && navigator.canShare({files:[file]})); } catch (_) {}
      byId('share-file-native').hidden = !supported;
      byId('share-progress').textContent = kind === 'audio' ? 'MP3 sagatavots oriģinālajā ātrumā.' : 'Kartītes attēls sagatavots.';
      byId('share-format').hidden = true;
      byId('share-file-actions').hidden = false;
      byId(supported ? 'share-file-native' : 'share-file-save').focus();
    } catch (_) { if (shareState === job) byId('share-progress').textContent = 'Failu neizdevās sagatavot. Pārbaudi savienojumu un mēģini vēlreiz.'; }
    finally { job.busy = false; }
  }

  function saveFile() {
    if (!shareState || !shareState.file) return;
    const {blob,name} = shareState.file;
    const a = document.createElement('a');
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    shareClose();
  }

  async function shareFile() {
    const job = shareState;
    if (!job || !job.file || !job.file.file) return;
    try { await navigator.share({title:'Sliktie joki 30+',files:[job.file.file]}); if (shareState === job) shareClose(); }
    catch (err) { if (shareState === job && err.name !== 'AbortError') byId('share-progress').textContent = 'Pārlūks nevar kopīgot failu. Izvēlies «Lejupielādēt failu».'; }
  }

  function init() {
    const preferred = LS.get(rateKey);
    rate = normalizeRate(preferred);
    if (preferred !== rate) LS.set(rateKey, rate);
    const storedVoice = LS.get(voiceKey);
    voice = typeof storedVoice === 'string' && (storedVoice === 'browser' || storedVoice.startsWith('voice:')) ? storedVoice : 'puck';
    byId('tts-rate').value = rate;
    byId('tts-rate').addEventListener('change', e => { stop(); rate = normalizeRate(e.target.value); byId('tts-rate').value = rate; LS.set(rateKey, rate); });
    byId('tts-voice').addEventListener('change', e => { stop(); voice=e.target.value; LS.set(voiceKey, voice); });
    syncVoiceOptions();
    if (window.speechSynthesis && window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener('voiceschanged', syncVoiceOptions);
    updateLabels();
    byId('tts-preview').addEventListener('click', () => toggle(sample));
    byId('tts-offline').addEventListener('click', saveOffline);
    byId('share-cancel').addEventListener('click', shareClose);
    byId('share-text').addEventListener('click', shareText);
    byId('share-audio').addEventListener('click', () => prepareFile('audio'));
    byId('share-image').addEventListener('click', () => prepareFile('image'));
    byId('share-file-native').addEventListener('click', shareFile);
    byId('share-file-save').addEventListener('click', saveFile);
    byId('share-modal').addEventListener('click', e => { if (e.target.id === 'share-modal') shareClose(); });
    byId('share-modal').addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); shareClose(); }
      if (e.key !== 'Tab') return;
      const buttons = Array.from(byId('share-modal').querySelectorAll('button')).filter(b => b.getClientRects().length && !b.disabled);
      const first = buttons[0], last = buttons[buttons.length-1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  return {init, stop, toggle, shareOpen, renderOffline};
})();
