/* Petit Chef · Paris — mobile-first touch cooking game (portrait) */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const A = n => `assets/${n}.png`;
function el(tag, cls, parent, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  if (parent) parent.appendChild(e);
  return e;
}
function img(name, cls, parent) {
  const e = el('img', cls, parent); e.src = A(name); e.alt = ''; e.draggable = false; return e;
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const store = {
  get(k, d) { try { const v = localStorage.getItem('petitchef_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('petitchef_' + k, JSON.stringify(v)); } catch (e) {} }
};

/* ------------------------------------------------------------------ RECIPES */
const RECIPES = [
  { id: 'soupe', name: 'French Onion Soup', en: 'Caramelised onions, broth & gruyère', label: 'lbl_soupe', dish: 's10', wall: 'scene_kitchen', steps: [
    { type: 'chop', t: 'Slice the onions', h: 'Chop down with the knife', frames: ['onion', 'garliccut2', 'garliccut3', 'garliccut4', 'onioncut1', 'onioncut2', 'onioncut3', 'onioncut4', 'onion_slices', 's1'], n: 12, under: 'board', chips: ['#fff8e8', '#f1e2c0', '#e8c98a'] },
    { type: 'stir', t: 'Caramelise', h: 'Draw circles to stir', frames: ['s2', 's3'], turns: 3, tool: 'woodspoon', inner: [35, 28, 45, 42], streak: 'rgba(255,236,190,.3)', specks: ['#f7e3a0', '#e9b44c', '#fff3c8', '#c98a2e', '#a8641e'], wake: '#fff3c8aa' },
    { type: 'hold', t: 'Pour the broth', h: 'Hold… release in the green!', frames: ['s3', 's4', 's4'], gl: 'Broth', fill: '', speed: .42, ripple: [40, 55] },
    { type: 'drag', t: 'Add the croutons', h: 'Drag the bread into the soup', frames: ['s5', 's6'], item: 'baguette' },
    { type: 'rub', t: 'Grate the gruyère', h: 'Rub over the bowl to sprinkle', frames: ['s6', 's7', 's8'], dist: 1500, fx: ['#ffe07a', '#f5c842', '#fff2b0'], tool: 'gruyere' },
    { type: 'heat', t: 'Grill in the oven', h: 'Tap when the needle is in the gold', frames: ['s8', 's10'], speed: .95 },
  ] },
  { id: 'escargots', name: 'Escargots', en: 'Snails in garlic-parsley butter', label: 'lbl_escargot', dish: 'eplate', wall: 'scene_bistro', steps: [
    { type: 'chop', t: 'Chop garlic & parsley', h: 'Chop down with the knife', frames: ['garlic', 'garliccut1', 'garliccut2', 'garliccut3', 'garliccut4', 'eboard'], n: 11, chips: ['#fffbe8', '#f2e6c4', '#5fae45'] },
    { type: 'stir', t: 'Mix the herb butter', h: 'Draw circles to mix', frames: ['garlicbutter_clean'], turns: 3, tool: 'woodspoon', inner: [36, 24, 46, 42], streak: 'rgba(255,255,210,.32)', streak2: 'rgba(60,140,50,.4)', specks: ['#3f9a3a', '#6cc04a', '#2d7a22', '#f6f1c0'], wake: '#fffbd0aa' },
    { type: 'tap', t: 'Fill the shells', h: 'Tap each shell as it glows', base: 'shell0', done: 'shell2', k: 6, win: 1300, tool: 'pipingbag' },
    { type: 'heat', t: 'Cook!', h: 'Tap when the needle is in the gold', frames: ['pan3', 'pan4'], speed: 1.15 },
    { type: 'rub', t: 'Plate & garnish', h: 'Rub to sprinkle fresh parsley', frames: ['dish1', 'dish2'], dist: 1200, fx: ['#3f9a3a', '#6cc04a', '#2d7a22'], tool: 'parsley_ch', size: [4, 7] },
  ] },
  { id: 'tartare', name: 'Beef Tartare', en: 'Hand-cut raw beef with egg yolk', label: 'lbl_tartare', dish: 'tplate', wall: 'scene_bistro', steps: [
    { type: 'chop', t: 'Dice the beef', h: 'Chop down with the knife', frames: ['steak', 'beefcut1', 'beefcut2', 'beefcut3', 'beefcut4', 'beefcut5', 'cubes'], n: 12, under: 'board', chips: ['#c8283a', '#e0505c', '#f3d6c8'] },
    { type: 'order', t: 'Add the ingredients', h: 'Tap them in the chalkboard order', start: 'beefbowl', seq: [
      { icon: 'i_beef', n: 'Beef', f: 'm1' }, { icon: 'i_egg', n: 'Egg', f: 'm2' }, { icon: 'i_mustard', n: 'Mustard', f: 'm3' },
      { icon: 'i_capers', n: 'Capers', f: 'm4' }, { icon: 'i_onion', n: 'Onion', f: 'm4' }, { icon: 'i_herbs', n: 'Herbs', f: 'm5' } ] },
    { type: 'stir', t: 'Mix it up', h: 'Draw circles to mix', frames: ['beefbowl'], turns: 3, tool: 'woodspoon', inner: [41, 24, 50, 30], streak: 'rgba(255,200,60,.25)', streak2: 'rgba(80,150,60,.4)', specks: ['#3f9a3a', '#6cc04a', '#ffc21a', '#556b2f', '#e3c4f0', '#e8c24a', '#ffd24a'], wake: '#ffd24a99' },
    { type: 'hold', t: 'Shape the tartare', h: 'Hold to press… release in the green!', frames: ['r2', 'r3', 'r4'], gl: 'Press', fill: 'press', speed: .5, press: true },
    { type: 'drag', t: 'Add the egg yolk', h: 'Drag the egg on top', frames: ['r4', 'r5'], item: 'egg' },
  ] },
  { id: 'croque', name: 'Croque Monsieur', en: 'Grilled ham & cheese with béchamel', label: 'lbl_croque', dish: 'c11', wall: 'scene_kitchen', steps: [
    { type: 'rub', t: 'Butter the bread', h: 'Rub to brush on butter', frames: ['c1', 'c1_butter'], dist: 1000, fx: ['#ffe58a', '#fff3c0'], tool: 'pastrybrush', smear: true },
    { type: 'order', t: 'Build the sandwich', h: 'Tap the layers in order', start: 'c1_butter', seq: [
      { icon: 'c3', n: 'Ham', f: 'c3' }, { icon: 'cheese', n: 'Cheese', f: 'c4' }, { icon: 'c1', n: 'Bread', f: 'c5' } ] },
    { type: 'rub', t: 'Spread the béchamel', h: 'Rub to spread the sauce', frames: ['c5', 'c6'], dist: 1000, fx: ['#fff6dc', '#f1e2b0'], tool: 'pastrybrush', smear: true },
    { type: 'rub', t: 'Top with gruyère', h: 'Rub to sprinkle cheese', frames: ['c6', 'c7'], dist: 1000, fx: ['#ffe07a', '#f5c842'], tool: 'gruyere' },
    { type: 'heat', t: 'Toast in the pan', h: 'Tap when the needle is in the gold', frames: ['c9', 'c10'], speed: 1.25 },
  ] },
  { id: 'creme', name: 'Crème Brûlée', en: 'Vanilla custard, burnt sugar', label: 'lbl_creme', dish: 'b10', wall: 'scene_kitchen', steps: [
    { type: 'chop', mode: 'tap', t: 'Crack the eggs', h: 'Tap the eggs to crack them', frames: ['eggs_whole', 'eggs_crack', 'eggs', 'b1'], n: 6, chips: ['#fffaf0', '#f2e3c8', '#e9c58f'] },
    { type: 'stir', t: 'Whisk', h: 'Fast circles to whisk!', frames: ['b4'], turns: 4, tool: 'whisk', inner: [39, 24, 50, 38], streak: 'rgba(255,255,255,.42)', specks: ['#fff8dc', '#ffffff', '#f3dd8a'], foam: true, fast: true, wake: '#ffffffcc' },
    { type: 'hold', t: 'Pour the cream', h: 'Hold… release in the green!', frames: ['b4', 'b3', 'b4'], gl: 'Cream', fill: 'cream', speed: .45, ripple: [48, 62] },
    { type: 'tap', t: 'Fill the ramekins', h: 'Tap each ramekin as it glows', base: 'ramekin', done: 'b7', k: 4, win: 1250, tool: 'measure' },
    { type: 'heat', t: 'Bake in the oven', h: 'Tap when the needle is in the gold', frames: ['oven', 'b7'], speed: 1.35 },
    { type: 'rub', t: 'Sprinkle the sugar', h: 'Rub to sprinkle sugar', frames: ['b7', 'b8'], dist: 1000, fx: ['#ffffff', '#f3ead2'], tool: 'sugar' },
    { type: 'hold', t: 'Torch it!', h: 'Hold the torch… release in the green!', frames: ['b8', 'b8', 'b10'], gl: 'Flame', fill: 'flame', speed: .55, burn: true, tool: 'torch' },
  ] },
];
const STEP_TIME = { chop: 12, stir: 12, hold: 12, drag: 10, rub: 12, heat: 10, order: 15, tap: 16 };

/* ------------------------------------------------------------------ AUDIO */
let AC = null, muted = store.get('muted', false);
function ac() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function tone(f, d = .08, type = 'square', v = .05, slide = 0, delay = 0) {
  if (muted) return; const a = ac(); if (!a) return;
  const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .02);
}
function noise(d = .12, v = .05, hp = 1200) {
  if (muted) return; const a = ac(); if (!a) return;
  const len = Math.floor(a.sampleRate * d), buf = a.createBuffer(1, len, a.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  f.type = 'highpass'; f.frequency.value = hp; g.gain.value = v;
  s.buffer = buf; s.connect(f); f.connect(g); g.connect(a.destination); s.start();
}
const SFX = {
  tap: () => tone(880, .05, 'square', .04),
  chop: () => { noise(.05, .09, 2000); tone(180, .05, 'square', .035); },
  tick: () => tone(1320, .025, 'square', .025),
  pour: () => tone(rand(500, 700), .05, 'triangle', .03, 150),
  sizzle: () => noise(.25, .025, 3000),
  good: () => [523, 659, 784].forEach((f, i) => tone(f, .1, 'square', .05, 0, i * .07)),
  great: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .11, 'square', .055, 0, i * .07)),
  bad: () => { tone(330, .14, 'square', .05, -120); tone(220, .2, 'square', .05, -80, .12); },
  crack: () => { noise(.05, .08, 2500); tone(900, .03, 'square', .03, -400); },
  thunk: () => { tone(140, .07, 'triangle', .09, -60); noise(.04, .06, 1500); },
  swish: (sp) => { noise(.07, .02 + Math.min(.03, sp * .004), 600 + sp * 120); },
  plop: () => { tone(300, .09, 'sine', .08, 300); },
  pop: () => tone(600, .07, 'square', .045, 500),
  fanfare: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i === 6 ? .35 : .12, 'square', .055, 0, i * .12)),
};
function buzz(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }

/* ------------------------------------------------------------------ SCREENS */
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
}
function syncMute() {
  document.querySelectorAll('.mute-btn').forEach(b => b.classList.toggle('off', muted));
}
document.querySelectorAll('.mute-btn').forEach(b => b.addEventListener('click', () => {
  muted = !muted; store.set('muted', muted); syncMute(); if (!muted) { ac(); SFX.tap(); } Music.sync();
}));
syncMute();

/* background music: seamless Web Audio loop */
const Music = {
  buf: null, src: null, gain: null, loading: false, vol: .55,
  async load() {
    if (this.buf || this.loading) return; const a = ac(); if (!a) return;
    this.loading = true;
    try {
      const data = await (await fetch('music.mp3')).arrayBuffer();
      this.buf = await new Promise((res, rej) => a.decodeAudioData(data, res, rej));
    } catch (e) { this.loading = false; return; }
    this.loading = false; this.sync();
  },
  trim() {
    const d = this.buf.getChannelData(0), n = d.length, th = .0008;
    let i = 0; while (i < n && Math.abs(d[i]) < th) i++;
    let j = n - 1; while (j > i && Math.abs(d[j]) < th) j--;
    return [i / this.buf.sampleRate, (j + 1) / this.buf.sampleRate];
  },
  start() {
    const a = ac(); if (!a || !this.buf || this.src) return;
    if (!this.gain) { this.gain = a.createGain(); this.gain.connect(a.destination); }
    this.gain.gain.cancelScheduledValues(a.currentTime);
    this.gain.gain.setValueAtTime(0, a.currentTime);
    this.gain.gain.linearRampToValueAtTime(this.vol, a.currentTime + 1.2);
    const s = a.createBufferSource(); s.buffer = this.buf; s.loop = true;
    const [l0, l1] = this.trim(); s.loopStart = l0; s.loopEnd = l1;
    s.connect(this.gain); s.start(0, l0); this.src = s;
  },
  stop() { if (this.src) { try { this.src.stop(); } catch (e) {} this.src.disconnect(); this.src = null; } },
  sync() { if (muted || document.hidden) this.stop(); else if (this.buf) this.start(); else this.load(); }
};
['pointerdown', 'touchend', 'click'].forEach(ev => document.addEventListener(ev, () => { if (!muted) Music.sync(); }, { passive: true }));
document.addEventListener('visibilitychange', () => Music.sync());

/* preload */
(function preload() {
  const names = new Set(['logo', 't_chef_kiss', 'bravo', 'star', 'btn_play3', 'board', 'face_happy', 'face_love', 'face_wow', 'face_laugh', 'face_grin', 'face_wink',
    'woodspoon', 'whisk', 'knife', 'pastrybrush', 'c1_butter', 'onioncut1', 'onioncut2', 'onioncut3', 'onioncut4', 'pipingbag', 'measure', 'torch', 'gruyere', 'brush', 'spatula', 'sugar', 'parsley_ch', 'baguette', 'egg', 'scene_kitchen', 'scene_bistro', 'scene_paris']);
  RECIPES.forEach(r => {
    names.add(r.dish);
    r.steps.forEach(s => {
      (s.frames || []).forEach(n => names.add(n));
      ['base', 'done', 'item', 'tool', 'start'].forEach(k => s[k] && names.add(s[k]));
      (s.seq || []).forEach(q => { names.add(q.icon); names.add(q.f); });
    });
  });
  names.forEach(n => { const i = new Image(); i.src = A(n); });
})();

/* title */
$('#btnPlay').addEventListener('click', () => { ac(); SFX.good(); buildMenu(); show('menu'); });
$('#menuBack').addEventListener('click', () => { SFX.tap(); show('title'); });

/* menu */
function starsHTML(n, size) {
  let h = '';
  for (let i = 0; i < 3; i++) h += `<img src="${A('star')}" class="${i < n ? 'on' : 'star-off'}" alt="" style="${size ? 'width:' + size + 'px' : ''}">`;
  return h;
}
function buildMenu() {
  const list = $('#recipeList'); list.innerHTML = '';
  RECIPES.forEach(r => {
    const best = store.get('best_' + r.id, null);
    const b = el('button', 'rcard', list);
    el('div', 'lbl', b).textContent = r.name; img(r.dish, 'dish', b);
    el('span', 'en', b, r.en);
    el('div', 'best', b, starsHTML(best ? best.stars : 0));
    b.addEventListener('click', () => { SFX.tap(); openIntro(r); });
  });
}

/* intro */
let current = null;
function openIntro(r) {
  current = r;
  $('#introLabel').textContent = r.name;
  $('#introDish').src = A(r.dish);
  $('#introEn').textContent = r.en;
  const ol = $('#introSteps'); ol.innerHTML = '';
  r.steps.forEach(s => el('li', '', ol, s.t));
  show('intro');
}
$('#introBack').addEventListener('click', () => { SFX.tap(); show('menu'); });
$('#btnCook').addEventListener('click', () => { ac(); SFX.good(); startRecipe(current); });

/* ------------------------------------------------------------------ GAME CORE */
const work = $('#work'), scene = $('#scene');
const G = { r: null, i: 0, scores: [], total: 0, run: null, rafId: 0, token: 0, paused: false };

function startRecipe(r) {
  G.r = r; G.i = 0; G.scores = []; G.total = 0;
  scene.style.backgroundImage = `url(${A(r.wall)})`;
  $('#hudName').textContent = r.name;
  $('#hudScore b').textContent = '0';
  show('game');
  setFace('face_happy');
  startStep();
}
function dots() {
  const d = $('#hudDots'); d.innerHTML = '';
  G.r.steps.forEach((s, i) => el('i', i < G.i ? 'done' : i === G.i ? 'now' : '', d));
}
function setFace(n, say) {
  const f = $('#chefFace'); f.src = A(n); f.classList.remove('jump'); void f.offsetWidth; f.classList.add('jump');
  const b = $('#bubble');
  if (say) { b.textContent = say; b.classList.add('show'); clearTimeout(setFace.t); setFace.t = setTimeout(() => b.classList.remove('show'), 1400); }
}
function banner(small, big, ms) {
  const b = $('#banner'); b.querySelector('span').innerHTML = `<small>${small}</small>${big}`;
  b.classList.add('show');
  return new Promise(res => setTimeout(() => { b.classList.remove('show'); setTimeout(res, 180); }, ms));
}
function stamp(text, cls) {
  const s = $('#stamp'); s.className = ''; s.textContent = text; void s.offsetWidth; s.className = 'show ' + (cls || '');
}

function stopRun() {
  cancelAnimationFrame(G.rafId);
  if (G.run && G.run.cleanup) G.run.cleanup();
  G.run = null;
}

async function startStep() {
  stopRun();
  const token = ++G.token;
  const step = G.r.steps[G.i];
  work.innerHTML = '';
  dots();
  $('#stepTitle').textContent = step.t;
  $('#stepHint').textContent = step.h;
  setBar(0);
  const limit = STEP_TIME[step.type] || 12;
  $('#hudTimer b').textContent = limit;
  $('#hudTimer').classList.remove('warn');

  const ctx = makeCtx(step, limit, token);
  const handlers = TYPES[step.type](ctx, step);
  await banner(`Step ${G.i + 1} / ${G.r.steps.length}`, step.t, 1050);
  if (token !== G.token) return;
  G.run = { step, ctx, h: handlers, cleanup: handlers.cleanup };
  ctx.started = performance.now();
  ctx.last = ctx.started;
  if (handlers.start) handlers.start();
  loop();
}

function loop() {
  const run = G.run; if (!run) return;
  const c = run.ctx, now = performance.now();
  let dt = Math.min(.05, (now - c.last) / 1000); c.last = now;
  if (G.paused) dt = 0;
  if (!c.finished) {
    c.elapsed += dt;
    const left = Math.max(0, c.limit - c.elapsed);
    const shown = Math.ceil(left);
    if (shown !== c.shown) {
      c.shown = shown; $('#hudTimer b').textContent = shown;
      $('#hudTimer').classList.toggle('warn', shown <= 3);
      if (shown <= 3 && shown > 0) SFX.tick();
    }
    if (run.h.update) run.h.update(dt);
    if (left <= 0 && !c.finished) {
      if (run.h.timeout) run.h.timeout(); else c.finish(Math.round(c.prog * 50));
    }
  }
  G.rafId = requestAnimationFrame(loop);
}

function setBar(p) { $('#stepBar div').style.width = (clamp(p, 0, 1) * 100) + '%'; }

function makeCtx(step, limit, token) {
  const c = {
    step, limit, token, elapsed: 0, prog: 0, finished: false, shown: limit,
    rect() { return work.getBoundingClientRect(); },
    plate: null, item: null, under: null,
    mkPlate(frame, under) {
      c.plate = el('div', 'plate', work);
      if (under) c.under = img(under, 'under', c.plate);
      c.item = img(frame, 'item', c.plate);
      return c.item;
    },
    setFrame(n, quiet) {
      if (!c.item || c.item.dataset.f === n) return;
      c.item.dataset.f = n; c.item.src = A(n);
      if (!quiet) { c.item.classList.remove('pop'); void c.item.offsetWidth; c.item.classList.add('pop'); }
      if (c.onFrame) c.onFrame(n);
    },
    frameAt(p, quiet) {
      const f = step.frames; if (!f || !f.length) return;
      c.setFrame(f[Math.min(f.length - 1, Math.floor(clamp(p, 0, 1) * (f.length - 1) + 1e-4))], quiet);
    },
    progress(p) { c.prog = clamp(p, 0, 1); setBar(c.prog); },
    shake() { if (!c.item) return; c.item.classList.remove('shake'); void c.item.offsetWidth; c.item.classList.add('shake'); },
    itemRect() {
      const r = c.item.getBoundingClientRect(), w = c.rect();
      const nw = c.item.naturalWidth || r.width, nh = c.item.naturalHeight || r.height;
      const k = Math.min(r.width / nw, r.height / nh), cw = nw * k, ch = nh * k;
      const x = r.left - w.left + (r.width - cw) / 2, y = r.top - w.top + (r.height - ch) / 2;
      return { x, y, w: cw, h: ch, cx: x + cw / 2, cy: y + ch / 2 };
    },
    timeScore(par) {
      par = par || c.limit * .45;
      return Math.round(clamp(100 - Math.max(0, c.elapsed - par) * (40 / Math.max(1, c.limit - par)), 60, 100));
    },
    ghost(kind, x, y, extra) {
      const g = el('div', 'fx ghost ' + kind, work);
      g.style.left = (x - 27) + 'px'; g.style.top = (y - 27) + 'px';
      if (extra) for (const k in extra) g.style.setProperty(k, extra[k]);
      c.ghostEl = g; return g;
    },
    hideGhost() { if (c.ghostEl) { c.ghostEl.remove(); c.ghostEl = null; } },
    finish(score) {
      if (c.finished || token !== G.token) return;
      c.finished = true; c.hideGhost();
      score = Math.round(clamp(score, 0, 100));
      stepDone(score);
    }
  };
  return c;
}

function fx(cls, x, y, style, ms) {
  const e = el('div', 'fx ' + cls, work);
  e.style.left = x + 'px'; e.style.top = y + 'px';
  if (style) for (const k in style) { if (k.startsWith('--')) e.style.setProperty(k, style[k]); else e.style[k] = style[k]; }
  setTimeout(() => e.remove(), ms || 700);
  return e;
}
function sparkles(x, y, n = 6) {
  for (let i = 0; i < n; i++) {
    const s = el('img', 'fx spark', work); s.src = A('star');
    s.style.left = (x + rand(-60, 60)) + 'px'; s.style.top = (y + rand(-50, 40)) + 'px';
    s.style.animationDelay = (i * 40) + 'ms';
    setTimeout(() => s.remove(), 900);
  }
}
function crumbs(x, y, colors, n = 4, spread = 18, fallMin = 20, fallMax = 60) {
  for (let i = 0; i < n; i++) {
    fx('crumb', x + rand(-spread, spread), y + rand(-spread, spread), {
      background: colors[(Math.random() * colors.length) | 0],
      '--dx': rand(-10, 10) + 'px', '--dy': rand(fallMin, fallMax) + 'px',
      width: (5 + (Math.random() * 5 | 0)) + 'px', height: (4 + (Math.random() * 4 | 0)) + 'px'
    }, 650);
  }
}

/* rating */
function rate(score) {
  if (score >= 85) return { txt: 'PERFECT!', cls: 'p', face: 'face_love', say: 'Magnificent!', stars: 3 };
  if (score >= 65) return { txt: 'GREAT!', cls: '', face: 'face_laugh', say: 'Great job!', stars: 2 };
  if (score >= 40) return { txt: 'GOOD', cls: '', face: 'face_grin', say: 'Not bad…', stars: 1 };
  return { txt: 'OOPS…', cls: 'bad', face: 'face_wow', say: 'Oh no!', stars: 0 };
}

function stepDone(score) {
  const rt = rate(score);
  G.scores.push(score);
  const timeLeft = G.run ? Math.max(0, G.run.ctx.limit - G.run.ctx.elapsed) : 0;
  G.total += score * 10 + Math.round(timeLeft * 15);
  $('#hudScore b').textContent = G.total;
  setBar(1);
  if (score >= 85) SFX.great(); else if (score >= 40) SFX.good(); else SFX.bad();
  buzz(score >= 40 ? [20, 40, 20] : 120);
  setFace(rt.face, rt.say);
  stamp(rt.txt, rt.cls);
  if (score >= 65 && G.run && G.run.ctx.item) { const r = G.run.ctx.itemRect(); sparkles(r.cx, r.cy, 7); }
  const token = G.token;
  setTimeout(() => {
    if (token !== G.token) return;
    G.i++;
    if (G.i >= G.r.steps.length) endRecipe(); else startStep();
  }, 1350);
}

function endRecipe() {
  stopRun(); G.token++;
  const r = G.r;
  const avg = G.scores.reduce((a, b) => a + b, 0) / G.scores.length;
  const stars = avg >= 85 ? 3 : avg >= 65 ? 2 : avg >= 35 ? 1 : 0;
  const prev = store.get('best_' + r.id, null);
  const isBest = !prev || G.total > prev.score;
  if (isBest) store.set('best_' + r.id, { score: G.total, stars: Math.max(stars, prev ? prev.stars : 0) });
  else if (stars > prev.stars) store.set('best_' + r.id, { score: prev.score, stars });

  $('#resDish').src = A(r.dish);
  const rs = $('#resStars'); rs.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const s = img('star', i < stars ? 'on' : 'star-off', rs);
    s.style.animationDelay = (.3 + i * .25) + 's';
  }
  $('#resScore').textContent = G.total.toLocaleString('en-US') + ' pts';
  const best = $('#resBest');
  best.className = isBest && prev ? 'new' : '';
  best.textContent = isBest && prev ? '★ New high score! ★' : prev ? `Best: ${prev.score.toLocaleString('en-US')}` : '';
  const st = $('#resSteps'); st.innerHTML = '';
  r.steps.forEach((s, i) => el('div', '', st, `<span>${s.t}</span><b>${rate(G.scores[i]).txt.replace('!', '')}</b>`));
  show('result');
  SFX.fanfare(); buzz([30, 60, 30, 60, 80]);
}
$('#btnAgain').addEventListener('click', () => { SFX.tap(); startRecipe(G.r); });
$('#btnMenu').addEventListener('click', () => { SFX.tap(); buildMenu(); show('menu'); });
$('#btnQuit').addEventListener('click', () => { SFX.tap(); stopRun(); G.token++; $('#banner').classList.remove('show'); buildMenu(); show('menu'); });
document.addEventListener('visibilitychange', () => { G.paused = document.hidden; });

/* ------------------------------------------------------------------ INPUT */
let activePointer = null;
function pt(e) { const r = work.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, id: e.pointerId }; }
work.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (!G.run || G.run.ctx.finished) return;
  if (activePointer != null && activePointer !== e.pointerId) return;
  activePointer = e.pointerId;
  try { work.setPointerCapture(e.pointerId); } catch (_) {}
  ac();
  G.run.ctx.hideGhost();
  G.run.h.down && G.run.h.down(pt(e));
});
work.addEventListener('pointermove', e => {
  if (e.pointerId !== activePointer || !G.run || G.run.ctx.finished) return;
  e.preventDefault();
  const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  (evs.length ? evs : [e]).forEach(ev => G.run.h.move && G.run.h.move(pt(ev)));
});
function up(e) {
  if (e.pointerId !== activePointer) return;
  activePointer = null;
  if (!G.run || G.run.ctx.finished) return;
  G.run.h.up && G.run.h.up(pt(e));
}
work.addEventListener('pointerup', up);
work.addEventListener('pointercancel', up);
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('contextmenu', e => e.preventDefault());

/* ------------------------------------------------------------------ MINI-GAMES */
/* ---------- motion helpers ---------- */
function replay(e, cls) { if (!e) return; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); }
function pick(a) { return a[(Math.random() * a.length) | 0]; }
function chips(x, y, colors, n, power) {
  for (let i = 0; i < n; i++) {
    const sz = 4 + (Math.random() * 6 | 0);
    fx('chip', x + rand(-6, 6), y + rand(-4, 4), {
      background: pick(colors), width: sz + 'px', height: (sz * rand(.6, 1)) + 'px',
      '--dx': rand(-1, 1) * power + 'px', '--dy': -rand(.4, 1) * power * .7 + 'px', '--r': rand(-400, 400) + 'deg'
    }, 650);
  }
}
/* follows the finger with a little lag + tilt, like a real hand */
function makeTool(name, cls) {
  const t = img(name, 'tool ' + (cls || ''), work);
  const st = { x: 0, y: 0, tx: 0, ty: 0, rot: 0, trot: 0, shown: false, extra: '' };
  t.style.display = 'none';
  return {
    el: t,
    to(p, rot) { st.tx = p.x; st.ty = p.y; if (rot != null) st.trot = rot; if (!st.shown) { st.x = p.x; st.y = p.y; st.shown = true; t.style.display = ''; } },
    hide() { st.shown = false; t.style.display = 'none'; },
    set extra(v) { st.extra = v; },
    tick() {
      if (!st.shown) return;
      st.x += (st.tx - st.x) * .55; st.y += (st.ty - st.y) * .55; st.rot += (st.trot - st.rot) * .3;
      t.style.left = st.x + 'px'; t.style.top = st.y + 'px';
      t.style.setProperty('--rot', st.rot + 'deg');
    }
  };
}

const TYPES = {

  /* CHOP: a knife follows the finger; every downward stroke is a real chop */
  chop(c, s) {
    c.mkPlate(s.frames[0], s.under);
    const n = s.n || 8, tapMode = s.mode === 'tap';
    const col = s.chips || ['#ffffff', '#f6e7c4'];
    let count = 0, stroke = null, knife = null;
    function hit(p) {
      count++;
      const r = c.itemRect();
      const x = p ? clamp(p.x, r.x + 10, r.x + r.w - 10) : r.cx;
      if (tapMode) {
        SFX.crack(); buzz(18);
        replay(c.item, 'crackit');
        chips(x, p ? p.y : r.cy, col, 6, 50);
        fx('yolk', x - 7, (p ? p.y : r.cy) + 4, null, 700);
      } else {
        SFX.chop(); SFX.thunk(); buzz([8, 20, 8]);
        if (knife) replay(knife.el, 'chop');
        replay(c.item, 'chopped');
        if (c.under) replay(c.under, 'boardhit');
        fx('cutline', x - 1, r.y + r.h * .12, { height: (r.h * .76) + 'px' }, 160);
        for (let i = 0; i < 3; i++) {
          const sz = rand(3, 6);
          fx('crumb2', x + rand(-6, 6), r.y + r.h * rand(.45, .75), { width: sz + 'px', height: sz * .7 + 'px', background: pick(col), '--dx': rand(-16, 16) + 'px', '--dy': rand(14, 30) + 'px', '--r': rand(-90, 90) + 'deg' }, 520);
        }
      }
      c.progress(count / n); c.frameAt(count / n, !tapMode);
      if (count >= n) c.finish(c.timeScore());
    }
    return {
      start() {
        const r = c.itemRect(); c.ghost(tapMode ? 'tap' : 'swipe', r.cx, r.cy);
        if (!tapMode) { knife = makeTool('knife', 'knife'); knife.to({ x: r.cx + 20, y: r.y + 10 }, -14); }
      },
      down(p) {
        if (tapMode) { const r = c.itemRect(); if (Math.abs(p.x - r.cx) < r.w * .7 && Math.abs(p.y - r.cy) < r.h * .8) hit(p); return; }
        stroke = { x: p.x, y: p.y, used: false };
        knife.to(p, -22);
      },
      move(p) {
        if (!knife) return;
        knife.to(p, stroke && !stroke.used ? -22 : -10);
        if (!stroke || stroke.used) return;
        const dx = p.x - stroke.x, dy = p.y - stroke.y;
        if (dy > 34 && Math.abs(dy) > Math.abs(dx) * .5) { stroke.used = true; hit(p); }
        else if (dy < -10) { stroke.y = p.y; stroke.x = p.x; } /* lifting the knife re-arms the chop */
      },
      up() { stroke = null; if (knife) knife.to({ x: knife.el.offsetLeft, y: knife.el.offsetTop }, -14); },
      update() { if (knife) knife.tick(); },
      timeout() { c.finish(count / n * 55); }
    };
  },

  /* STIR: clean bowl + a living food surface that swirls under a spoon/whisk you hold */
  stir(c, s) {
    c.mkPlate(s.frames[0]);
    const target = (s.turns || 3) * Math.PI * 2;
    const [rx, ry, icx, icy] = s.inner || [36, 24, 50, 45];
    let acc = 0, ang = 0, vel = 0, last = null, quarter = 0, outer, inner, foam, tool, mix, wakeT = 0, down = false, t = 0;
    function geo() { const r = c.itemRect(); return { cx: r.x + r.w * icx / 100, cy: r.y + r.h * icy / 100, ax: r.w * rx / 100, ay: r.h * ry / 100 }; }
    function layer(parent, inset, n) {
      const L = el('div', 'mixlayer', parent); L.style.inset = inset + '%';
      L.style.backgroundImage = spiral(s.streak, s.streak2, inset ? 3 : 4, inset ? -1 : 1);
      L.style.backgroundSize = '100% 100%';
      for (let i = 0; i < n; i++) {
        const sp = el('i', 'speck', L), a = Math.random() * Math.PI * 2, rr = Math.sqrt(rand(.03, .85)) * 50, sz = rand(4, 9);
        Object.assign(sp.style, { left: `calc(${50 + Math.cos(a) * rr}% - ${sz / 2}px)`, top: `calc(${50 + Math.sin(a) * rr}% - ${sz / 2}px)`, width: sz + 'px', height: sz * rand(.6, 1) + 'px', background: pick(s.specks), transform: `rotate(${rand(0, 180)}deg)` });
      }
      return L;
    }
    function spiral(c1, c2, arms, dir) {
      let p = '';
      for (let k = 0; k < arms; k++) {
        const col = (k % 2 && c2) ? c2 : c1;
        let d = '';
        for (let i = 0; i <= 24; i++) {
          const f = i / 24, th = k * 2 * Math.PI / arms + dir * f * 3.4, r = 4 + f * 44;
          d += (i ? 'L' : 'M') + (50 + Math.cos(th) * r).toFixed(1) + ' ' + (50 + Math.sin(th) * r).toFixed(1);
        }
        p += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${k % 2 ? 3 : 5}" stroke-linecap="round"/>`;
      }
      return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>${p}</svg>`)}")`;
    }
    return {
      start() {
        const E = geo(), pr = c.plate.getBoundingClientRect(), w = c.rect(), ox = pr.left - w.left, oy = pr.top - w.top;
        mix = el('div', 'mixwrap', c.plate);
        Object.assign(mix.style, { left: (E.cx - E.ax - ox) + 'px', top: (E.cy - E.ay - oy) + 'px', width: 2 * E.ax + 'px', height: 2 * E.ay + 'px' });
        const sq = el('div', 'mixsq', mix), D = 2 * E.ax;
        Object.assign(sq.style, { width: D + 'px', height: D + 'px', top: (E.ay - E.ax) + 'px', transform: `scaleY(${E.ay / E.ax})` });
        outer = layer(sq, 0, s.fast ? 14 : 24); inner = layer(sq, 28, s.fast ? 6 : 10);
        if (s.foam) {
          foam = el('div', 'foam', mix);
          for (let i = 0; i < 34; i++) { const b = el('i', '', foam), sz = rand(3, 8); Object.assign(b.style, { left: rand(8, 88) + '%', top: rand(12, 82) + '%', width: sz + 'px', height: sz + 'px' }); }
        }
        tool = makeTool(s.tool || 'woodspoon', 'mixtool' + (s.tool === 'whisk' ? ' whisktool' : ''));
        tool.el.style.width = Math.round(c.itemRect().w * (s.tool === 'whisk' ? .42 : .46)) + 'px';
        tool.to({ x: E.cx + E.ax * .35, y: E.cy - E.ay * .1 }, 0);
        const g = c.ghost('circle', E.cx, E.cy); g.style.transformOrigin = '27px 27px';
      },
      down(p) { down = true; last = null; this.move(p); },
      move(p) {
        const E = geo();
        let dx = (p.x - E.cx) / E.ax, dy = (p.y - E.cy) / E.ay;
        const len = Math.hypot(dx, dy);
        if (len > .8) { dx *= .8 / len; dy *= .8 / len; }
        const tip = { x: E.cx + dx * E.ax, y: E.cy + dy * E.ay };
        tool.to(tip, dx * 20 + Math.sin(t * 30) * (Math.abs(vel) > .05 ? 4 : 0));
        wakeT++;
        if (wakeT % 2 === 0 && len > .1) { const wk = fx('wake', tip.x - 14, tip.y - 6, { '--wk': s.wake || '#fff8' }, 520); wk.style.transform = `rotate(${Math.atan2(dy, dx) * 57 + 90}deg)`; }
        if (len < .12) { last = null; return; }
        const a = Math.atan2(dy, dx);
        if (last != null) {
          let d = a - last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
          d = clamp(d, -.6, .6);
          acc += Math.abs(d); vel = clamp(vel + d * .9, -1.4, 1.4);
          const q = Math.floor(acc / (Math.PI / 2));
          if (q > quarter) {
            quarter = q; SFX.swish(Math.abs(vel) * 10);
            if (Math.random() < .6) chips(tip.x, tip.y, s.specks, 2, 16);
          }
          c.progress(acc / target); c.frameAt(acc / target);
          if (acc >= target) c.finish(c.timeScore());
        }
        last = a;
      },
      up() { down = false; last = null; },
      update(dt) {
        t += dt;
        ang += vel * (s.fast ? 1.5 : 1) * dt * 9; vel *= Math.pow(.25, dt);
        if (outer) {
          outer.style.transform = `rotate(${ang * 57.3}deg)`;
          inner.style.transform = `rotate(${ang * 57.3 * 1.8}deg)`;
          mix.style.opacity = .6 + Math.min(.4, Math.abs(vel) * .5);
          if (foam) foam.style.opacity = Math.min(1, c.prog * 1.2);
        }
        const sl = clamp(vel, -1, 1);
        c.plate.style.transform = `translate(-50%,-50%) translate(${Math.sin(ang * 2) * 3 * Math.abs(sl)}px, 0) rotate(${sl * 2}deg)`;
        if (tool) tool.tick();
      },
      timeout() { c.finish(acc / target * 55); }
    };
  },

  /* HOLD: pour (liquid ripples, pot bobs), press (food squashes), torch (sugar browns) */
  hold(c, s) {
    c.mkPlate(s.frames[0]);
    const zone = [rand(.6, .7), 0]; zone[1] = zone[0] + .16;
    const gauge = el('div', 'gauge-v', work);
    const z = el('div', 'zone', gauge); z.style.bottom = zone[0] * 100 + '%'; z.style.height = (zone[1] - zone[0]) * 100 + '%';
    const mid = (zone[0] + zone[1]) / 2;
    const zg = el('div', 'zone gold', gauge); zg.style.bottom = (mid - .025) * 100 + '%'; zg.style.height = '5%';
    const fill = el('div', 'fill ' + (s.fill || ''), gauge);
    el('div', 'gauge-lbl', work, s.gl || '');
    let level = 0, holding = false, used = false, tAcc = 0, rAcc = 0, tool = null, t = 0;
    function look() {
      if (s.press) c.item.style.transform = `scale(${1 + level * .07}, ${1 - level * .16})`;
      if (s.fill === 'flame') c.item.style.filter = `sepia(${level * .55}) saturate(${1 + level * .9}) brightness(${1 - level * .18}) drop-shadow(0 8px 0 #0002)`;
    }
    function release() {
      if (!holding) return; holding = false; used = true;
      let score;
      if (level >= zone[0] && level <= zone[1]) score = 100 - Math.abs(level - mid) / ((zone[1] - zone[0]) / 2) * 30;
      else if (level < zone[0]) score = level / zone[0] * 55;
      else score = 45 - (level - zone[1]) * 150;
      c.item.style.transform = ''; c.item.style.filter = '';
      c.setFrame(s.frames[2]); replay(c.item, 'plop'); SFX.plop();
      if (s.burn && level > zone[1]) c.item.classList.add('burnt');
      if (tool) tool.hide();
      c.finish(score);
    }
    return {
      start() {
        const r = c.itemRect(); c.ghost('hold', r.cx, r.cy);
        if (s.tool) tool = makeTool(s.tool, 'torchtool');
      },
      down() {
        if (used) return; holding = true; c.setFrame(s.frames[1]); buzz(15);
        if (!s.press && !tool) c.item.classList.add('pouring');
      },
      up() { c.item.classList.remove('pouring'); release(); },
      update(dt) {
        t += dt;
        if (tool) {
          const r = c.itemRect();
          tool.to({ x: r.cx + r.w * .28 + Math.sin(t * 9) * 6, y: r.y + r.h * .15 + Math.cos(t * 7) * 4 }, holding ? -35 + Math.sin(t * 14) * 4 : -15);
          tool.tick();
        }
        if (!holding) return;
        level += dt * (s.speed || .45) * (1 + level * .5);
        fill.style.height = Math.min(1, level) * 100 + '%';
        c.progress(level / mid); look();
        tAcc += dt; if (tAcc > .09) { tAcc = 0; s.fill === 'flame' || s.press ? SFX.sizzle() : SFX.pour(); }
        if (s.press) { if (Math.random() < .2) buzz(6); }
        const r = c.itemRect();
        if (s.ripple) {
          rAcc += dt; if (rAcc > .22) { rAcc = 0; fx('ripple', r.x + r.w * s.ripple[0] / 100 - 20, r.y + r.h * s.ripple[1] / 100 - 6, null, 700); }
        }
        if (s.fill === 'flame') {
          chips(r.cx + rand(-r.w * .3, r.w * .3), r.y + r.h * .3, ['#ffb52e', '#ff7a1f', '#fff1a0'], 1, 25);
          if (Math.random() < .25) fx('ember', r.cx + rand(-r.w * .3, r.w * .3), r.y + r.h * .3, null, 600);
        }
        if (level >= 1) {
          holding = false; used = true; c.item.classList.remove('pouring');
          c.item.style.transform = ''; c.item.style.filter = '';
          c.setFrame(s.frames[2]);
          if (s.burn) c.item.classList.add('burnt');
          if (tool) tool.hide();
          setFace('face_wow', s.burn ? 'Burnt!' : 'Too much!');
          c.finish(12);
        }
      },
      timeout() { if (holding) release(); else c.finish(level ? 30 : 0); }
    };
  },

  /* HEAT: the pan sizzles and jumps, steam rises; tap in the gold */
  heat(c, s) {
    c.mkPlate(s.frames[0]);
    c.item.classList.add('sizzling');
    const g = el('div', 'gauge-h', work);
    const gz = el('div', 'zone', g); gz.style.left = '34%'; gz.style.width = '32%';
    const gg = el('div', 'zone gold', g); gg.style.left = '45%'; gg.style.width = '10%';
    const needle = el('div', 'needle', g);
    el('div', 'gauge-cap', work, 'Tap at the right moment!');
    let pos = 0, dir = 1, steamT = 0, sizT = 0, bubT = 0, done = false, live = false;
    return {
      start() { live = true; const r = c.itemRect(); c.ghost('tap', r.cx, r.cy); },
      down() {
        if (done || !live) return; done = true;
        const d = Math.abs(pos - .5);
        const score = d <= .05 ? 100 : d <= .16 ? 92 - (d - .05) * 250 : Math.max(10, 60 - (d - .16) * 160);
        c.item.classList.remove('sizzling');
        c.setFrame(s.frames[s.frames.length - 1]); replay(c.item, 'flipup');
        if (d > .3 && pos > .5) c.item.classList.add('burnt');
        c.finish(score);
      },
      update(dt) {
        if (done) return;
        const sp = (s.speed || 1) * (1 + c.elapsed * .04);
        pos += dir * dt * sp; if (pos > 1) { pos = 1; dir = -1; } if (pos < 0) { pos = 0; dir = 1; }
        needle.style.left = pos * 100 + '%';
        const heat = 1 - Math.abs(pos - .5) * 1.2;
        const r = c.itemRect();
        steamT += dt; if (steamT > .22 - heat * .1) { steamT = 0; fx('steam', r.cx + rand(-r.w * .3, r.w * .3) - 11, r.y + r.h * .25, null, 1200); }
        bubT += dt; if (bubT > .15) { bubT = 0; fx('bubble', r.cx + rand(-r.w * .3, r.w * .3), r.y + r.h * rand(.25, .5), null, 500); }
        sizT += dt; if (sizT > .45) { sizT = 0; SFX.sizzle(); }
      },
      timeout() { c.item.classList.remove('sizzling'); c.finish(15); }
    };
  },

  /* RUB: the tool sways with your strokes and toppings land and stay on the food */
  rub(c, s) {
    c.mkPlate(s.frames[0]);
    const target = s.dist || 1200;
    let dist = 0, last = null, crumbT = 0, tool = null, sndT = 0;
    const deps = [];
    const scale = () => 390 / Math.max(1, c.rect().width);
    function deposit(x, y) {
      const [a, b] = s.size || (s.smear ? [9, 16] : [4, 8]);
      const sz = rand(a, b);
      const d = fx(s.smear ? 'smear' : 'dep', x - sz / 2, y - sz / 2, { width: sz + 'px', height: (s.smear ? sz * .6 : sz * rand(.5, 1)) + 'px', background: pick(s.fx || ['#fff']), '--r': rand(-60, 60) + 'deg' }, 999999);
      deps.push(d); if (deps.length > 170) deps.shift().remove();
    }
    return {
      start() {
        const r = c.itemRect(); c.ghost('rub', r.cx, r.cy);
        if (s.tool) tool = makeTool(s.tool, 'rubtool' + (s.tool === 'pastrybrush' ? ' brushtool' : ''));
      },
      down(p) { last = p; if (tool) tool.to(p, 0); this.move(p); },
      move(p) {
        if (!last) { last = p; return; }
        const vx = p.x - last.x, vy = p.y - last.y;
        if (tool) tool.to(p, clamp(vx * 2.2, -28, 28));
        const r = c.itemRect();
        const over = p.x > r.x - 10 && p.x < r.x + r.w + 10 && p.y > r.y - 40 && p.y < r.y + r.h + 10;
        const d = Math.hypot(vx, vy) * scale();
        last = p;
        if (!over) return;
        dist += Math.min(d, 60);
        crumbT += d;
        if (crumbT > 10) {
          crumbT = 0;
          const tx = clamp(p.x + rand(-14, 14), r.x + r.w * .12, r.x + r.w * .88), ty = clamp(p.y + rand(6, 26), r.y + r.h * .15, r.y + r.h * .7);
          deposit(tx, ty);
          if (!s.smear) crumbs(p.x, p.y + 6, s.fx || ['#fff'], 1, 8, 10, 25);
        }
        sndT += d; if (sndT > 60) { sndT = 0; noise(.04, .025, s.smear ? 1500 : 4000); }
        if (Math.random() < .08) replay(c.item, 'nudge');
        const before = c.item.dataset.f;
        c.progress(dist / target); c.frameAt(dist / target);
        if (c.item.dataset.f !== before) deps.splice(0).forEach(e => e.classList.add('melt'));
        if (dist >= target) { deps.forEach(e => e.classList.add('melt')); c.finish(c.timeScore()); }
      },
      up() { last = null; if (tool) tool.hide(); },
      update() { if (tool) tool.tick(); },
      timeout() { c.finish(dist / target * 55); }
    };
  },

  /* ORDER: each ingredient flies in an arc into the bowl, which bounces */
  order(c, s) {
    c.mkPlate(s.start);
    c.plate.style.top = '50%'; c.plate.style.height = '37%';
    const chalk = el('div', 'chalk', work);
    el('b', '', chalk, 'Recipe');
    const rows = s.seq.map(q => el('div', '', chalk, q.n));
    const tray = el('div', 'ingr', work);
    const btns = s.seq.map((q, i) => { const b = el('button', '', tray); img(q.icon, '', b); b.dataset.i = i; return b; });
    btns.sort(() => Math.random() - .5).forEach(b => tray.appendChild(b));
    let k = 0, mistakes = 0, flying = 0;
    function mark() { rows.forEach((r, i) => r.className = i < k ? 'ok' : i === k ? 'next' : ''); }
    mark();
    function fly(b, q, done) {
      const w = c.rect(), br = b.getBoundingClientRect(), t = c.itemRect();
      const f = img(q.icon, 'flyer', work);
      const x0 = br.left - w.left, y0 = br.top - w.top;
      Object.assign(f.style, { left: x0 + 'px', top: y0 + 'px', width: br.width + 'px', height: br.height + 'px' });
      const dx = t.cx - (x0 + br.width / 2), dy = t.y + t.h * .4 - (y0 + br.height / 2);
      const anim = f.animate ? f.animate([
        { transform: 'translate(0,0) rotate(0) scale(1)' },
        { transform: `translate(${dx * .5}px, ${dy * .5 - 90}px) rotate(${dx > 0 ? 160 : -160}deg) scale(1.05)` },
        { transform: `translate(${dx}px, ${dy}px) rotate(${dx > 0 ? 340 : -340}deg) scale(.35)`, opacity: .3 }
      ], { duration: 430, easing: 'cubic-bezier(.3,.1,.6,1)' }) : null;
      setTimeout(() => { f.remove(); done(); }, anim ? 420 : 10);
    }
    return {
      down(p) {
        const w = c.rect();
        const b = btns.find(b => {
          if (b.classList.contains('used')) return false;
          const r = b.getBoundingClientRect();
          return p.x >= r.left - w.left - 6 && p.x <= r.right - w.left + 6 && p.y >= r.top - w.top - 6 && p.y <= r.bottom - w.top + 6;
        });
        if (!b) return;
        const i = +b.dataset.i;
        if (i === k) {
          b.classList.add('used'); SFX.tap(); buzz(10);
          k++; mark(); c.progress(k / s.seq.length);
          const q = s.seq[i], last = k >= s.seq.length; flying++;
          fly(b, q, () => {
            flying--;
            if (c.finished) return;
            c.setFrame(q.f); replay(c.item, 'plop'); SFX.plop(); buzz(15);
            const r = c.itemRect(); chips(r.cx, r.y + r.h * .35, ['#fff', '#ffe9a8'], 4, 30);
            if (last) c.finish(c.timeScore(c.limit * .5) - mistakes * 14);
          });
        } else {
          mistakes++; replay(b, 'wrong');
          SFX.bad(); buzz(80); setFace('face_wow', 'No, no!');
        }
      },
      timeout() { c.finish(k / s.seq.length * 50 - mistakes * 5); }
    };
  },

  /* DRAG: the item swings with your hand and plops onto the dish */
  drag(c, s) {
    c.mkPlate(s.frames[0]);
    c.plate.style.top = '46%'; c.plate.style.height = '37%';
    const it = img(s.item, 'dragitem', work);
    let home = null, held = false, off = { x: 0, y: 0 }, misses = 0, ring = null, pos = { x: 0, y: 0 }, lastX = 0, sway = 0;
    function place() {
      const w = c.rect();
      home = { x: w.width * .62, y: w.height * .78 };
      it.style.left = home.x + 'px'; it.style.top = home.y + 'px'; it.style.transform = '';
    }
    return {
      start() {
        place();
        const r = c.itemRect(), d = Math.min(r.w, r.h) * .8;
        ring = el('div', 'target-ring', work);
        Object.assign(ring.style, { width: d + 'px', height: d + 'px', left: (r.cx - d / 2) + 'px', top: (r.cy - d / 2) + 'px' });
        const ir = it.getBoundingClientRect(), w = c.rect();
        const gx = r.cx - (ir.left - w.left + ir.width / 2), gy = r.cy - (ir.top - w.top + ir.height / 2);
        c.ghost('drag', ir.left - w.left + ir.width / 2, ir.top - w.top + ir.height / 2, { '--gx': gx + 'px', '--gy': gy + 'px' });
      },
      down(p) {
        const w = c.rect(), r = it.getBoundingClientRect();
        const x0 = r.left - w.left, y0 = r.top - w.top;
        if (p.x > x0 - 30 && p.x < x0 + r.width + 30 && p.y > y0 - 30 && p.y < y0 + r.height + 30) {
          held = true; it.classList.add('held'); SFX.tap(); buzz(8);
          off = { x: p.x - x0, y: p.y - y0 }; lastX = p.x; pos = { x: x0 - home.x, y: y0 - home.y };
        }
      },
      move(p) {
        if (!held) return;
        sway = clamp(sway + (p.x - lastX) * 1.2, -28, 28); lastX = p.x;
        pos = { x: p.x - off.x - home.x, y: p.y - off.y - home.y - 20 };
      },
      update() {
        if (!held) return;
        sway *= .88;
        it.style.transform = `translate(${pos.x}px, ${pos.y}px) rotate(${sway}deg) scale(1.12)`;
      },
      up() {
        if (!held) return; held = false; it.classList.remove('held');
        const w = c.rect(), r = it.getBoundingClientRect();
        const cx = r.left - w.left + r.width / 2, cy = r.top - w.top + r.height / 2;
        const t = c.itemRect();
        if (Math.abs(cx - t.cx) < t.w * .45 && Math.abs(cy - t.cy) < t.h * .55) {
          it.style.transition = 'transform .16s ease-in, opacity .16s';
          it.style.transform = `translate(${pos.x + (t.cx - cx)}px, ${pos.y + (t.cy - cy)}px) scale(.4)`; it.style.opacity = '0';
          if (ring) ring.remove();
          setTimeout(() => {
            it.remove();
            c.setFrame(s.frames[1]); replay(c.item, 'plop'); SFX.plop(); buzz([10, 30, 10]);
            chips(t.cx, t.y + t.h * .3, ['#fff3c0', '#ffe07a', '#ffffff'], 6, 40);
            c.progress(1);
            c.finish(c.timeScore(c.limit * .4) - misses * 15);
          }, 150);
        } else {
          misses++; sway = 0; it.style.transform = ''; SFX.bad();
        }
      },
      timeout() { c.finish(10); }
    };
  },

  /* TAP: the glowing shell/ramekin gets squeezed full by the piping bag / cup */
  tap(c, s) {
    const k = s.k || 6, cols = k > 4 ? 3 : 2;
    const grid = el('div', 'slots', work);
    grid.style.gridTemplateColumns = `repeat(${cols},1fr)`;
    const slots = [];
    for (let i = 0; i < k; i++) {
      const d = el('div', 'slot', grid); const im = img(s.base, '', d);
      slots.push({ d, im, filled: false });
    }
    let active = -1, activeT = 0, wait = .35, hits = 0, misses = 0;
    function pick2() {
      const open = slots.map((x, i) => x.filled ? -1 : i).filter(i => i >= 0 && i !== active);
      const pool = open.length ? open : slots.map((x, i) => x.filled ? -1 : i).filter(i => i >= 0);
      active = pool[(Math.random() * pool.length) | 0];
      slots[active].d.classList.add('glow'); activeT = 0; SFX.tick();
    }
    function clear() { if (active >= 0) slots[active].d.classList.remove('glow'); active = -1; wait = .25 + Math.random() * .3; }
    return {
      down(p) {
        const w = c.rect();
        const idx = slots.findIndex(x => {
          const r = x.d.getBoundingClientRect();
          return p.x >= r.left - w.left && p.x <= r.right - w.left && p.y >= r.top - w.top && p.y <= r.bottom - w.top;
        });
        if (idx < 0) return;
        const sl = slots[idx];
        if (idx === active) {
          sl.filled = true; clear(); hits++;
          const r = sl.d.getBoundingClientRect();
          const cx = r.left - w.left + r.width / 2, cy = r.top - w.top + r.height / 2;
          if (s.tool) { const t = img(s.tool, 'fx squeeze', work); t.style.left = (cx - 10) + 'px'; t.style.top = (cy - r.height * .75) + 'px'; setTimeout(() => t.remove(), 420); }
          SFX.pour(); buzz(12);
          setTimeout(() => {
            sl.im.src = A(s.done); replay(sl.im, 'plop'); SFX.plop();
            sparkles(cx, cy, 3);
          }, 220);
          c.progress(hits / k);
          if (hits >= k) setTimeout(() => c.finish(c.timeScore(c.limit * .55) - misses * 8), 260);
        } else if (!sl.filled) {
          misses++; replay(sl.d, 'miss'); SFX.bad();
        }
      },
      update(dt) {
        if (hits >= k) return;
        if (active < 0) { wait -= dt; if (wait <= 0) pick2(); return; }
        activeT += dt * 1000;
        const win = Math.max(700, (s.win || 1300) - hits * 60);
        if (activeT > win) { misses++; clear(); }
      },
      timeout() { c.finish(hits / k * 60 - misses * 3); }
    };
  },
};

/* orientation / resize safety */
window.addEventListener('resize', () => { if (G.run && G.run.step.type === 'drag') { /* reposition handled on next round */ } });
})();
