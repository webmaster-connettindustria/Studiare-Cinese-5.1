/* 字帖 · Quaderno di cinese — logica applicativa.
   Dipende da: hanzi-writer.min.js, vocabolario.js (window.VOCAB) */
'use strict';
const V = window.VOCAB, CORPUS = V.corpus, CHARS = V.chars, SNAMES = V.names, MNEM = V.mnem;
const $ = id => document.getElementById(id);
const isHan = c => /[\u4e00-\u9fff]/.test(c);
const today = () => new Date().toISOString().slice(0, 10);
const APP_VERSION = 'v5.1';
const STICKERS = ['⭐','🌈','🎈','🍭','🐼','🦄','🌸','🚀','🐳','🍉','🎨','🐝'];
const STROKE_TIP = {
  '横':'da sinistra a destra','竖':'dall\u2019alto verso il basso','撇':'dall\u2019alto a destra verso il basso a sinistra',
  '捺':'dall\u2019alto a sinistra verso il basso a destra','点':'un colpo breve verso il basso a destra',
  '竖钩':'giù e poi un gancio a sinistra','竖弯钩':'giù, curva a destra e gancio in alto',
  '横折':'orizzontale, poi si piega verso il basso','横折钩':'orizzontale, piega giù e gancio',
  '横折弯钩':'orizzontale, giù, curva a destra e gancio','横撇':'orizzontale, poi giù a sinistra'
};
const TRACKS = {
  full:{n:'Cinese + italiano + pinyin', cn:1, py:1, it:1, audio:0},
  it:  {n:'Solo italiano',              cn:0, py:0, it:1, audio:0},
  itpy:{n:'Italiano + pinyin',          cn:0, py:1, it:1, audio:0},
  zh:  {n:'Solo cinese',                cn:1, py:0, it:0, audio:0},
  audio:{n:'Solo parlato',              cn:0, py:0, it:0, audio:1}
};
const DEFAULT_USERS = [
  { id:'ding', name:'丁丁', sub:'papà', kid:false, emoji:'' },
  { id:'anji', name:'安吉', sub:'',     kid:true,  emoji:'' }
];
let USERS = DEFAULT_USERS.slice();
const U = id => USERS.find(u => u.id === id) || DEFAULT_USERS[0];
function defPrefs(kid){
  return kid
    ? { track:'audio', outline:true,  strict:false, mode:'copy', art:true, layout:'big', mask:false,
        lessons:['A1','A2','A3','A4','A5','A6','A7','A8','A9','A10'], kinds:['char','word'] }
    : { track:'full',  outline:true,  strict:true,  mode:'copy', art:false, layout:'big', mask:false,
        lessons:['A1','A2','A3','A4','A5','A6','A7','A8','A9','A10'], kinds:['char','word','text','pattern'] };
}
const AV = {
  ding:'<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#BFE2FF"/><path d="M50 92c0-16 10-22 24-24H26c14 2 24 8 24 24z" fill="#3BA3F0"/><circle cx="50" cy="46" r="24" fill="#F6B98A"/><path d="M26 42c0-16 11-24 24-24s24 8 24 24c-6-6-14-8-24-8s-18 2-24 8z" fill="#4A3A32"/><path d="M32 64c6 12 30 12 36 0-4 10-32 10-36 0z" fill="#4A3A32"/><g fill="#23212B"><circle cx="41" cy="46" r="3"/><circle cx="59" cy="46" r="3"/></g><g fill="none" stroke="#23212B" stroke-width="2.5"><circle cx="41" cy="46" r="9"/><circle cx="59" cy="46" r="9"/><path d="M50 46h0"/></g></svg>',
  anji:'<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#FFD7E8"/><path d="M50 92c0-15 11-21 25-23H25c14 2 25 8 25 23z" fill="#FF6FA5"/><circle cx="22" cy="44" r="11" fill="#4A3A32"/><circle cx="78" cy="44" r="11" fill="#4A3A32"/><circle cx="50" cy="46" r="24" fill="#F9CBA7"/><path d="M26 40c2-14 12-22 24-22s22 8 24 22c-8-8-16-10-24-10s-16 2-24 10z" fill="#4A3A32"/><g fill="#23212B"><circle cx="41" cy="47" r="3.4"/><circle cx="59" cy="47" r="3.4"/></g><circle cx="39" cy="45.5" r="1.2" fill="#fff"/><circle cx="57" cy="45.5" r="1.2" fill="#fff"/><path d="M44 58q6 6 12 0" stroke="#C0392B" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#FFC93C"><circle cx="70" cy="22" r="6"/><circle cx="80" cy="28" r="6"/><circle cx="70" cy="34" r="6"/><circle cx="60" cy="28" r="6"/><circle cx="70" cy="28" r="4.5" fill="#FF8A3D"/></g></svg>'
};
const TINTS = ['#EAF4FF','#FFEDF5','#EAFBF0','#FFF6E0','#F1ECFF','#E8FAFA'];

/* ---------------- memoria (3 livelli) ---------------- */
let STORAGE_OK = true;
const DB = {
  async get(k){
    try{ if(window.storage){ const r = await window.storage.get(k); if(r && r.value) return r.value; } }catch(e){}
    try{ return localStorage.getItem(k); }catch(e){ STORAGE_OK = false; return null; }
  },
  async set(k, v){
    try{ if(window.storage){ await window.storage.set(k, v); return true; } }catch(e){}
    try{ localStorage.setItem(k, v); return true; }catch(e){ STORAGE_OK = false; return false; }
  },
  async del(k){
    try{ if(window.storage){ await window.storage.delete(k); } }catch(e){}
    try{ localStorage.removeItem(k); }catch(e){}
  }
};
function blankStats(id){
  return { day: today(), done:0, clean:0, ok:0, bad:0, weak:{}, stickers:[],
           cups:0, tot:{done:0, clean:0, ok:0, bad:0, items:0, cups:0}, pref: defPrefs(U(id).kid) };
}
const MEM = { avatar:{} };
async function loadAll(){
  try{ const raw = await DB.get('zt3:users'); if(raw){ const l = JSON.parse(raw); if(Array.isArray(l) && l.length) USERS = l; } }catch(e){}
  for(const id of USERS.map(u => u.id)){
    let s = blankStats(id);
    try{ const raw = await DB.get('zt2:p:' + id); if(raw){ const p = JSON.parse(raw);
      s = Object.assign(s, p); s.pref = Object.assign(blankStats(id).pref, p.pref || {});
      s.tot = Object.assign({done:0,clean:0,ok:0,bad:0,items:0,cups:0}, p.tot || {}); } }catch(e){}
    if(s.day !== today()){ s.day = today(); s.done = 0; s.clean = 0; s.ok = 0; s.bad = 0; s.cups = 0; }
    MEM[id] = s;
    MEM.avatar[id] = await DB.get('zt2:av:' + id);
  }
  await SYNC.load(DB);
  const probe = await DB.set('zt2:probe', '1');
  if(!probe) STORAGE_OK = false;
}
let saveT;
function save(){
  clearTimeout(saveT);
  saveT = setTimeout(() => { for(const id of USERS.map(u => u.id)) if(MEM[id]) DB.set('zt2:p:' + id, JSON.stringify(MEM[id])); }, 400);
}

async function saveUsers(){ await DB.set('zt3:users', JSON.stringify(USERS)); }

/* ---------------- stato ---------------- */
const S = { who:'ding', deck:[], di:0, item:null, ci:0, si:0,
            charMiss:0, charHint:0, itemMiss:0, itemHint:0, itemSkip:0, t0:0, busy:false };
const me = () => MEM[S.who];
const pref = () => me().pref;

/* ---------------- voce ---------------- */
const TTS = { voices:[], zh:null, ready:false };
function pickVoice(){
  try{ TTS.voices = speechSynthesis.getVoices() || []; }catch(e){ TTS.voices = []; }
  TTS.zh = TTS.voices.find(v => /^zh([-_]CN)?$/i.test(v.lang)) ||
           TTS.voices.find(v => /^zh/i.test(v.lang)) || null;
  TTS.ready = !!TTS.zh;
}
function speak(text, rate){
  if(!('speechSynthesis' in window) || !TTS.zh) return false;
  try{
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = TTS.zh; u.lang = TTS.zh.lang; u.rate = rate || (S.who === 'anji' ? 0.75 : 0.9);
    speechSynthesis.speak(u); return true;
  }catch(e){ return false; }
}
function spellOut(text){
  if(!TTS.zh) return;
  const chs = [...text].filter(isHan);
  speechSynthesis.cancel();
  chs.forEach((c, i) => { const u = new SpeechSynthesisUtterance(c);
    u.voice = TTS.zh; u.lang = TTS.zh.lang; u.rate = 0.6; setTimeout(()=>speechSynthesis.speak(u), i*40); });
}

/* ---------------- foglio ---------------- */
let SZ = 340, W = null;
function targetSize(){
  const vw = Math.min(window.innerWidth, document.documentElement.clientWidth), vh = window.innerHeight;
  if(vw < 880) return Math.round(Math.max(240, Math.min(430, vw - 34, vh - 250)));
  return Math.round(Math.max(250, Math.min(410, vw - 460, vh - 260)));
}
function sizePaper(){
  SZ = targetSize();
  const p = $('paper'); p.style.width = SZ + 'px'; p.style.height = SZ + 'px';
  const g = $('grid'); g.setAttribute('width', SZ); g.setAttribute('height', SZ);
  g.innerHTML =
    '<g stroke="#E3A79E" stroke-dasharray="7 6" stroke-width="1.5">' +
    `<line x1="${SZ/2}" y1="0" x2="${SZ/2}" y2="${SZ}"/><line x1="0" y1="${SZ/2}" x2="${SZ}" y2="${SZ/2}"/></g>` +
    '<g stroke="#EBC4BC" stroke-dasharray="4 8" stroke-width="1.5">' +
    `<line x1="0" y1="0" x2="${SZ}" y2="${SZ}"/><line x1="${SZ}" y1="0" x2="0" y2="${SZ}"/></g>`;
  setInkSurface('paper', 'ink', SZ, SZ);
}
const GRID = n =>
  '<g stroke="#E3A79E" stroke-dasharray="5 4" stroke-width="1">' +
  `<line x1="${n/2}" y1="0" x2="${n/2}" y2="${n}"/><line x1="0" y1="${n/2}" x2="${n}" y2="${n/2}"/></g>` +
  '<g stroke="#EBC4BC" stroke-dasharray="3 6" stroke-width="1">' +
  `<line x1="0" y1="0" x2="${n}" y2="${n}"/><line x1="${n}" y1="0" x2="0" y2="${n}"/></g>`;

/* ---------------- striscia di riquadri (una frase intera) ---------------- */
let CELL = 108, writers = [], cellChars = [];
function stripActive(){ return pref().layout === 'strip'; }
function outlineOn(){ const p = pref(); return p.outline && !p.mask; }
function cellSize(n){
  const wrap = $('strip').clientWidth || Math.min(window.innerWidth - 40, 430);
  const perRow = Math.max(3, Math.min(n, Math.floor((wrap - 18) / 96)));
  return Math.max(74, Math.min(126, Math.floor((wrap - 22) / perRow)));
}
async function buildStrip(){
  const chars = [...S.item.cn];
  CELL = cellSize(chars.filter(isHan).length);
  writers = []; cellChars = [];
  $('cells').innerHTML = chars.map((c, i) => {
    if(!isHan(c)) return `<div class="cell" style="width:${Math.round(CELL*0.42)}px;height:${CELL}px"><span class="punct">${c}</span></div>`;
    cellChars.push(i);
    return `<div class="cell" id="cell${i}" style="width:${CELL}px;height:${CELL}px">` +
           `<svg class="cg" width="${CELL}" height="${CELL}">${GRID(CELL)}</svg>` +
           `<div class="cw" id="cw${i}"></div></div>`;
  }).join('');
  const box = $('strip');
  setInkSurface('strip', 'ink2', box.clientWidth, box.clientHeight);
  for(const i of cellChars){
    const w = HanziWriter.create('cw' + i, S.item.cn[i], {
      width:CELL, height:CELL, padding:Math.max(2, Math.round(CELL*0.04)), renderer:'svg',
      charDataLoader:(ch, ok, err) => { const d = CHARS[ch]; d ? ok({strokes:d.s, medians:d.m}) : err(new Error(ch)); },
      showCharacter:false, showOutline:outlineOn(),
      strokeColor:'#23212B', outlineColor:'#DED6C8', highlightColor:'#C0392B',
      drawingColor:'#FFFDF7', drawingWidth:Math.round(CELL/7), drawingFadeDuration:180,
      strokeAnimationSpeed:1.2, strokeHighlightSpeed:2.4, delayBetweenStrokes:200
    });
    writers[i] = w;
  }
  await new Promise(r => setTimeout(r, 40));
  setInkSurface('strip', 'ink2', box.clientWidth, box.clientHeight);
  for(const i of cellChars){
    if(i < S.ci){                                   // già scritti: restano a schermo
      writers[i].showCharacter({duration:0});
      const c = $('cell' + i); if(c) c.classList.add('done');
    }
  }
}
function makeWriter(){
  $('hw').innerHTML = '';
  W = HanziWriter.create('hw', '一', {
    width:SZ, height:SZ, padding:Math.round(SZ*0.055), renderer:'svg',
    charDataLoader:(ch, ok, err) => { const d = CHARS[ch]; d ? ok({strokes:d.s, medians:d.m}) : err(new Error(ch)); },
    showCharacter:false, showOutline:true,
    strokeColor:'#23212B', outlineColor:'#D8D0C2', highlightColor:'#C0392B',
    drawingColor:'#FFFDF7', drawingWidth:20, drawingFadeDuration:200,
    strokeAnimationSpeed:1.15, strokeHighlightSpeed:2.4, delayBetweenStrokes:280
  });
}

/* ---------------- inchiostro ---------------- */
const ink = { on:false, pts:[], last:null, w:12 };
let INK = { host:null, cv:null, w:0, h:0 };            // superficie di scrittura attiva
function setInkSurface(hostId, cvId, w, h){
  INK = { host:$(hostId), cv:$(cvId), w, h };
  const dpr = window.devicePixelRatio || 1;
  INK.cv.width = w*dpr; INK.cv.height = h*dpr;
  INK.cv.style.width = w+'px'; INK.cv.style.height = h+'px';
  INK.cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
}
const ictx = () => INK.cv.getContext('2d');
const relPt = t => { const r = INK.host.getBoundingClientRect(); return {x:t.clientX-r.left, y:t.clientY-r.top}; };
function widthOf(t){
  const f = typeof t.force === 'number' ? t.force : 0;
  if(t.touchType === 'stylus' && f > 0) return 5 + 26*Math.min(1, f);
  if(f > 0) return 6 + 20*Math.min(1, f);
  return 14;
}
function inkStart(t){ ink.on = true; ink.pts = []; ink.last = relPt(t); ink.w = widthOf(t); ink.pts.push({...ink.last, w:ink.w}); }
function inkMove(t){
  if(!ink.on) return;
  const p = relPt(t), w = ink.w*0.65 + widthOf(t)*0.35, c = ictx();
  c.strokeStyle = '#23212B'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = w;
  c.beginPath(); c.moveTo(ink.last.x, ink.last.y); c.lineTo(p.x, p.y); c.stroke();
  ink.last = p; ink.w = w; ink.pts.push({...p, w});
}
function inkClear(){ if(INK.cv) ictx().clearRect(0, 0, INK.w, INK.h); ink.pts = []; }
function inkFlash(col){
  const c = ictx(); c.clearRect(0, 0, INK.w, INK.h);
  c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
  for(let i = 1; i < ink.pts.length; i++){
    c.lineWidth = ink.pts[i].w; c.beginPath();
    c.moveTo(ink.pts[i-1].x, ink.pts[i-1].y); c.lineTo(ink.pts[i].x, ink.pts[i].y); c.stroke();
  }
  const cv = INK.cv; cv.style.transition = 'opacity .34s'; cv.style.opacity = '0';
  setTimeout(() => { inkClear(); cv.style.transition = 'none'; cv.style.opacity = '1'; }, 360);
}
function bindInk(){
  ['paper','strip'].forEach(id => bindInkOn($(id)));
}
function bindInkOn(p){
  p.addEventListener('touchstart', e => { if(e.touches[0]) inkStart(e.touches[0]); }, {passive:true});
  p.addEventListener('touchmove',  e => { if(e.touches[0]) inkMove(e.touches[0]); }, {passive:true});
  p.addEventListener('touchend',   () => { ink.on = false; }, {passive:true});
  p.addEventListener('touchcancel',() => { ink.on = false; inkClear(); }, {passive:true});
  p.addEventListener('mousedown', e => inkStart({clientX:e.clientX, clientY:e.clientY, force:0}));
  p.addEventListener('mousemove', e => inkMove({clientX:e.clientX, clientY:e.clientY, force:0}));
  window.addEventListener('mouseup', () => { ink.on = false; });
}

/* ---------------- schermate ---------------- */
function show(scr){
  ['profili','gioco','carte','memoria','famiglia'].forEach(s => $('scr-' + s).classList.toggle('hide', s !== scr));
  if(scr === 'profili'){ drawProfiles(); if(SYNC.configured()) SYNC.pull().then(drawProfiles); }
  if(scr === 'famiglia'){ drawFamiglia(); if(SYNC.configured()) SYNC.pull().then(drawFamiglia); }
  if(scr === 'carte') drawGallery();
  if(scr === 'memoria') drawMemoria();
  window.scrollTo(0, 0);
}
function avatarHTML(id){
  const src = MEM.avatar[id];
  if(src) return `<img src="${src}" alt="">`;
  if(AV[id]) return AV[id];
  const u = U(id), ch = u.emoji || (u.name || '?').slice(0, 1);
  return `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="${TINTS[USERS.indexOf(u) % TINTS.length]}"/>` +
         `<text x="50" y="50" text-anchor="middle" dominant-baseline="central" font-size="46" font-family="Yuanti SC, Songti SC, serif">${ch}</text></svg>`;
}
function drawProfiles(){
  $('vinfo').textContent = 'App ' + APP_VERSION + ' · vocabolario ' + V.version + ' · ' + Object.keys(MNEM).length + ' carte';
  $('plist').innerHTML = USERS.map((u, i) => {
    const s = MEM[u.id] || blankStats(u.id);
    return `<div class="card pcard" style="background:linear-gradient(180deg,${TINTS[i % TINTS.length]},#fff)">
      <div class="avatar" id="av-${u.id}" style="width:104px;height:104px;flex-basis:104px;margin:0 auto 10px;border-width:4px">${avatarHTML(u.id)}</div>
      <h2>${u.name}</h2><p class="sub">${u.sub || (u.kid ? 'bambino' : '')}</p>
      <div class="mini"><div><b>${s.done}</b>oggi</div><div><b>${s.clean}</b>puliti</div><div><b>${s.tot.done}</b>totale</div></div>
      <button class="btn big sky" data-enter="${u.id}">Entra</button>
      <div style="margin-top:9px"><button class="btn" data-photo="${u.id}">Cambia foto</button>
      ${USERS.length > 2 ? `<button class="btn" data-deluser="${u.id}">Rimuovi</button>` : ''}</div></div>`;
  }).join('');
  $('plist').querySelectorAll('[data-enter]').forEach(b => b.onclick = () => enter(b.dataset.enter));
  $('plist').querySelectorAll('[data-photo]').forEach(b => b.onclick = () => askPhoto(b.dataset.photo));
  $('plist').querySelectorAll('[data-deluser]').forEach(b => b.onclick = () => removeUser(b.dataset.deluser));

  const top = USERS.map(u => ({ u, n: (MEM[u.id] || {done:0}).done })).sort((a, b) => b.n - a.n);
  const t = top.reduce((k, x) => k + x.n, 0);
  $('lb-d').textContent = top[0] ? top[0].n : 0;
  $('lb-a').textContent = top[1] ? top[1].n : 0;
  $('bar-d').style.width = (t && top[0] ? top[0].n/t*100 : 50) + '%';
  $('bar-a').style.width = (t && top[1] ? top[1].n/t*100 : 50) + '%';
  $('lb-note').textContent = !t ? 'Oggi non ha ancora scritto nessuno.'
    : top[0].n === (top[1] ? top[1].n : 0) ? 'Pari merito, oggi.'
    : top[0].u.name + ' avanti di ' + (top[0].n - (top[1] ? top[1].n : 0)) + ' caratteri oggi.';
  const st = SYNC.state();
  $('syncline').textContent = !st.configured ? 'STATISTICHE CONDIVISE: SPENTE (SOLO QUESTO DISPOSITIVO)'
    : st.ok === false ? 'SERVER NON RAGGIUNTO — ' + (st.error || '').toUpperCase()
    : st.at ? 'SINCRONIZZATO ALLE ' + new Date(st.at).toLocaleTimeString('it-IT', {hour:'2-digit', minute:'2-digit'})
    : 'SINCRONIZZAZIONE IN CORSO…';
  $('syncline').style.color = st.configured && st.ok === false ? 'var(--coral)' : 'var(--mut)';
}
function enter(id){
  S.who = id;
  $('g-name').textContent = U(id).name;
  $('g-av').innerHTML = avatarHTML(id); $('c-av').innerHTML = avatarHTML(id);
  buildDeck(); drawTools(); applyLayout(); show('gioco'); nextItem();
}

/* ---------------- mazzo ---------------- */
function applyLayout(){
  const strip = stripActive();
  $('strip').classList.toggle('hide', !strip);
  $('paper').classList.toggle('hide', strip);
  if(!strip){ W = null; writers = []; sizePaper(); makeWriter(); }
}
function buildDeck(){
  const p = pref();
  if(p.mode === 'rev'){
    const w = Object.entries(me().weak).sort((a, b) => b[1] - a[1]).slice(0, 24);
    S.deck = w.map(([ch, n]) => ({lesson:'—', kind:'char', cn:ch,
      py:(MNEM[ch] ? MNEM[ch].py : ''), it:(MNEM[ch] ? MNEM[ch].it : 'ripasso'), note:'复习 · ' + n + ' errori'}));
    if(!S.deck.length) S.deck = [{lesson:'—', kind:'char', cn:'一', py:'yī', it:'Nessun errore da ripassare.', note:''}];
  }else{
    S.deck = CORPUS.filter(i => p.lessons.includes(i.lesson) && p.kinds.includes(i.kind));
    if(!S.deck.length) S.deck = CORPUS.slice(0, 4);
    for(let i = S.deck.length - 1; i > 0; i--){ const j = Math.floor(Math.random()*(i+1)); [S.deck[i], S.deck[j]] = [S.deck[j], S.deck[i]]; }
  }
  S.di = 0;
  $('g-deck').textContent = APP_VERSION + ' · ' + V.version + ' · ' + S.deck.length + ' esercizi · ' + TRACKS[p.track].n + (p.outline ? '' : ' · senza contorno');
}

/* ---------------- disegno testo ---------------- */
function drawItem(){
  const it = S.item, p = pref(), T = TRACKS[p.track];
  const voiceMissing = T.audio && !TTS.ready;
  const showCn = !!T.cn && !p.mask, showPy = !!T.py || voiceMissing, showIt = !!T.it;
  const hideBtn = U(S.who).kid || !TRACKS[p.track].cn;
  $('maskrow').classList.toggle('hide', hideBtn);
  const mb = $('b-mask');
  mb.className = 'btn' + (p.mask ? ' sun' : '');
  mb.textContent = p.mask ? '👁 Mostra cinese e contorni' : '🙈 Nascondi cinese e contorni';
  $('tasklbl').textContent = T.audio ? (voiceMissing ? 'Ascolta — voce assente, leggi il pinyin' : 'Ascolta e scrivi')
    : (showCn ? 'Copia il modello' : 'Scrivi a memoria');
  $('cn').innerHTML = [...it.cn].map((c, i) => {
    if(!isHan(c)) return `<span class="ch punct">${c}</span>`;
    const cls = i < S.ci ? 'done' : i === S.ci ? (showCn ? 'cur' : 'cur blank') : (showCn ? '' : 'blank');
    return `<span class="ch ${cls}">${c}</span>`;
  }).join('');
  $('py').textContent = showPy ? (it.py || '') : '';
  $('it').textContent = showIt ? (it.it || '') : '';
  $('src').textContent = [it.lesson !== '—' ? 'Lezione ' + it.lesson : '', it.note].filter(Boolean).join(' · ');
  const ar = $('audiorow');
  ar.innerHTML = TTS.ready
    ? '<button class="btn mint" data-say="1">🔊 Ascolta</button><button class="btn" data-say="slow">🐢 Lento</button><button class="btn" data-say="each">Carattere per carattere</button>'
    : '';
  const art = MNEM[it.cn[S.ci]];
  $('hintart').classList.toggle('hide', !(p.art && art));
  if(p.art && art) $('hintart').innerHTML = `<svg viewBox="0 0 100 100">${art.art}</svg>`;
}
function drawStrokeList(){
  const ch = S.item.cn[S.ci], n = CHARS[ch] ? CHARS[ch].s.length : 0, names = SNAMES[ch];
  $('strokes').innerHTML = (S.who === 'ding' && names)
    ? names.map((nm, i) => `<span class="${i<S.si?'done':i===S.si?'cur':''}">${i+1} ${nm}</span>`).join('')
    : '';
  $('scount').textContent = 'carattere ' + (S.ci+1) + '/' + [...S.item.cn].filter(isHan).length + ' · tratto ' + Math.min(S.si+1, n) + '/' + n;
}
function say(kind, h, p){
  const c = $('coach'); c.className = 'coach' + (kind ? ' ' + kind : '');
  c.innerHTML = `<h4>${h}</h4><p>${p}</p>`;
}
function drawWeak(){
  const w = Object.entries(me().weak).sort((a, b) => b[1] - a[1]).slice(0, 6);
  $('weak').innerHTML = w.length
    ? w.map(([c, n]) => `<tr><td>${c}</td><td>${MNEM[c] ? MNEM[c].it : (CHARS[c] ? CHARS[c].s.length + ' tratti' : '')}</td><td class="n">${n}</td></tr>`).join('')
    : '<tr><td colspan="3" style="font-family:var(--ui);font-size:13px">Nessun errore. Per ora.</td></tr>';
  $('stk').innerHTML = (me().stickers || []).slice(-14).map(s => `<i>${s}</i>`).join('');
}
function drawTools(){
  const kid = S.who === 'anji';
  $('tools').innerHTML =
    '<button class="btn" id="b-redo">Ricomincia</button>' +
    '<button class="btn sun" id="b-hint">Aiuto</button>' +
    '<button class="btn sun" id="b-show">Guarda</button>' +
    (kid ? '' : '<button class="btn" id="b-skip">Salta</button>') +
    '<button class="btn lime" id="b-next">' + (kid ? 'Un altro!' : 'Frase seguente') + '</button>';
  $('b-redo').onclick = () => { if(S.busy) return; inkClear(); S.si = 0; W.cancelQuiz(); runQuiz(0); drawStrokeList();
    say('', 'Ricominciamo il carattere.', 'Gli errori fatti restano contati.'); };
  $('b-hint').onclick = () => { if(S.busy) return; S.charHint++; S.itemHint++;
    W.highlightStroke(S.si);
    const ch = S.item.cn[S.ci], nm = SNAMES[ch] && SNAMES[ch][S.si];
    say('', 'Guarda il tratto ' + (S.si+1) + '.', nm && S.who === 'ding' ? `<span class="kai">${nm}</span> — ${STROKE_TIP[nm]||''}` : 'Ti mostro dove va.'); };
  $('b-show').onclick = async () => { if(S.busy) return; S.busy = true; S.charHint += 2; S.itemHint += 2;
    W.cancelQuiz(); W.showOutline({duration:0}); inkClear();
    await W.animateCharacter({onComplete:() => { S.si = 0; runQuiz(0); drawStrokeList();
      if(!outlineOn()) W.hideOutline({duration:200});
      say('', 'Ora tocca a te.', 'Vale come due aiuti.'); S.busy = false; }}); };
  if($('b-skip')) $('b-skip').onclick = () => { if(S.busy) return; S.itemSkip++;
    const ch = S.item.cn[S.ci]; me().weak[ch] = (me().weak[ch]||0) + 2; save(); drawWeak();
    W.cancelQuiz(); inkClear(); advanceChar(); };
  $('b-next').onclick = () => { if(S.busy) return; W.cancelQuiz(); inkClear(); nextItem(); };
}

function refreshSurface(){
  /* rifà la superficie intera: in striscia i contorni devono cambiare su TUTTE le caselle,
     altrimenti nascondere il contorno non allena la memoria della frase. */
  if(W) W.cancelQuiz();
  inkClear();
  if(stripActive()){ const at = S.ci; writers = []; buildStrip().then(() => { S.ci = at; startChar(); }); }
  else startChar();
  drawItem();
}

/* ---------------- flusso ---------------- */
function nextItem(){
  if(S.di >= S.deck.length) buildDeck();
  S.item = S.deck[S.di++];
  S.ci = -1; S.itemMiss = 0; S.itemHint = 0; S.itemSkip = 0; S.t0 = Date.now();
  $('stamp').className = 'stamp'; $('stamp2').className = 'stamp';
  if(stripActive()) buildStrip().then(advanceChar); else advanceChar();
  if(TRACKS[pref().track].audio) setTimeout(() => speak(S.item.cn), 220);
}
function advanceChar(){
  const chars = [...S.item.cn]; let i = S.ci + 1;
  while(i < chars.length && !isHan(chars[i])) i++;
  if(i >= chars.length){ finishItem(); return; }
  S.ci = i; S.si = 0; S.charMiss = 0; S.charHint = 0;
  startChar();
}
async function startChar(){
  const ch = S.item.cn[S.ci], p = pref();
  S.busy = true;
  if(W) W.cancelQuiz();
  inkClear();
  if(stripActive()){
    if(!writers[S.ci]) await buildStrip();
    W = writers[S.ci];
    $('cells').querySelectorAll('.cell').forEach(c => c.classList.remove('cur'));
    const cell = $('cell' + S.ci); if(cell) cell.classList.add('cur');
    if(outlineOn()) W.showOutline({duration:0}); else W.hideOutline({duration:0});
  }else{
    await W.setCharacter(ch);
    if(outlineOn()) W.showOutline({duration:0}); else W.hideOutline({duration:0});
  }
  drawItem(); drawStrokeList();
  say('', 'Carattere ' + (S.ci+1) + (TRACKS[p.track].cn || S.who === 'anji' ? ': ' + ch : ''),
      outlineOn() ? 'Segui il contorno: ordine e direzione contano.' : 'Nessun contorno: la forma la ricostruisci tu.');
  runQuiz(0);
  S.busy = false;
}
function runQuiz(from){
  const p = pref();
  W.quiz({
    leniency: p.strict ? 0.95 : 1.3,
    acceptBackwardsStrokes: !p.strict,
    showHintAfterMisses: U(S.who).kid ? 2 : (outlineOn() ? 4 : false),
    quizStartStrokeNum: from,
    onCorrectStroke: d => {
      S.si = d.strokeNum + 1; me().ok++; me().tot.ok++; save(); drawStrokeList();
      setTimeout(inkClear, 90);
      const nm = SNAMES[d.character] && SNAMES[d.character][d.strokeNum];
      if(d.strokesRemaining > 0)
        say('ok', (nm && S.who === 'ding') ? `Tratto ${d.strokeNum+1} (${nm}) corretto.` : `Tratto ${d.strokeNum+1} corretto.`,
            'Ne restano ' + d.strokesRemaining + '.');
    },
    onMistake: d => {
      me().bad++; me().tot.bad++; S.charMiss++; S.itemMiss++;
      me().weak[d.character] = (me().weak[d.character]||0) + 1; save(); drawWeak();
      const nm = SNAMES[d.character] && SNAMES[d.character][d.strokeNum];
      INK.host.classList.add('shake'); setTimeout(() => INK.host.classList.remove('shake'), 320);
      inkFlash('#E8453C');
      if(d.isBackwards){
        say('no', 'Direzione invertita — tratto ' + (d.strokeNum+1) + '.',
          (nm && S.who === 'ding') ? `È <span class="kai">${nm}</span>: ${STROKE_TIP[nm]||''} Il tracciato è giusto, il senso no.`
            : 'Giusto il tratto, sbagliato il verso. Rifallo.');
      }else{
        say('no', 'Non è questo il tratto ' + (d.strokeNum+1) + '.',
          ((nm && S.who === 'ding') ? `Tocca a <span class="kai">${nm}</span> (${STROKE_TIP[nm]||''}). ` : '') +
          'Errori su questo carattere: ' + S.charMiss + '.');
      }
    },
    onComplete: () => {
      me().done++; me().tot.done++;
      if(S.charMiss === 0 && S.charHint === 0) { me().clean++; me().tot.clean++; }
      save(); drawWeak(); inkClear();
      if(stripActive()){ const c = $('cell' + S.ci); if(c){ c.classList.remove('cur'); c.classList.add('done'); } }
      const pulito = S.charMiss === 0 && S.charHint === 0;
      say(pulito ? 'ok' : '', pulito ? 'Pulito! ✅' : 'Fatto, con ' + S.charMiss + ' error' + (S.charMiss===1?'e':'i') + '.',
          S.who === 'anji' ? 'Bravissima. Andiamo avanti.' : 'Avanti col prossimo.');
      if(pulito && S.who === 'anji') confetti(8);
      setTimeout(advanceChar, 600);
    }
  });
}
function finishItem(){
  const secs = Math.round((Date.now() - S.t0)/1000);
  const n = [...S.item.cn].filter(isHan).length;
  const clean = S.itemMiss === 0 && S.itemHint === 0 && S.itemSkip === 0;
  const seal = clean ? '优' : (S.itemMiss + S.itemHint*2 + S.itemSkip*4 <= 3 ? '正' : '再');
  me().tot.items++;
  if(clean){ const s = STICKERS[Math.floor(Math.random()*STICKERS.length)];
    me().stickers = (me().stickers||[]).concat(s); confetti(18); }
  if(clean && U(S.who).kid){
    me().cups++; me().tot.cups = (me().tot.cups||0) + 1;
    coppa(S.item.cn + '  ' + (S.item.py || ''));
    drawCups();
  }
  save(); drawWeak();
  pushSoon();
  const st = stripActive() ? $('stamp2') : $('stamp');
  st.style.width = INK.w + 'px'; st.style.height = INK.h + 'px';
  st.querySelector('i').textContent = seal; st.className = 'stamp go';
  $('f-t').textContent = S.item.cn;
  $('f-v').textContent = {'优':'优 — impeccabile.','正':'正 — accettabile, non pulita.','再':'再 — da rifare.'}[seal];
  $('f-l').innerHTML = [
    `<li>Caratteri: <b>${n}</b> in <b>${secs}s</b></li>`,
    `<li>Tratti sbagliati: <b>${S.itemMiss}</b> · aiuti: <b>${S.itemHint}</b> · saltati: <b>${S.itemSkip}</b></li>`,
    S.item.py ? `<li>Pronuncia: <b>${S.item.py}</b></li>` : '',
    S.item.it ? `<li>${S.item.it}</li>` : ''
  ].join('');
  if(TTS.ready) speak(S.item.cn);
  setTimeout(() => $('dlg-fine').showModal(), 1100);
}
function confetti(n){
  const box = document.createElement('div'); box.className = 'confetti';
  for(let i = 0; i < n; i++){
    const s = document.createElement('i');
    s.textContent = STICKERS[Math.floor(Math.random()*STICKERS.length)];
    s.style.left = (5 + Math.random()*90) + '%';
    s.style.animationDelay = (Math.random()*0.35) + 's';
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 2000);
}

/* ---------------- premio: coppa e fanfara ---------------- */
let AC = null;
function fanfara(){
  try{
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if(AC.state === 'suspended') AC.resume();
    const t0 = AC.currentTime;
    [[523.25,0],[659.25,.12],[783.99,.24],[1046.5,.38]].forEach(([f, dt]) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t0+dt);
      g.gain.linearRampToValueAtTime(0.22, t0+dt+0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t0+dt+(dt>.3?0.55:0.18));
      o.connect(g).connect(AC.destination); o.start(t0+dt); o.stop(t0+dt+0.6);
    });
  }catch(e){}
}
function coppa(testo){
  const b = $('cupbox');
  $('cuptxt').textContent = testo;
  b.classList.remove('hide');
  b.querySelector('.cup').style.animation = 'none';
  void b.offsetWidth;
  b.querySelector('.cup').style.animation = '';
  fanfara();
  clearTimeout(coppa._t);
  coppa._t = setTimeout(() => b.classList.add('hide'), 1900);
}
function drawCups(){
  const s = me();
  $('cups').textContent = U(S.who).kid
    ? (s.cups ? '🏆 '.repeat(Math.min(s.cups, 12)).trim() + '  ' + s.cups + ' oggi' : 'Nessuna coppa oggi: scrivi una parola giusta al primo colpo!')
    : '';
}
function finePartita(){
  const s = me();
  if(!U(S.who).kid || (!s.cups && !s.done)) return false;
  $('pa-t').textContent = 'Fine partita, ' + U(S.who).name;
  $('pa-body').innerHTML =
    `<p style="font-size:70px;text-align:center;margin:4px 0">${s.cups ? '🏆' : '👏'}</p>` +
    `<p style="font-family:var(--kid);font-size:24px;text-align:center;margin:0 0 10px">${s.cups} copp${s.cups === 1 ? 'a' : 'e'}</p>` +
    '<div class="stickers" style="justify-content:center">' + '🏆'.repeat(Math.min(s.cups, 20)) + '</div>' +
    `<ul style="margin-top:12px"><li>Caratteri scritti oggi: <b>${s.done}</b></li>` +
    `<li>Perfetti al primo colpo: <b>${s.clean}</b></li>` +
    `<li>Coppe di sempre: <b>${s.tot.cups}</b></li></ul>`;
  $('dlg-partita').showModal();
  return true;
}

/* ---------------- sincronizzazione ---------------- */
let pushT;
function pushSoon(ms){
  if(!SYNC.configured()) return;
  clearTimeout(pushT);
  pushT = setTimeout(() => {
    const s = me(), u = U(S.who);
    SYNC.push({ id:u.id, name:u.name, sub:u.sub, emoji:u.emoji }, s.day,
              { done:s.done, clean:s.clean, ok:s.ok, bad:s.bad, items:s.tot.items });
  }, ms === undefined ? 4000 : ms);
}
function pushNow(){ clearTimeout(pushT); if(SYNC.configured()) pushSoon(0); }

function drawFamiglia(){
  const st = SYNC.state();
  $('fam-sub').textContent = st.configured
    ? (st.ok === false ? 'server non raggiunto' : 'ultimi ' + st.days + ' giorni')
    : 'statistiche condivise non attive';
  if(!st.configured){
    $('fam-body').innerHTML = '<div class="card"><p style="font-size:14px;line-height:1.6;margin:0">' +
      'Le statistiche condivise sono spente: qui vedi solo i profili di questo dispositivo. ' +
      'Per vedere anche gli altri serve il Worker: apri <b>Impostazioni server</b> e incolla indirizzo e frase segreta ' +
      '(le istruzioni sono in <b>worker/ISTRUZIONI-WORKER.md</b>).</p></div>' + localFamilyCard();
    return;
  }
  const fam = st.family || [];
  if(!fam.length){ $('fam-body').innerHTML = '<div class="card"><p style="margin:0;font-size:14px">Nessun dato sul server. Scrivi qualche carattere e si popola da sé.</p></div>' + localFamilyCard(); return; }
  const max = Math.max.apply(null, fam.map(f => f.tot.done).concat([1]));
  $('fam-body').innerHTML = fam.map(f => {
    const days = last14();
    const peak = Math.max.apply(null, days.map(d => (f.byDay[d] ? f.byDay[d].done : 0)).concat([1]));
    const bars = days.map(d => {
      const n = f.byDay[d] ? f.byDay[d].done : 0;
      return `<i title="${d}: ${n}" style="display:block;width:9px;height:${Math.max(3, Math.round(n/peak*44))}px;` +
             `background:${n ? 'var(--lime)' : '#E4DED2'};border-radius:3px"></i>`;
    }).join('');
    const acc = f.tot.ok + f.tot.bad;
    return `<div class="card" style="margin-bottom:11px">
      <div class="row" style="justify-content:space-between">
        <div><b style="font-family:var(--cn);font-size:22px">${esc(f.user.name)}</b>
          <span style="font-size:12px;color:var(--mut)"> ${esc(f.user.sub || '')}</span></div>
        <div style="font-family:var(--mono);font-size:11px;color:var(--mut)">
          ${f.streak} giorn${f.streak === 1 ? 'o' : 'i'} di fila</div>
      </div>
      <div class="mini" style="justify-content:flex-start;margin:8px 0">
        <div><b>${f.today ? f.today.done : 0}</b>oggi</div>
        <div><b>${f.tot.done}</b>nel periodo</div>
        <div><b>${f.tot.clean}</b>puliti</div>
        <div><b>${acc ? Math.round(100*f.tot.ok/acc) + '%' : '—'}</b>tratti giusti</div>
      </div>
      <div class="bar" style="height:10px"><i style="background:var(--sky);width:${Math.round(f.tot.done/max*100)}%"></i></div>
      <div style="display:flex;gap:3px;align-items:flex-end;height:48px;margin-top:10px">${bars}</div>
      <p style="font-family:var(--mono);font-size:9.5px;color:var(--mut);margin:4px 0 0">ULTIMI 14 GIORNI</p>
    </div>`;
  }).join('') +
  '<p class="hint" style="font-size:12px;color:var(--mut)">Sul server ci sono solo numeri e nomi. Foto, adesivi e caratteri sbagliati restano sul dispositivo.</p>';
}
function last14(){
  const out = [], t = new Date();
  for(let i = 13; i >= 0; i--){
    const d = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() - i));
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}
function localFamilyCard(){
  return '<div class="card" style="margin-top:11px"><p class="lbl">Su questo dispositivo</p>' +
    USERS.map(u => { const s = MEM[u.id] || blankStats(u.id);
      return `<div class="row" style="justify-content:space-between;padding:5px 0;border-bottom:2px solid #F1EEE7">
        <span style="font-family:var(--cn);font-size:18px">${esc(u.name)}</span>
        <span style="font-family:var(--mono);font-size:12px;color:var(--mut)">oggi ${s.done} · totale ${s.tot.done}</span></div>`;
    }).join('') + '</div>';
}
const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function openSync(){
  const st = SYNC.state();
  $('sy-body').innerHTML =
    '<p style="font-size:13.5px;line-height:1.6;color:var(--mut);margin:0 0 12px">Indirizzo del Worker e frase segreta di famiglia. Restano su questo dispositivo e non finiscono nel repository.</p>' +
    '<p class="lbl">Indirizzo del Worker</p>' +
    `<input id="sy-url" value="${esc(st.url)}" placeholder="https://famiglia-cinese.tuonome.workers.dev" ` +
    'style="width:100%;padding:10px;border:3px solid var(--ink);border-radius:12px;font-family:var(--mono);font-size:12px">' +
    '<p class="lbl" style="margin-top:12px">Frase segreta</p>' +
    '<input id="sy-key" type="password" placeholder="quella impostata in FAMILY_KEY" ' +
    'style="width:100%;padding:10px;border:3px solid var(--ink);border-radius:12px;font-family:var(--mono);font-size:12px">' +
    '<p class="lbl" style="margin-top:12px">Giorni di storia da mostrare</p>' +
    `<input id="sy-days" type="number" min="7" max="120" value="${st.days}" ` +
    'style="width:110px;padding:10px;border:3px solid var(--ink);border-radius:12px;font-family:var(--mono)">' +
    '<p id="sy-msg" style="font-size:13px;margin:12px 0 0"></p>';
  if(!$('dlg-sync').open) $('dlg-sync').showModal();
}

/* ---------------- carte mnemoniche ---------------- */
function drawGallery(){
  $('gal').innerHTML = Object.entries(MNEM).map(([ch, m]) =>
    `<button class="tile" data-card="${ch}"><svg viewBox="0 0 100 100">${m.art}</svg><b>${ch}</b><span>${m.it}</span></button>`).join('');
  $('gal').querySelectorAll('[data-card]').forEach(b => b.onclick = () => openCard(b.dataset.card));
}
let cardW = null, cardCh = null;
function openCard(ch){
  const m = MNEM[ch]; cardCh = ch;
  $('cv-t').textContent = ch + '  ' + m.py + '  ·  ' + m.it;
  $('cv-art').innerHTML = `<svg viewBox="0 0 100 100">${m.art}</svg>` +
    (m.gu ? '<div style="display:flex;align-items:center;gap:8px;justify-content:center;margin-top:6px">' +
      `<svg viewBox="0 0 100 100" style="width:64px;height:64px;color:#C0392B" stroke="#C0392B" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${m.gu}</svg>` +
      '<span style="font-family:var(--mono);font-size:9.5px;color:var(--mut);letter-spacing:.1em">甲骨文<br>FORMA ANTICA</span></div>' : '');
  $('cv-strokes').innerHTML = '<div id="cvhw"></div>';
  $('cv-strokes').style.opacity = '0';
  $('cv-story').textContent = S.who === 'ding' ? m.story : '';
  $('cv-zh').textContent = m.zh;
  $('cv-tools').innerHTML =
    '<button class="btn mint" id="cv-say">🔊 ' + ch + '</button>' +
    '<button class="btn" id="cv-phrase">🔊 frase</button>' +
    '<button class="btn sun" id="cv-anim">Vedi i tratti</button>';
  $('dlg-carta').showModal();
  setTimeout(() => {
    cardW = HanziWriter.create('cvhw', ch, {
      width:180, height:180, padding:6, renderer:'svg', showCharacter:false, showOutline:true,
      charDataLoader:(c, ok, err) => { const d = CHARS[c]; d ? ok({strokes:d.s, medians:d.m}) : err(new Error(c)); },
      strokeColor:'#23212B', outlineColor:'#D8D0C2', strokeAnimationSpeed:1, delayBetweenStrokes:240
    });
    $('cv-say').onclick = () => speak(ch);
    $('cv-phrase').onclick = () => speak(m.zh);
    $('cv-anim').onclick = () => { $('cv-strokes').style.opacity = '1'; cardW.animateCharacter(); };
  }, 30);
}

/* ---------------- memoria ---------------- */
function drawMemoria(){
  const s = me();
  $('m-who').textContent = U(S.who).name + ' · memoria separata da quella dell\u2019altro profilo';
  const acc = s.tot.ok + s.tot.bad;
  $('m-tot').innerHTML =
    `<div><b>${s.tot.done}</b>caratteri</div><div><b>${s.tot.clean}</b>puliti</div>` +
    `<div><b>${s.tot.items}</b>esercizi</div><div><b>${acc ? Math.round(100*s.tot.ok/acc) + '%' : '—'}</b>tratti giusti</div>`;
  const w = Object.entries(s.weak).sort((a, b) => b[1] - a[1]);
  $('m-weak').innerHTML = w.length
    ? w.map(([c, n]) => `<tr><td>${c}</td><td>${MNEM[c] ? MNEM[c].it : ''}</td><td class="n">${n}</td></tr>`).join('')
    : '<tr><td colspan="3" style="font-family:var(--ui);font-size:13px">Vuota.</td></tr>';
  $('ttsinfo').innerHTML = TTS.ready
    ? 'Voce attiva: <b>' + TTS.zh.name + '</b> (' + TTS.zh.lang + '). Il parlato funziona.'
    : 'Nessuna voce cinese trovata su questo dispositivo. Dove serve il parlato, l\u2019app mostra il pinyin al suo posto.';
}
function exportMem(){
  const blob = new Blob([JSON.stringify({app:'zitie', version:V.version, exported:new Date().toISOString(),
    users:USERS, profiles:Object.fromEntries(USERS.map(u => [u.id, MEM[u.id]]))}, null, 2)], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'memoria-cinese-' + today() + '.json';
  document.body.appendChild(a); a.click(); a.remove();
}
function importMem(file){
  const r = new FileReader();
  r.onload = () => {
    try{
      const d = JSON.parse(r.result);
      if(!d.profiles) throw new Error('formato');
      if(Array.isArray(d.users) && d.users.length){ USERS = d.users; saveUsers(); }
      for(const id of Object.keys(d.profiles)) if(d.profiles[id]) MEM[id] = Object.assign(blankStats(id), d.profiles[id]);
      save(); drawMemoria(); drawWeak(); drawProfiles();
      alert('Memoria importata: ' + USERS.map(u => u.name + ' ' + ((MEM[u.id]||{tot:{done:0}}).tot.done)).join(', '));
    }catch(e){ alert('File non valido. Deve essere un file esportato da questa app.'); }
  };
  r.readAsText(file);
}

/* ---------------- impostazioni ---------------- */
function openSetup(){
  const p = pref(), LN = {A1:'A1 识数', A2:'A2 山村咏怀', A3:'A3 日月水火', A4:'A4 山上山下',
    A5:'A5 大小多少', A6:'A6 小冰箱', A7:'A7 五官', A8:'A8 刷牙歌', A9:'A9 手指歌', A10:'A10 我家的农场'};
  const KN = {char:'Caratteri', word:'Parole', text:'Testi', pattern:'Strutture 句式'};
  $('su-body').innerHTML =
    '<p class="lbl">Cosa vedi come traccia</p><div class="row" id="su-track">' +
    Object.entries(TRACKS).map(([k, t]) => `<button class="chip ${p.track===k?'on':''}" data-t="${k}">${t.n}</button>`).join('') + '</div>' +
    '<p class="lbl" style="margin-top:14px">Nel quadrato</p><div class="row" id="su-out">' +
    `<button class="chip ${p.outline?'on':''}" data-o="1">Con contorno</button><button class="chip ${!p.outline?'on':''}" data-o="0">Vuoto</button></div>` +
    '<p class="lbl" style="margin-top:14px">Come scrivi</p><div class="row" id="su-lay">' +
    `<button class="chip ${p.layout!=='strip'?'on':''}" data-y="big">Un quadrato grande</button>` +
    `<button class="chip ${p.layout==='strip'?'on':''}" data-y="strip">Frase sui riquadri</button></div>` +
    '<p class="lbl" style="margin-top:14px">Severità</p><div class="row" id="su-str">' +
    `<button class="chip ${!p.strict?'on':''}" data-s="0">Normale</button><button class="chip ${p.strict?'on':''}" data-s="1">Severa · direzione contata</button></div>` +
    '<p class="lbl" style="margin-top:14px">Modalità</p><div class="row" id="su-mode">' +
    ['copy','rev'].map(k => `<button class="chip ${p.mode===k?'on':''}" data-m="${k}">${k==='copy'?'Esercizi':'Ripasso errori'}</button>`).join('') + '</div>' +
    '<p class="lbl" style="margin-top:14px">Disegno mnemonico accanto al foglio</p><div class="row" id="su-art">' +
    `<button class="chip ${p.art?'on':''}" data-a="1">Sì</button><button class="chip ${!p.art?'on':''}" data-a="0">No</button></div>` +
    '<p class="lbl" style="margin-top:14px">Lezioni</p><div class="row" id="su-les">' +
    Object.entries(LN).map(([k, v]) => `<button class="chip ${p.lessons.includes(k)?'on':''}" data-l="${k}">${v}</button>`).join('') + '</div>' +
    '<p class="lbl" style="margin-top:14px">Tipo di esercizio</p><div class="row" id="su-kin">' +
    Object.entries(KN).map(([k, v]) => `<button class="chip ${p.kinds.includes(k)?'on':''}" data-k="${k}">${v}</button>`).join('') + '</div>';
  const rebuild = () => { save(); buildDeck(); openSetup(); };
  $('su-track').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { p.track = b.dataset.t; rebuild(); drawItem(); });
  $('su-lay').querySelectorAll('[data-y]').forEach(b => b.onclick = () => {
    p.layout = b.dataset.y; save(); openSetup(); applyLayout(); nextItem(); });
  $('su-out').querySelectorAll('[data-o]').forEach(b => b.onclick = () => { p.outline = b.dataset.o === '1'; save(); openSetup(); refreshSurface(); });
  $('su-str').querySelectorAll('[data-s]').forEach(b => b.onclick = () => { p.strict = b.dataset.s === '1'; save(); openSetup(); W.cancelQuiz(); S.si = 0; inkClear(); runQuiz(0); });
  $('su-mode').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { p.mode = b.dataset.m; rebuild(); nextItem(); });
  $('su-art').querySelectorAll('[data-a]').forEach(b => b.onclick = () => { p.art = b.dataset.a === '1'; save(); openSetup(); drawItem(); });
  $('su-les').querySelectorAll('[data-l]').forEach(b => b.onclick = () => { const k = b.dataset.l;
    p.lessons = p.lessons.includes(k) ? p.lessons.filter(x => x !== k) : p.lessons.concat(k); rebuild(); });
  $('su-kin').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k;
    p.kinds = p.kinds.includes(k) ? p.kinds.filter(x => x !== k) : p.kinds.concat(k); rebuild(); });
  if(!$('dlg-setup').open) $('dlg-setup').showModal();
}

/* ---------------- voce: istruzioni ---------------- */
const TTS_HELP = `
<p>L'app usa la voce di sistema, non un file audio. Se non trova una voce cinese, al posto del parlato mostra il pinyin. Per installarla:</p>
<p><b>iPhone / iPad</b></p>
<ol><li>Impostazioni → Accessibilità → Contenuto pronunciato</li>
<li>Voci → Cinese (mandarino) → scarica <b>Tingting</b> (o Siri cinese)</li>
<li>Chiudi e riapri l'app: la voce viene rilevata all'avvio</li></ol>
<p><b>Mac</b></p>
<ol><li>Impostazioni di Sistema → Accessibilità → Contenuto pronunciato</li>
<li>Voce di sistema → Gestisci voci → Cinese (Cina) → scarica</li>
<li>Riavvia Safari</li></ol>
<p><b>Windows</b></p>
<ol><li>Impostazioni → Data/ora e lingua → Lingua e area geografica</li>
<li>Aggiungi 中文 (简体，中国) con il pacchetto "Sintesi vocale"</li>
<li>Riavvia il browser (Edge rileva le voci meglio di Chrome)</li></ol>
<p><b>Android</b></p>
<ol><li>Impostazioni → Sistema → Lingue → Sintesi vocale</li>
<li>Motore Google → Installa dati vocali → 中文 (中国)</li></ol>
<p>Verifica con "Prova la voce" qui sotto: se senti 你好, funziona.</p>`;

let pendingGo = null;

/* ---------------- avvio ---------------- */
function bindGlobal(){
  document.querySelectorAll('[data-enter]').forEach(b => b.onclick = () => enter(b.dataset.enter));
  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
    if(b.dataset.go === 'profili' && U(S.who).kid && finePartita()){ pendingGo = 'profili'; return; }
    show(b.dataset.go);
  });
  $('pa-close').onclick = () => { $('dlg-partita').close(); if(pendingGo){ const g = pendingGo; pendingGo = null; show(g); } };
  let photoFor = null;
  window.askPhoto = id => { photoFor = id; $('photo').click(); };
  $('photo').onchange = e => {
    const f = e.target.files[0]; if(!f || !photoFor) return;
    const img = new Image(), rd = new FileReader();
    rd.onload = () => { img.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = 160;
      const k = Math.min(img.width, img.height);
      c.getContext('2d').drawImage(img, (img.width-k)/2, (img.height-k)/2, k, k, 0, 0, 160, 160);
      const url = c.toDataURL('image/jpeg', 0.82);
      MEM.avatar[photoFor] = url; DB.set('zt2:av:' + photoFor, url); drawProfiles();
    }; img.src = rd.result; };
    rd.readAsDataURL(f);
    e.target.value = '';
  };
  $('audiorow').onclick = e => {
    const b = e.target.closest('[data-say]'); if(!b) return;
    if(b.dataset.say === 'each') spellOut(S.item.cn);
    else speak(S.item.cn, b.dataset.say === 'slow' ? 0.55 : undefined);
  };
  $('b-mask').onclick = () => { const p = pref(); p.mask = !p.mask; save(); refreshSurface(); };
  $('b-setup').onclick = openSetup;
  $('su-close').onclick = () => $('dlg-setup').close();
  $('f-next').onclick = () => { $('dlg-fine').close(); nextItem(); };
  $('f-again').onclick = () => { $('dlg-fine').close(); S.di--; nextItem(); };
  $('cv-close').onclick = () => $('dlg-carta').close();
  $('cv-write').onclick = () => { $('dlg-carta').close();
    S.deck = [{lesson:'—', kind:'char', cn:cardCh, py:MNEM[cardCh].py, it:MNEM[cardCh].it, note:'dalla carta'}];
    S.di = 0; show('gioco'); nextItem(); };
  $('m-exp').onclick = exportMem;
  $('m-imp').onclick = () => $('impfile').click();
  $('impfile').onchange = e => { if(e.target.files[0]) importMem(e.target.files[0]); e.target.value = ''; };
  $('m-clr').onclick = () => { $('clr-txt').innerHTML = 'Cancello tutta la memoria di <b>' + U(S.who).name +
    '</b>: statistiche, caratteri da ripassare, adesivi. L\u2019altro profilo non viene toccato. Non si torna indietro.';
    $('dlg-clr').showModal(); };
  $('clr-no').onclick = () => $('dlg-clr').close();
  $('clr-yes').onclick = async () => { const keepPref = pref();
    MEM[S.who] = blankStats(S.who); MEM[S.who].pref = keepPref;
    await DB.del('zt2:p:' + S.who); save(); $('dlg-clr').close(); drawMemoria(); drawWeak(); };
  $('b-syncset').onclick = openSync;
  $('fam-set').onclick = openSync;
  $('fam-refresh').onclick = async () => { $('fam-sub').textContent = 'aggiorno…'; await SYNC.pull(); drawFamiglia(); };
  $('sy-save').onclick = async () => {
    await SYNC.save(DB, { url:$('sy-url').value, key:$('sy-key').value || undefined, days:parseInt($('sy-days').value, 10) || 30 });
    $('sy-msg').textContent = 'Salvato. Provo la connessione…';
    const r = await SYNC.pull();
    $('sy-msg').textContent = r.ok ? 'Funziona: ' + (r.family || []).length + ' utenti sul server.' : 'Salvato, ma: ' + r.error;
    $('sy-msg').style.color = r.ok ? 'var(--lime)' : 'var(--coral)';
    drawProfiles();
  };
  $('sy-test').onclick = async () => {
    const r = await SYNC.ping($('sy-url').value);
    $('sy-msg').textContent = r.ok ? 'Il Worker risponde (' + r.version + '). Ora salva.' : 'Non risponde: ' + (r.error || '');
    $('sy-msg').style.color = r.ok ? 'var(--lime)' : 'var(--coral)';
  };
  $('sy-off').onclick = async () => { await SYNC.clear(DB); $('dlg-sync').close(); drawProfiles(); };
  $('b-adduser').onclick = () => {
    $('us-body').innerHTML =
      '<p class="lbl">Nome (anche in cinese)</p><input id="us-name" style="width:100%;padding:10px;border:3px solid var(--ink);border-radius:12px;font-size:15px">' +
      '<p class="lbl" style="margin-top:12px">Sotto il nome</p><input id="us-sub" placeholder="mamma, nonno, 老师…" style="width:100%;padding:10px;border:3px solid var(--ink);border-radius:12px;font-size:15px">' +
      '<p class="lbl" style="margin-top:12px">Emoji</p><input id="us-emoji" maxlength="2" value="🙂" style="width:80px;padding:10px;border:3px solid var(--ink);border-radius:12px;font-size:18px">' +
      '<p class="lbl" style="margin-top:12px">Impostazioni di partenza</p><div class="row">' +
      '<button class="chip on" id="us-adult">Adulto · testo e severità</button><button class="chip" id="us-kid">Bambino · voce e disegni</button></div>' +
      '<p id="us-msg" style="font-size:13px;color:var(--coral);margin:12px 0 0"></p>';
    let kid = false;
    $('us-adult').onclick = () => { kid = false; $('us-adult').classList.add('on'); $('us-kid').classList.remove('on'); };
    $('us-kid').onclick = () => { kid = true; $('us-kid').classList.add('on'); $('us-adult').classList.remove('on'); };
    $('us-add').onclick = async () => {
      const name = ($('us-name').value || '').trim().slice(0, 24);
      if(!name){ $('us-msg').textContent = 'Serve un nome.'; return; }
      if(USERS.length >= 10){ $('us-msg').textContent = 'Dieci giocatori sono il massimo.'; return; }
      let base = 'u' + Math.random().toString(36).slice(2, 7), n = 1, id = base;
      while(USERS.some(u => u.id === id)) id = base + (++n);
      USERS.push({ id, name, sub:($('us-sub').value || '').trim().slice(0, 24), kid, emoji:($('us-emoji').value || '').slice(0, 2) });
      MEM[id] = blankStats(id);
      await saveUsers(); save(); $('dlg-user').close(); drawProfiles();
    };
    $('dlg-user').showModal();
  };
  $('us-cancel').onclick = () => $('dlg-user').close();
  window.removeUser = async id => {
    if(USERS.length <= 2) return;
    const u = U(id);
    if(!confirm('Rimuovo ' + u.name + ' da questo dispositivo? La sua memoria locale viene cancellata.')) return;
    USERS = USERS.filter(x => x.id !== id); delete MEM[id];
    await DB.del('zt2:p:' + id); await DB.del('zt2:av:' + id); await saveUsers();
    if(S.who === id) S.who = USERS[0].id;
    drawProfiles();
  };
  document.addEventListener('visibilitychange', () => { if(document.hidden) pushNow(); });
  $('b-tts').onclick = () => { $('tts-body').innerHTML = TTS_HELP; $('dlg-tts').showModal(); };
  $('tts-close').onclick = () => $('dlg-tts').close();
  $('b-test').onclick = () => { pickVoice(); if(!speak('你好，我们一起学中文。')) alert('Nessuna voce cinese disponibile. Segui le istruzioni per installarla.'); drawMemoria(); };
}
function warnings(){
  const w = [];
  if(!STORAGE_OK) w.push('<div class="banner"><b>Il browser non salva.</b> Stai aprendo il file in locale e il salvataggio automatico è bloccato: usa <b>Memoria → Esporta su file</b> prima di chiudere, altrimenti perdi i progressi. Se la metti online il problema non c\u2019è.</div>');
  if(!TTS.ready) w.push('<div class="banner"><b>Voce cinese assente.</b> Dove serve il parlato mostro il pinyin. Istruzioni in <b>Memoria → Come installare la voce</b>.</div>');
  $('warn').innerHTML = w.join('');
}
window.addEventListener('load', async () => {
  pickVoice();
  if('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => { pickVoice(); warnings(); };
  sizePaper(); bindInk(); makeWriter(); bindGlobal();
  await loadAll();
  warnings(); show('profili');
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => {
    if(Math.abs(targetSize() - SZ) < 26) return;
    if($('scr-gioco').classList.contains('hide')){ sizePaper(); makeWriter(); return; }
    if(W) W.cancelQuiz();
    if(stripActive()){ writers = []; buildStrip().then(() => startChar()); return; }
    sizePaper(); makeWriter(); startChar();
  }, 260); });
  if('serviceWorker' in navigator && location.protocol === 'https:')
    navigator.serviceWorker.register('./sw.js').catch(() => {});
});
window.ZT = { get S(){ return S; }, get MEM(){ return MEM; }, get W(){ return W; }, get SZ(){ return SZ; },
              get USERS(){ return USERS; }, V, TTS, show, enter, openCard, blankStats, drawItem,
              nextItem, buildDeck, openSetup, pref, refreshSurface, finePartita, drawCups, drawFamiglia, drawProfiles, openSync, pushNow, DB,
              applyLayout, get writers(){ return writers; }, get INK(){ return INK; } };
