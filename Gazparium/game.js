'use strict';

let W = CONFIG.tank.width;
let H = CONFIG.tank.height;
let QUALITY = 1;
const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

const state = {
  water: CONFIG.water.default,
  waterInt: 1, sandLight: 1, waterHex: '#2b8a96', sandHex: '#c9a873',
  sand: CONFIG.sand.default,
  lights: { on: true, color: '#fff1c4', power: 1, count: 3, width: 1 },
  items: [],
  shrimps: [],
  snails: [],
  critters: [],
  backdrop: CONFIG.backdrop.default,
  fish: [],
  axolotls: [],
  foods: [],
  bubbles: [],
  motes: [],
  crumbs: [],
  tool: 'move',
  layer: 'mid',
  size: 1,
  hover: null,
  selected: null,
  drag: null,
  speed: 1,
  paused: false,
  zoom: 1,
  breeding: CONFIG.shrimp.breeding,
  cat: 'fish',
};

const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;

function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(h) {
  h = h.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
}
function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}
function hexToHsl(hex) {
  const [r, g, b] = hexToRgb(hex).map(v => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (d) {
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}
function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360; s = clamp(s, 0, 1); l = clamp(l, 0, 1);
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}
const shiftColor = (hex, dh, dl) => { const [h, s, l] = hexToHsl(hex); return hslToHex(h + dh, s, l + dl); };

const waterSig = () => [state.water, state.waterHex, state.waterInt].join();
function waterLook() {
  const c = state.waterHex;
  const P = state.water === 'custom'
    ? { top: mix(c, '#ffffff', 0.4), mid: c, bottom: mix(c, '#000000', 0.65), ray: '255,255,255' }
    : CONFIG.water.presets[state.water];
  const k = state.waterInt;
  const f = hex => { const [h, sat, l] = hexToHsl(hex); return hslToHex(h, sat * k, l + Math.max(0, 1 - k) * 0.18 * (1 - l)); };
  return { top: f(P.top), mid: f(P.mid), bottom: f(P.bottom), ray: P.ray };
}
function sandLook() {
  const c = state.sandHex;
  const P = state.sand === 'custom'
    ? { base: c, dark: mix(c, '#000000', 0.25), grain: mix(c, '#ffffff', 0.4) }
    : CONFIG.sand.presets[state.sand];
  const k = state.sandLight - 1;
  const f = hex => mix(hex, k > 0 ? '#ffffff' : '#000000', Math.abs(k));
  return { base: f(P.base), dark: f(P.dark), grain: f(P.grain) };
}

let LAYERS = [], TOP = 2, MIDI = 1, LP = {};
function layerNamesFor(n) {
  const extra = n - 3, nb = Math.ceil(extra / 2), nf = extra - nb;
  return ['back', ...Array.from({ length: nb }, (_, i) => 'b' + (i + 1)), 'mid', ...Array.from({ length: nf }, (_, i) => 'f' + (i + 1)), 'front'];
}
const layerIndex = name => LAYERS.indexOf(name);
function mapLayerName(name) {
  if (LAYERS.includes(name)) return name;
  if (/^b\d+$/.test(name)) return LAYERS.filter(l => /^b\d+$/.test(l)).pop() || 'back';
  if (/^f\d+$/.test(name)) return LAYERS.filter(l => /^f\d+$/.test(l)).pop() || 'front';
  return 'mid';
}
const layerLabel = (name, i) => name === 'back' ? 'Dietro' : name === 'mid' ? 'Centro' : name === 'front' ? 'Davanti' : String(i + 1);
const depthK = d => 1 + (d - MIDI) * CONFIG.depth.scaleStep * 2 / TOP;
function applyLayerCount(n, init) {
  n = clamp(Math.round(n) || 3, 3, 7);
  const old = LAYERS.slice();
  LAYERS = layerNamesFor(n); TOP = n - 1; MIDI = LAYERS.indexOf('mid'); state.layerCount = n;
  const S = CONFIG.sand.layers, mixP = (a, b, f) => Object.fromEntries(Object.keys(a).map(k => [k, a[k] * (1 - f) + b[k] * f]));
  LP = {};
  LAYERS.forEach((name, i) => {
    LP[name] = i <= MIDI ? mixP(S.back, S.mid, MIDI ? i / MIDI : 0) : mixP(S.mid, S.front, (i - MIDI) / (TOP - MIDI));
  });
  for (const name of Object.keys(cvs)) if (!['water', 'fx'].includes(name) && !LAYERS.includes(name)) { cvs[name].remove(); delete cvs[name]; delete ctxs[name]; delete sandCache[name]; }
  for (const name of LAYERS) if (!cvs[name]) {
    const c = document.createElement('canvas');
    c.id = 'layer-' + name; c.setAttribute('aria-hidden', 'true');
    cvs[name] = c; ctxs[name] = c.getContext('2d');
  }
  for (const name of LAYERS) document.getElementById('tank').insertBefore(cvs[name], document.getElementById('layer-fx'));
  if (old.length) {
    const idxOf = d => LAYERS.indexOf(mapLayerName(old[Math.round(clamp(d, 0, old.length - 1))]));
    for (const o of state.items) o.layer = mapLayerName(o.layer);
    for (const a of allAnimals()) { a.depth = idxOf(a.depth); a.dTarget = a.depth; if (a.tz !== undefined) a.tz = a.depth * FISH_Z; }
    for (const f of state.foods) f.depth = idxOf(f.depth);
    state.layer = mapLayerName(state.layer);
    if (state.items.length) restoreItems(snapshot().map(d => ({ ...d, free: true })));
  }
  if (!init) {
    tintCache.clear(); fitTank(); buildLayerUI();
    const el = document.getElementById('layerCount'); if (el) { el.value = n; document.getElementById('layerCountOut').textContent = n; }
  }
}
function buildLayerUI() {
  const seg = document.getElementById('layerSeg'), bar = document.getElementById('layerBar');
  if (!seg || !bar) return;
  seg.innerHTML = ''; bar.innerHTML = '<small>dietro</small>';
  LAYERS.forEach((name, i) => {
    const lab = document.createElement('label');
    lab.innerHTML = `<input type="radio" name="layer" value="${name}"><span>${layerLabel(name, i)}</span>`;
    lab.querySelector('input').addEventListener('change', () => chooseLayer(name));
    seg.appendChild(lab);
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = i + 1; b.dataset.layer = name;
    b.title = 'Livello ' + (i + 1) + (name === 'back' ? ' (dietro)' : name === 'front' ? ' (davanti)' : name === 'mid' ? ' (centro)' : '') + ' -- tasti [ ] o ' + (i + 1);
    b.addEventListener('click', () => chooseLayer(name));
    bar.appendChild(b);
  });
  bar.insertAdjacentHTML('beforeend', '<small>davanti</small>');
  syncLayerUI(state.layer);
}
function syncLayerUI(layer) {
  document.querySelectorAll('input[name="layer"]').forEach(r => { r.checked = r.value === layer; });
  document.querySelectorAll('#layerBar button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.layer === layer)));
}
function chooseLayer(name) {
  state.layer = name;
  const sel = state.selected;
  if (sel?.toy) { pushUndo(); window.toyScene.setLayer(sel.toy, name); }
  else if (sel && state.tool === 'move') {
    if (sel.type) sendToLayer(sel, layerIndex(name));
    else if (sel.layer !== name) {
      const load = collectPassengers(sel), riders = load.items.map(o => state.items.indexOf(o));
      editSelected((snap, all) => {
        const dy = KINDS[sel.kind].freeY ? clamp(snap.y, 90, groundY(name, snap.x) - 20) - snap.y
          : groundY(name, snap.x) - groundY(snap.layer, snap.x);
        for (const d of [snap, ...riders.map(i => all[i])]) { d.layer = name; d.y += dy; }
        for (const c of load.creatures) { c.depth = c.dTarget = layerIndex(name); c.y += dy; }
      });
    }
  }
  syncLayerUI(name);
}
const stepLayer = d => chooseLayer(LAYERS[clamp(layerIndex(state.layer) + d, 0, TOP)]);
const bk = () => pick(LAYERS.slice(0, MIDI)), fr = () => pick(LAYERS.slice(MIDI + 1));

const tintCache = new Map();
function tint(color, layer) {
  const key = color + layer + waterSig();
  let v = tintCache.get(key);
  if (!v) {
    v = mix(color, waterLook().mid, (LP[layer] || LP.mid).haze);
    tintCache.set(key, v);
  }
  return v;
}

function pickWeighted(list) {
  let roll = Math.random() * list.reduce((s, m) => s + m.weight, 0);
  for (const m of list) { roll -= m.weight; if (roll <= 0) return m; }
  return list[0];
}

const cvs = {}, ctxs = {};
for (const name of ['water', 'fx']) {
  cvs[name] = document.getElementById('layer-' + name);
  ctxs[name] = cvs[name].getContext('2d');
}
const allCanvases = () => ['water', ...LAYERS, 'fx'];
applyLayerCount(3, true);
const tankEl = document.getElementById('tank');
tankEl.classList.toggle('blur', !!CONFIG.render.blurBack);
let RS = 1;

function fitTank() {
  const st = document.getElementById('stage');
  const sw = st.clientWidth, sh = st.clientHeight;
  if (typeof wallpaperOn !== 'undefined' && wallpaperOn) {
    const k = Math.max(0.2, Math.min(sw / W, sh / H));
    const tw = Math.round(W * k), th = Math.round(H * k);
    tankEl.style.width = tw + 'px';
    tankEl.style.height = th + 'px';
    tankEl.style.left = Math.round((sw - tw) / 2) + 'px';
    tankEl.style.top = Math.round((sh - th) / 2) + 'px';
    RS = Math.min((window.devicePixelRatio || 1) * k, CONFIG.render.maxScale * QUALITY);
    for (const name of allCanvases()) {
      cvs[name].width = Math.round(W * RS);
      cvs[name].height = Math.round(H * RS);
    }
    rebuildSand();
    return;
  }
  const kc = Math.max(sw / W, sh / H);
  const k = Math.max(0.2, kc);
  const tw = Math.ceil(W * k), th = Math.ceil(H * k);
  tankEl.style.width = tw + 'px';
  tankEl.style.height = th + 'px';
  tankEl.style.left = Math.round((sw - tw) / 2) + 'px';
  tankEl.style.top = Math.round(th > sh ? sh - th : (sh - th) / 2) + 'px';
  RS = Math.min((window.devicePixelRatio || 1) * k, CONFIG.render.maxScale * QUALITY);
  for (const name of allCanvases()) {
    cvs[name].width = Math.round(W * RS);
    cvs[name].height = Math.round(H * RS);
  }
  rebuildSand();
}
let resizeTimer;
function refitNow() {
  fitTank();
  const now = performance.now();
  drawWater(now);
  for (const L of LAYERS) renderLayer(L, now);
  renderFx(now);
}
const refit = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(refitNow, 100); };
window.addEventListener('resize', refit);
new ResizeObserver(refit).observe(document.getElementById('stage'));

function setWide(on) {
  document.querySelector('.room').classList.toggle('wide', on);
  document.getElementById('btnWide').setAttribute('aria-pressed', String(on));
  if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
}
document.getElementById('btnWide').addEventListener('click', () => setWide(true));
document.getElementById('btnUnwide').addEventListener('click', () => setWide(false));
document.getElementById('btnFull').addEventListener('click', () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.().catch(() => {});
});
window.addEventListener('keydown', e => {
  if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) {
    setWide(!document.querySelector('.room').classList.contains('wide'));
  }
});

let wallpaperOn = false, wallpaperWasWide = false, wakeLock = null, wallpaperBtnTimer;
async function keepAwake() {
  try {
    if (!wallpaperOn || wakeLock || !('wakeLock' in navigator)) return;
    wakeLock = await navigator.wakeLock.request('screen');
    wakeLock.addEventListener('release', () => { wakeLock = null; });
  } catch (_) {   }
}
function showWallpaperBtn() {
  if (!wallpaperOn) return;
  document.body.classList.add('showbtn');
  clearTimeout(wallpaperBtnTimer);
  wallpaperBtnTimer = setTimeout(() => document.body.classList.remove('showbtn'), 2500);
}
function setWallpaper(on, gesture) {
  if (on === wallpaperOn) return;
  wallpaperOn = on;
  const room = document.querySelector('.room'), btn = document.getElementById('btnWallpaper');
  document.body.classList.toggle('wallpaper', on);
  btn.setAttribute('aria-pressed', String(on));
  btn.innerHTML = on ? "<svg class='ico' viewBox='0 0 24 24' aria-hidden='true'><path d='M6 6l12 12M18 6L6 18'/></svg> Esci dallo sfondo" : "<svg class='ico' viewBox='0 0 24 24' aria-hidden='true'><path d='M3 4h18v12H3zM8 20h8M12 16v4'/></svg> Sfondo";
  if (on) {
    wallpaperWasWide = room.classList.contains('wide');
    setWide(true);
    keepAwake();
    if (gesture && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    showWallpaperBtn();
  } else {
    clearTimeout(wallpaperBtnTimer);
    document.body.classList.remove('showbtn');
    if (!wallpaperWasWide) room.classList.remove('wide');
    document.getElementById('btnWide').setAttribute('aria-pressed', String(wallpaperWasWide));
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
  }
}
for (const id of ['btnWallpaper']) document.getElementById(id).addEventListener('click', () => { setWallpaper(!wallpaperOn, true); fitTank(); });
window.addEventListener('pointermove', showWallpaperBtn);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') keepAwake(); });
if (/[?&]wallpaper=1\b/.test(location.search)) setWallpaper(true, false);

function groundY(layer, x) {
  const L = LP[layer] || LP.mid;
  return H - L.base - L.wave * (0.6 * Math.sin(x * L.f1 + L.p1) + 0.4 * Math.sin(x * L.f2 + L.p2));
}

function groundAt(x, depth) {
  const d = clamp(depth, 0, TOP), i = Math.min(TOP - 1, Math.floor(d)), f = d - i;
  return groundY(LAYERS[i], x) * (1 - f) + groundY(LAYERS[i + 1], x) * f;
}
const dScale = s => depthK(s.depth);
const animalLayer = s => LAYERS[Math.round(clamp(s.depth, 0, TOP))];
const randomDepth = () => { const r = Math.random(); return TOP > 2 ? Math.floor(Math.random() * (TOP + 1)) : r < 0.2 ? 0 : r < 0.8 ? 1 : 2; };
function pickAdjacentDepth(d) {
  const i = Math.round(d);
  return pick([i - 1, i + 1].filter(v => v >= 0 && v <= TOP));
}

const sandCache = {};
function rebuildSand() {
  rebuildBackdrop();
  for (const layer of LAYERS) {
    const c = document.createElement('canvas');
    c.width = Math.round(W * RS);
    c.height = Math.round(H * RS);
    const g = c.getContext('2d');
    g.setTransform(RS, 0, 0, RS, 0, 0);

    const S = sandLook();
    const bottom = waterLook().bottom;
    const haze = LP[layer].haze;
    const base = mix(S.base, bottom, haze), dark = mix(S.dark, bottom, haze), grain = mix(S.grain, bottom, haze);

    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W; x += 6) g.lineTo(x, groundY(layer, x));
    g.lineTo(W, H);
    g.closePath();
    const grad = g.createLinearGradient(0, H - LP[layer].base - 40, 0, H);
    grad.addColorStop(0, base);
    grad.addColorStop(1, dark);
    g.fillStyle = grad;
    g.fill();

    g.save();
    g.clip();
    const r = rng(layer.length * 977 + 13);
    for (let i = 0; i < 3600; i++) {
      const x = r() * W, gy = groundY(layer, x);
      const y = gy + r() * r() * (H - gy);
      g.globalAlpha = 0.25 + r() * 0.4;
      g.fillStyle = r() < 0.5 ? grain : dark;
      g.fillRect(x, y, 1 + r() * 1.6, 1 + r() * 1.2);
    }
    g.restore();

    g.globalAlpha = 0.8;
    for (let i = 0; i < 120; i++) {
      const x = r() * W, y = groundY(layer, x) + r() * 14;
      g.fillStyle = r() < 0.5 ? dark : grain;
      g.beginPath();
      g.ellipse(x, y, 1.5 + r() * 2.6, 1 + r() * 1.4, 0, 0, TAU);
      g.fill();
    }
    sandCache[layer] = c;
  }
}

function profileFromPoly(pts) {
  let minX = Infinity, maxX = -Infinity;
  for (const p of pts) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); }
  const step = 4, ys = [];
  for (let x = minX; x <= maxX + 0.01; x += step) {
    let best = null;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[0] <= x && b[0] >= x) || (b[0] <= x && a[0] >= x)) {
        const y = a[0] === b[0] ? Math.min(a[1], b[1]) : a[1] + (b[1] - a[1]) * ((x - a[0]) / (b[0] - a[0]));
        if (best === null || y < best) best = y;
      }
    }
    ys.push(best);
  }
  return { x0: minX, step, ys };
}

function topAt(o, lx) {
  const p = o.p;
  if (!p) return null;
  const f = (lx - p.x0) / p.step;
  if (f < 0 || f > p.ys.length - 1) return null;
  const i = Math.floor(f), t = f - i;
  const a = p.ys[i], b = p.ys[Math.min(i + 1, p.ys.length - 1)];
  if (a === null || b === null) return a ?? b;
  return a + (b - a) * t;
}

const walkables = () => state.items.concat(window.toyScene?.surfaces() ?? []);
function surfaceList(x, lane, depth) {
  const list = [{ y: groundAt(x, depth) + lane, ref: null }];
  const r = Math.round(depth);
  if (Math.abs(depth - r) > 0.15) return list;
  const layer = LAYERS[clamp(r, 0, TOP)];
  for (const o of walkables()) {
    if (!o.walk || o.layer !== layer) continue;
    const t = topAt(o, x - o.x);
    if (t !== null) list.push({ y: o.y + t + 1, ref: o });
  }
  return list;
}

function placeY(kind, layer, x, yClick, exclude) {
  const def = KINDS[kind];
  const gnd = groundY(layer, x);
  if (def.floating) return 26;
  if (def.freeY) return clamp(yClick ?? gnd - 200, 90, gnd - 20);
  if (yClick === undefined || yClick === null) yClick = -1e9;
  const embed = (kind === 'rock' || kind === 'pebble' || kind === 'cave') ? 6 : 2;
  let best = gnd + 3;
  if (SAND_ONLY.has(kind)) return best;
  const w = exclude?.w ?? 135 * state.size;
  for (const o of state.items) {
    if (o === exclude || o.dragging || o.layer !== layer || !o.p) continue;
    if (kind === 'rock' && !((o.kind === 'ledge' && Math.abs(x - o.x) < o.w * 0.35) ||
      (o.kind === 'rock' && w < o.w * 0.75 && Math.abs(x - o.x) < o.w * 0.25))) continue;
    if (kind === 'pebble' && o.kind !== 'ledge') continue;
    const t = topAt(o, x - o.x);
    if (t === null) continue;
    const sy = o.y + t;
    const below = sy >= yClick - 14;
    const inside = yClick >= sy && yClick <= o.y;
    if (below || inside) best = Math.min(best, sy + embed);
  }
  return best;
}

const SAND_ONLY = new Set(['cave', 'wood', 'ribbon', 'stem', 'grass', 'marimo']);
const SOLID = new Set(['cave', 'rock', 'wood', 'ledge']);

function freeSpot(it) {
  if (!SOLID.has(it.kind) || it.kind === 'ledge') return it.x;
  const others = state.items.filter(o => o !== it && !o.dragging && o.layer === it.layer && SOLID.has(o.kind) && (o.kind === 'cave' || it.kind === 'cave')
    && !(o.kind === 'ledge' && o.y < groundY(it.layer, it.x) - it.bh));
  const fits = x => others.every(o => {
    const cave = it.kind === 'cave' ? it : o, other = cave === it ? o : it;
    return Math.abs(x - o.x) >= (other.kind === 'cave' ? (it.hw + o.hw) * 0.95 : cave.hw + other.hw * 0.6);
  });
  if (fits(it.x)) return it.x;
  const edge = Math.min(it.hw * 0.7, W / 2);
  for (let d = 10; d < W; d += 10) {
    for (const x of [it.x - d, it.x + d]) if (x >= edge && x <= W - edge && fits(x)) return x;
  }
  return null;
}

const PATTERN_NAMES = {
  solid: 'tinta unita', saddle: 'sella', stripe: 'riga', bands: 'anelli', spots: 'macchie', speckle: 'puntinato',
  gradient: 'sfumato', head: 'testa a contrasto', tail: 'coda a contrasto', patched: 'chiazze',
  neon: 'striscia neon', patch: 'triangolo', tailtip: 'punta della coda', dorsal: 'dorso scuro',
  rili: 'rili', tiger: 'tigrato', skunk: 'riga bianca', snow: 'puntini bianchi', calico: 'calico',
  vbands: 'fasce verticali', wavy: 'onde', pearls: 'perle', koi: 'chiazze koi', ram: 'ocello e mascherina', mottle: 'marezzato', marble: 'marmo', snowdots: 'puntini chiari', zigzag: 'zigzag', spiral: 'spirale', blotch: 'macchioni', marbled: 'marmorizzato', mosaic: 'mosaico',
};

function weightedIndex(list) {
  let roll = Math.random() * list.reduce((s, m) => s + (m.weight ?? 1), 0);
  for (let i = 0; i < list.length; i++) { roll -= list[i].weight ?? 1; if (roll <= 0) return i; }
  return 0;
}

function randomGenesOf(type, sp) {
  if (type === 'shrimp') return randomGenes();
  if (type === 'fish') return randomFishGenes(sp);
  if (type === 'snail') return randomSnailGenes();
  if (type === 'critter') return randomCritterGenes(sp);
  return randomAxolotlGenes();
}

function crossGenes(a, b, fresh, mutation) {
  b = b || a;
  const g = {};
  for (const k of Object.keys(fresh)) {
    const x = a[k] ?? fresh[k], y = b[k] ?? fresh[k];
    if (k === 'hue' || k === 'dl') {
      const v = Math.random() < 0.5 ? (x + y) / 2 : (Math.random() < 0.5 ? x : y);
      g[k] = v + (k === 'hue' ? rand(-5, 5) : rand(-0.02, 0.02));
    } else if (k === 'seed') {
      g[k] = Math.random() < 0.3 ? (Math.random() * 1e9 | 0) : (Math.random() < 0.5 ? x : y);
    } else g[k] = Math.random() < 0.5 ? x : y;
    if (Math.random() < mutation) g[k] = fresh[k];
  }
  if ('dl' in g) g.dl = clamp(g.dl, -0.12, 0.12);
  if ('m1' in g && 'm2' in g && Math.random() < 0.2) [g.m1, g.m2] = [g.m2, g.m1];
  return g;
}

function breedRules(s) {
  if (s.type === 'shrimp') {
    const C = CONFIG.shrimp;
    return { adultAfter: C.adultAfter, growTime: C.growTime, gestation: C.eggTime, chance: C.breedChancePerSec, clutch: C.clutch };
  }
  return CONFIG[s.type].breed;
}
const countOf = type => ANIMALS[type].list().length;
const maxOf = type => CONFIG[type].max;
const totalAnimals = () => Object.values(ANIMALS).reduce((n, A) => n + A.list().length, 0);
const hasRoom = type => countOf(type) < maxOf(type) && totalAnimals() < CONFIG.limits.totalAnimals;
const isAdult = s => s.age >= breedRules(s).adultAfter;
const growth = s => 0.3 + 0.7 * clamp(s.age / breedRules(s).growTime, 0, 1);

function pickMate(s) {
  const R = breedRules(s);
  if (s.type === 'critter' && !critterSpec(s).breeds) return null;
  const mates = ANIMALS[s.type].list().filter(o => o !== s && o.age >= R.adultAfter &&
    (s.sex === 'h' ? o.sex === 'h' : o.sex === 'm') && ((s.type !== 'fish' && s.type !== 'critter') || o.sp === s.sp));
  return mates.length ? pick(mates) : null;
}

function breedStep(s, dt) {
  const R = breedRules(s);
  if (s.age < R.adultAfter) return;
  if (s.gravid > 0) {
    s.gravid -= dt;
    if (s.gravid <= 0) { s.gravid = 0; giveBirth(s); }
    return;
  }
  if (!state.breeding || s.sex === 'm' || s.fed <= 0) return;
  if (!hasRoom(s.type)) return;
  const crowd = CONFIG.mortality.crowding ? clamp(1 - countOf(s.type) / Math.max(1, maxOf(s.type)), 0, 1) : 1;
  if (Math.random() >= R.chance * dt * crowd) return;
  const mate = pickMate(s);
  if (mate) { s.gravid = s.gravidTotal = R.gestation; s.sire = { ...mate.genes }; }
}

function giveBirth(mom) {
  const R = breedRules(mom), n = Math.floor(rand(R.clutch[0], R.clutch[1] + 1));
  const fresh = randomGenesOf(mom.type, mom.sp);
  for (let i = 0; i < n && hasRoom(mom.type); i++) {
    const genes = crossGenes(mom.genes, mom.sire, fresh, CONFIG[mom.type].mutation ?? 0.15);
    if (mom.type === 'shrimp') inheritShrimpColors(genes, mom.genes, mom.sire);
    ANIMALS[mom.type].birth(mom, genes);
  }
  mom.sire = null;
}

const gravidProgress = s => s.gravid > 0 ? 1 - s.gravid / (s.gravidTotal || breedRules(s).gestation) : 0;

function describeAnimal(s) {
  const sex = s.sex === 'f' ? 'femmina' : s.sex === 'm' ? 'maschio' : 'ermafrodita';
  if (s.type === 'critter') return [critterSpec(s).morphs[s.genes.m1]?.name, sex, isAdult(s) ? 'adulto' : 'piccolo', s.gravid > 0 ? 'con uova' : ''].filter(Boolean).join(', ');
  return [s.type === 'shrimp' ? CONFIG.shrimp.morphs[s.genes.m1]?.name : '', sex, isAdult(s) ? 'adulto' : 'piccolo', 'disegno: ' + (PATTERN_NAMES[s.genes.kind] || s.genes.kind), s.gravid > 0 ? (s.type === 'shrimp' ? 'con uova' : 'gravida') : ''].filter(Boolean).join(', ');
}

function sprite(it, name, boundsFn, paint, extraKey = '') {
  const key = RS + '|' + waterSig() + '|' + it.layer + '|' + extraKey;
  const slot = '_' + name;
  if (!it[slot] || it[slot].key !== key) {
    const [x0, y0, x1, y1] = boundsFn();
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.ceil((x1 - x0) * RS));
    cv.height = Math.max(1, Math.ceil((y1 - y0) * RS));
    const p = cv.getContext('2d');
    p.setTransform(RS, 0, 0, RS, -x0 * RS, -y0 * RS);
    paint(p);
    it[slot] = { cv, key, x0, y0 };
  }
  return it[slot];
}
function drawSprite(g, s) {
  g.drawImage(s.cv, s.x0, s.y0, s.cv.width / RS, s.cv.height / RS);
}

function makeItem(kind, layer, x, size, seed, patches) {
  const def = KINDS[kind];
  const it = {
    kind, layer, x, size, alive: true,
    seed: seed ?? (Math.random() * 1e9 | 0),
    patches: patches ? patches.map(p => ({ ...p })) : [],
  };
  if (def.init) def.init(it);
  it.hw = it.hw || 28 * size;
  it.bh = it.bh || 50 * size;
  it.bb = it.bb || 12;
  return it;
}

const newShape = () => ({ seed: Math.random() * 1e9 | 0, k: rand(0.9, 1.1) });
let nextShape = newShape(), ghost = null;

// il livello lo decide il punto cliccato; lastre e galleggianti in acqua libera vanno al centro
const itemLayer = (tool, x, y) => surfaceLayer(x, y, !SAND_ONLY.has(tool)) || (tool === 'ledge' || tool === 'float' ? 'mid' : 'back');

function previewSpot(tool, x, y) {
  const layer = itemLayer(tool, x, y);
  if (tool === 'moss' || tool === 'algae') {
    const host = findHost(x, y, layer);
    if (host) return { x, y: host.o.y + topAt(host.o, host.u), layer: host.o.layer };
    if (tool === 'algae') return null;
  }
  const key = [tool, state.size, nextShape.seed].join();
  if (!ghost || ghost.key !== key) ghost = { key, it: makeItem(tool, layer, x, state.size * nextShape.k, nextShape.seed) };
  const it = ghost.it;
  it.layer = layer; it.x = x;
  const free = !PLANTS.has(tool) && state.items.filter(o => !PLANTS.has(o.kind)).length >= itemCap() ? null : freeSpot(it);
  if (free !== null) it.x = free;
  return { x: it.x, y: placeY(tool, layer, it.x, y, it), layer, full: free === null };
}

let bulkItems = false;
const itemCap = () => Math.round(CONFIG.limits.items * Math.max(1, W / CONFIG.tank.width));
function addItem(kind, layer, x, size, seed, yClick, patches) {
  layer = mapLayerName(layer);
  if (!bulkItems && !PLANTS.has(kind) && state.items.filter(it => !PLANTS.has(it.kind)).length >= itemCap()) {
    say(`Limite di ${itemCap()} oggetti raggiunto: toglierne qualcuno prima di aggiungerne altri`);
    return null;
  }
  const it = makeItem(kind, layer, x, size, seed, patches);
  if (!bulkItems) {
    const free = freeSpot(it);
    if (free === null) { say('Non c’è spazio libero qui: prova un altro punto o una dimensione più piccola'); return null; }
    it.x = free;
  }
  it.y = placeY(kind, layer, it.x, yClick, it);
  state.items.push(it);
  return it;
}

function pickRockPalette(r) { return CONFIG.rocks.palettes[Math.floor(r() * CONFIG.rocks.palettes.length)]; }

function inCircum(P, t, x, y) {
  const [ax, ay] = P[t[0]], [bx, by] = P[t[1]], [cx, cy] = P[t[2]];
  const a = ax - x, b = ay - y, c = bx - x, d = by - y, e = cx - x, f = cy - y;
  const det = (a * a + b * b) * (c * f - d * e) - (c * c + d * d) * (a * f - b * e) + (e * e + f * f) * (a * d - b * c);
  const orient = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  return orient > 0 ? det > 0 : det < 0;
}

function delaunay(pts) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of pts) { minX = Math.min(minX, p[0]); minY = Math.min(minY, p[1]); maxX = Math.max(maxX, p[0]); maxY = Math.max(maxY, p[1]); }
  const d = Math.max(maxX - minX, maxY - minY) * 20, cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const n = pts.length;
  const P = pts.concat([[cx - d, cy - d], [cx, cy + d], [cx + d, cy - d]]);
  let tris = [[n, n + 1, n + 2]];
  for (let i = 0; i < n; i++) {
    const bad = tris.filter(t => inCircum(P, t, P[i][0], P[i][1]));
    const count = new Map(), edges = [];
    for (const t of bad) {
      for (let e = 0; e < 3; e++) {
        const a = t[e], b = t[(e + 1) % 3], key = a < b ? a + '_' + b : b + '_' + a;
        count.set(key, (count.get(key) || 0) + 1);
        edges.push([a, b, key]);
      }
    }
    tris = tris.filter(t => !bad.includes(t));
    for (const [a, b, key] of edges) if (count.get(key) === 1) tris.push([a, b, i]);
  }
  return tris.filter(t => t[0] < n && t[1] < n && t[2] < n);
}

function insidePoly(pts, x, y) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
}

function buildFacets(pts, w, h, spacing, zAmp, r) {
  const zOf = (x, y) => {
    const p = x / (w / 2), q = -y / h;
    return Math.sqrt(Math.max(0.03, 1 - p * p * 0.9 - q * q * 0.55)) * zAmp + (r() - 0.5) * zAmp * 0.3;
  };
  const pp = [];
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    pp.push([a[0], a[1], zOf(a[0], a[1])]);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(len / (spacing * 1.3));
    for (let k = 1; k <= n; k++) {
      const f = k / (n + 1), x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
      pp.push([x, y, zOf(x, y)]);
    }
    minX = Math.min(minX, a[0]); maxX = Math.max(maxX, a[0]); minY = Math.min(minY, a[1]); maxY = Math.max(maxY, a[1]);
  }
  for (let gx = minX + spacing * 0.5; gx < maxX; gx += spacing) {
    for (let gy = minY + spacing * 0.5; gy < maxY; gy += spacing) {
      const x = gx + (r() - 0.5) * spacing * 0.8, y = gy + (r() - 0.5) * spacing * 0.8;
      if (insidePoly(pts, x, y)) pp.push([x, y, zOf(x, y)]);
    }
  }
  const Lv = [-0.5, -0.7, 0.55], ll = Math.hypot(...Lv);
  return delaunay(pp).map(t => {
    const A = pp[t[0]], Bp = pp[t[1]], C = pp[t[2]];
    const u = [Bp[0] - A[0], Bp[1] - A[1], Bp[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    let nrm = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (nrm[2] < 0) nrm = nrm.map(c => -c);
    const s = (nrm[0] * Lv[0] + nrm[1] * Lv[1] + nrm[2] * Lv[2]) / ((Math.hypot(...nrm) || 1) * ll);
    return { a: [A[0], A[1]], b: [Bp[0], Bp[1]], c: [C[0], C[1]], f: clamp(0.5 + s * 0.65 + (r() - 0.5) * 0.08, 0, 1) };
  });
}

function drawFacets(g, it) {
  const dark = tint(it.pal[0], it.layer), light = tint(it.pal[1], it.layer);
  g.lineWidth = 0.7;
  g.lineJoin = 'round';
  for (const t of it.tris) {
    g.fillStyle = g.strokeStyle = mix(dark, light, t.f);
    g.beginPath();
    g.moveTo(t.a[0], t.a[1]); g.lineTo(t.b[0], t.b[1]); g.lineTo(t.c[0], t.c[1]);
    g.closePath();
    g.fill();
    g.stroke();
  }
}

function speckle(g, it, w, h, n) {
  const r = rng(it.seed + 33);
  for (let i = 0; i < n; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.08)';
    g.fillRect((r() - 0.5) * w, -r() * h, 1.4 + r() * 1.4, 1.1 + r());
  }
}

function pathPoly(g, pts) {
  pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
  g.closePath();
}
function strokePoly(g, pts) {
  g.beginPath();
  pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
  g.stroke();
}

function initRock(it, smooth) {
  const r = rng(it.seed);
  it.pal = pickRockPalette(r);
  const w = (smooth ? 26 + r() * 26 : 90 + r() * 90) * it.size;
  const h = w * (smooth ? 0.55 + r() * 0.1 : 0.5 + r() * 0.35);
  const n = smooth ? 12 : 6 + Math.floor(r() * 3);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + (smooth ? 0 : (r() - 0.5) * 0.4);
    const k = smooth ? 0.95 + r() * 0.1 : 0.78 + r() * 0.4;
    const px = Math.cos(a) * 0.5 * k;
    let py = Math.sin(a) * 0.5 * k;
    if (py > 0) py *= 0.55;
    pts.push([px * w, py * h]);
  }
  const maxY = Math.max(...pts.map(p => p[1])), minY = Math.min(...pts.map(p => p[1]));
  const minX = Math.min(...pts.map(p => p[0])), maxX = Math.max(...pts.map(p => p[0]));
  for (const p of pts) p[1] -= maxY;
  it.pts = pts;
  it.hgt = maxY - minY;
  it.w = maxX - minX;
  it.hw = it.w / 2;
  it.bh = it.hgt;
  it.p = profileFromPoly(pts);
  it.walk = it.w >= 70;
  it.grows = !smooth;
  if (!smooth) it.tris = buildFacets(pts, it.w, it.hgt, Math.max(26, it.w / 4.2), it.hgt * 0.55, rng(it.seed + 5));
}

function smoothPath(g, pts) {
  const n = pts.length;
  g.beginPath();
  g.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  }
  g.closePath();
}

function polyPath(g, pts) {
  g.beginPath();
  pathPoly(g, pts);
}

function veil(g, it, pts, smooth) {
  g.save();
  if (smooth) smoothPath(g, pts); else polyPath(g, pts);
  g.clip();
  const gr = g.createLinearGradient(0, -it.hgt * 0.4, 0, 0);
  gr.addColorStop(0, 'rgba(70,110,50,0)');
  gr.addColorStop(1, 'rgba(70,110,50,0.38)');
  g.fillStyle = gr;
  g.fillRect(-it.w, -it.hgt - 20, it.w * 2, it.hgt + 24);
  g.restore();
}

function drawRock(g, it, t) {
  drawSprite(g, sprite(it, 'body', () => [-it.w * 0.6 - 4, -it.hgt - 4, it.w * 0.6 + 4, 8], p => {
    p.fillStyle = 'rgba(0,0,0,0.22)';
    p.beginPath(); p.ellipse(0, 1, it.w * 0.55, it.hgt * 0.09 + 2, 0, 0, TAU); p.fill();
    p.save();
    polyPath(p, it.pts);
    p.clip();
    drawFacets(p, it);
    speckle(p, it, it.w, it.hgt, Math.floor(it.w / 2.5));
    p.restore();
    veil(p, it, it.pts, false);
  }));
  drawPatches(g, it, t);
}

function drawPebble(g, it) {
  drawSprite(g, sprite(it, 'body', () => [-it.w * 0.6 - 4, -it.hgt - 4, it.w * 0.6 + 4, 8], p => {
    const dark = tint(it.pal[0], it.layer), light = tint(it.pal[1], it.layer);
    p.fillStyle = 'rgba(0,0,0,0.2)';
    p.beginPath(); p.ellipse(0, 1, it.w * 0.55, 3, 0, 0, TAU); p.fill();
    smoothPath(p, it.pts);
    const grad = p.createRadialGradient(-it.w * 0.2, -it.hgt * 0.8, 1, 0, -it.hgt * 0.4, it.w * 0.7);
    grad.addColorStop(0, light);
    grad.addColorStop(1, dark);
    p.fillStyle = grad;
    p.fill();
    veil(p, it, it.pts, true);
  }));
}

function initCave(it) {
  const r = rng(it.seed);
  it.pal = pickRockPalette(r);
  it.variant = r() < 0.62 ? 'dome' : 'shelter';
  const dome = it.variant === 'dome', side = r() < 0.5 ? -1 : 1;
  it.side = side;
  const w = (dome ? 250 + r() * 100 : 290 + r() * 90) * it.size;
  const h = (dome ? 150 + r() * 50 : 105 + r() * 30) * it.size;

  const pts = [[-w / 2, 8]], n = 16;
  for (let i = 0; i <= n; i++) {
    const u = -1 + 2 * i / n, closed = u * side <= 0;
    const k = dome ? (closed ? 2.5 : 1.9) : (closed ? 2.0 : 3.4);
    let y = h * (1 - Math.pow(Math.abs(u), k)) * (0.9 + r() * 0.2);
    const edge = i === 0 || i === n;
    if (edge) y = 2 + r() * 6;
    pts.push([u * w / 2 + (edge ? 0 : (r() - 0.5) * 8), -y]);
  }
  pts.push([w / 2, 8]);
  it.pts = pts;
  it.w = w;
  it.hgt = -Math.min(...pts.map(p => p[1]));
  it.hw = w / 2;
  it.bh = it.hgt;
  it.p = profileFromPoly(pts);
  it.walk = true;
  it.grows = true;
  it.tris = buildFacets(pts, w, it.hgt, 30, it.hgt * 0.5, rng(it.seed + 5));

  const ow = w * (dome ? 0.30 : 0.44) * (0.92 + r() * 0.16);
  const oh = h * (dome ? 0.56 : 0.40) * (0.92 + r() * 0.12);
  const cx = side * w * 0.2, rx = ow / 2, ry = dome ? rx : Math.min(rx, oh * 0.55), cyA = -oh + ry;
  const hp = [[cx - rx, 8], [cx - rx + (r() - 0.5) * 4, cyA * 0.5]];
  for (let i = 0, m = 9; i <= m; i++) {
    const a = Math.PI + Math.PI * i / m;
    hp.push([cx + Math.cos(a) * rx * (0.96 + r() * 0.08), cyA + Math.sin(a) * ry * (0.96 + r() * 0.08)]);
  }
  hp.push([cx + rx + (r() - 0.5) * 4, cyA * 0.5], [cx + rx, 8]);
  it.hole = { cx, w: ow, h: oh, pts: hp };
  it.far = -side * w * (dome ? 0.38 : 0.40);
}

function holePoly(it, bottom) {
  const hp = it.hole.pts;
  return hp.map((p, i) => i === 0 || i === hp.length - 1 ? [p[0], bottom] : p);
}

function drawCaveBack(g, it) {
  const Wt = waterLook(), hole = it.hole, s = it.side;
  const dark = mix(Wt.bottom, '#000000', 0.7), lit = mix(Wt.bottom, Wt.mid, 0.25);
  const entX = hole.cx + s * hole.w / 2, deepX = hole.cx - s * hole.w / 2;
  g.save();
  g.beginPath(); pathPoly(g, holePoly(it, 4)); g.clip();
  const wall = g.createLinearGradient(entX, 0, deepX, 0);
  wall.addColorStop(0, mix(dark, lit, 0.5));
  wall.addColorStop(1, dark);
  g.fillStyle = wall;
  g.fillRect(hole.cx - hole.w, -hole.h - 12, hole.w * 2, hole.h + 20);
  const r = rng(it.seed + 21);
  for (let i = 0; i < 8; i++) {
    const x = hole.cx + (r() - 0.5) * hole.w, y = -r() * hole.h, sz = 10 + r() * 22;
    g.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.04})`;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + sz, y + sz * 0.4); g.lineTo(x + sz * 0.3, y + sz); g.closePath(); g.fill();
  }
  const beam = g.createLinearGradient(entX, 0, deepX, 0);
  beam.addColorStop(0, 'rgba(255,255,255,0.14)');
  beam.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = beam;
  g.beginPath();
  g.moveTo(entX, -hole.h * 0.75); g.lineTo(entX, 4); g.lineTo(deepX, 4); g.lineTo(entX + (deepX - entX) * 0.55, -hole.h * 0.25);
  g.closePath(); g.fill();
  g.restore();
}

function drawCaveShade(g, it) {
  const hole = it.hole, s = it.side;
  const entX = hole.cx + s * hole.w / 2, deepX = hole.cx - s * hole.w / 2;
  g.save();
  g.translate(it.x, it.y);
  g.beginPath(); pathPoly(g, holePoly(it, 4)); g.clip();
  const sh = g.createLinearGradient(entX, 0, deepX, 0);
  sh.addColorStop(0, 'rgba(0,10,18,0)');
  sh.addColorStop(0.45, 'rgba(0,10,18,0.28)');
  sh.addColorStop(1, 'rgba(0,10,18,0.82)');
  g.fillStyle = sh;
  g.fillRect(hole.cx - hole.w, -hole.h - 12, hole.w * 2, hole.h + 20);
  const top = g.createLinearGradient(0, -hole.h, 0, -hole.h * 0.35);
  top.addColorStop(0, 'rgba(0,8,14,0.55)');
  top.addColorStop(1, 'rgba(0,8,14,0)');
  g.fillStyle = top;
  g.fillRect(hole.cx - hole.w, -hole.h - 12, hole.w * 2, hole.h * 0.7);
  g.restore();
}

function drawCave(g, it, t) {
  drawSprite(g, sprite(it, 'mass', () => [-it.w * 0.58 - 12, -it.hgt - 8, it.w * 0.58 + 12, 22], p => {
    p.fillStyle = 'rgba(0,0,0,0.22)';
    p.beginPath(); p.ellipse(0, 4, it.w * 0.56, 7, 0, 0, TAU); p.fill();
    const hp = holePoly(it, 8);
    p.save();
    p.beginPath(); pathPoly(p, it.pts); pathPoly(p, hp);
    p.clip('evenodd');
    drawFacets(p, it);
    speckle(p, it, it.w, it.hgt, Math.floor(it.w / 2));
    const base = p.createLinearGradient(0, -it.hgt * 0.35, 0, 8);
    base.addColorStop(0, 'rgba(40,70,30,0)');
    base.addColorStop(1, 'rgba(40,70,30,0.42)');
    p.fillStyle = base;
    p.fillRect(-it.w / 2 - 4, -it.hgt * 0.35, it.w + 8, it.hgt * 0.35 + 8);
    p.strokeStyle = 'rgba(255,255,255,0.20)';
    p.lineWidth = 7;
    p.lineJoin = 'round';
    strokePoly(p, hp.slice(1, -1));
    p.restore();
    p.strokeStyle = 'rgba(255,255,255,0.20)';
    p.lineWidth = 1.5;
    strokePoly(p, it.pts.slice(1, -1));
  }));
  drawPatches(g, it, t);
}

function initLedge(it) {
  const r = rng(it.seed);
  it.pal = pickRockPalette(r);
  const w = (150 + r() * 110) * it.size, th = (15 + r() * 10) * it.size, tilt = (r() - 0.5) * 0.1;
  const raw = [[-w / 2, 0], [-w / 2 + r() * 5, -th], [-w * 0.18, -th - r() * 3], [w * 0.2, -th - r() * 3], [w / 2 - r() * 5, -th * 0.9], [w / 2, 0]];
  const c = Math.cos(tilt), s = Math.sin(tilt);
  it.pts = raw.map(([x, y]) => [x * c - y * s, x * s + y * c]);
  it.w = w;
  it.hgt = th + 6;
  it.hw = w / 2;
  it.bh = it.hgt + 4;
  it.p = profileFromPoly(it.pts);
  it.walk = true;
  it.grows = true;
}

function drawLedge(g, it, t) {
  const boundsFn = () => {
    let gd = 12;
    for (const sx of [-0.3, 0.3]) gd = Math.max(gd, groundY(it.layer, it.x + sx * it.w) - it.y + 8);
    return [-it.w * 0.62, -it.hgt - 8, it.w * 0.62, gd];
  };
  drawSprite(g, sprite(it, 'slab', boundsFn, p => paintLedge(p, it), Math.round(it.x) + ',' + Math.round(it.y)));
  drawPatches(g, it, t);
}

function paintLedge(g, it) {
  const dark = tint(it.pal[0], it.layer), light = tint(it.pal[1], it.layer);
  const r = rng(it.seed + 11);
  for (const sx of [-0.3, 0.3]) {
    const cx = sx * it.w;
    const gd = groundY(it.layer, it.x + cx) - it.y + 4;
    let yy = 2;
    while (yy < gd - 2) {
      const bh = Math.min(gd - yy + 3, 26 + r() * 32), bw = 30 + r() * 20, jx = (r() - 0.5) * 8, sk = (r() - 0.5) * 6;
      g.fillStyle = g.strokeStyle = mix(dark, light, 0.12 + r() * 0.35);
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(cx + jx - bw / 2, yy); g.lineTo(cx + jx + bw / 2 + sk, yy);
      g.lineTo(cx + jx + bw / 2, yy + bh); g.lineTo(cx + jx - bw / 2 + sk, yy + bh);
      g.closePath(); g.fill(); g.stroke();
      yy += bh - 2;
    }
  }
  g.fillStyle = 'rgba(0,0,0,0.18)';
  g.beginPath(); g.ellipse(0, 4, it.w * 0.5, 4, 0, 0, TAU); g.fill();
  const grad = g.createLinearGradient(0, -it.hgt, 0, 4);
  grad.addColorStop(0, mix(dark, light, 0.8));
  grad.addColorStop(0.35, mix(dark, light, 0.45));
  grad.addColorStop(1, dark);
  g.fillStyle = grad;
  polyPath(g, it.pts);
  g.fill();
  g.lineWidth = 1;
  g.strokeStyle = 'rgba(255,255,255,0.28)';
  g.beginPath();
  g.moveTo(it.pts[1][0], it.pts[1][1]);
  for (let i = 2; i <= 4; i++) g.lineTo(it.pts[i][0], it.pts[i][1]);
  g.stroke();
}

const WOOD_NAMES = ['Legno ad arco (bonsai)', 'Spiderwood', 'Tronco con radici'];

function wrapAng(a) { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; }

function walkNodes(r, x, y, ang, len, curve, kink, step) {
  const n = Math.max(3, Math.round(len / step)), seg = len / n, pts = [[x, y]];
  for (let i = 0; i < n; i++) {
    ang += curve / n + (r() - 0.5) * kink;
    const f = seg * (0.8 + r() * 0.4);
    x += Math.cos(ang) * f; y += Math.sin(ang) * f;
    pts.push([x, y]);
  }
  return pts;
}

function throughNodes(r, ctrl, step, jit) {
  const pts = [ctrl[0].slice()];
  for (let c = 1; c < ctrl.length; c++) {
    const [ax, ay] = ctrl[c - 1], [bx, by] = ctrl[c];
    const d = Math.hypot(bx - ax, by - ay) || 1, n = Math.max(1, Math.round(d / step));
    for (let i = 1; i <= n; i++) {
      const f = i / n, j = (c === ctrl.length - 1 && i === n) ? 0 : (r() - 0.5) * jit;
      pts.push([ax + (bx - ax) * f - ((by - ay) / d) * j, ay + (by - ay) * f + ((bx - ax) / d) * j]);
    }
  }
  return pts;
}

function mkLimb(r, pts, w0, w1, o = {}) {
  const m = pts.length, cum = [0], w = [], ang = [];
  for (let i = 1; i < m; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = cum[m - 1] || 1, p = o.taper ?? 1;
  for (let i = 0; i < m; i++) {
    const knob = (i === 0 || i === m - 1) ? 1 : 0.88 + r() * 0.24;
    w.push(Math.max(0.9, (w0 + (w1 - w0) * Math.pow(cum[i] / tot, p)) * knob));
  }
  for (let i = 0; i < m; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(m - 1, i + 1)];
    ang.push(Math.atan2(b[1] - a[1], b[0] - a[0]));
  }
  return { n: pts, w, ang, cut: !!o.cut, rough: o.rough || 1, kn: o.knots ?? 1 };
}

function addBranches(r, out, par, cnt, o) {
  const m = par.n.length;
  for (let i = 0; i < cnt; i++) {
    const t = o.t0 + (o.t1 - o.t0) * ((i + r() * 0.7) / cnt);
    const idx = clamp(Math.round(t * (m - 1)), 1, m - 2);
    const [x, y] = par.n[idx];
    const side = cnt === 1 ? (r() < 0.5 ? -1 : 1) : (i % 2 ? 1 : -1) * (r() < 0.8 ? 1 : -1);
    const a0 = par.ang[idx] + side * (o.spread[0] + r() * (o.spread[1] - o.spread[0]));
    const len = (o.len[0] + r() * (o.len[1] - o.len[0])) * (1 - 0.3 * t);
    const up = wrapAng(-Math.PI / 2 - a0);
    const curve = Math.sign(up) * Math.min(Math.abs(up), 1.4) * o.up * (0.5 + r() * 0.8) + (r() - 0.5) * o.bend;
    const w0 = Math.min(par.w[idx] * 0.8, o.wMax);
    const L = mkLimb(r, walkNodes(r, x, y, a0, len, curve, o.kink, o.step), w0, o.w1, { cut: r() < o.cutP, taper: 0.9, knots: w0 > 6 * o.unit ? 1 : 0 });
    out.push(L);
    if (o.depth > 0) addBranches(r, out, L, Math.max(2, Math.round(cnt * o.fan)), { ...o, depth: o.depth - 1, len: [o.len[0] * o.lenDecay, o.len[1] * o.lenDecay], wMax: w0 * 0.7 });
  }
}

function growBranch(r, out, x, y, ang, len, w0, depth, o) {
  const up = wrapAng(-Math.PI / 2 - ang);
  const curve = Math.sign(up) * Math.min(Math.abs(up), 1.2) * o.up * (0.5 + r() * 0.7) + (r() - 0.5) * o.bend;
  const w1 = Math.max(1.3 * o.wk, w0 * 0.38);
  const L = mkLimb(r, walkNodes(r, x, y, ang, len, curve, o.kink, o.step), w0, w1, { taper: 0.85, rough: 1.2, knots: w0 > 9 * o.wk ? 1 : 0 });
  out.push(L);
  if (depth <= 0 || w0 < 3 * o.wk) return L;
  const m = L.n.length, side0 = r() < 0.5 ? -1 : 1;
  const nb = depth >= 2 ? 2 + Math.floor(r() * 2) : 1 + Math.floor(r() * 2);
  for (let i = 0; i < nb; i++) {
    const t = 0.3 + 0.5 * ((i + r() * 0.6) / nb), idx = clamp(Math.round(t * (m - 1)), 1, m - 2);
    const side = side0 * (i % 2 ? -1 : 1), [px, py] = L.n[idx];
    const a = L.ang[idx] + side * (0.4 + r() * 0.45);
    growBranch(r, out, px, py, a, len * (0.45 + r() * 0.25) * (1 - 0.3 * t), L.w[idx] * (0.55 + r() * 0.15), depth - 1, o);
  }
  const e = m - 1, ea = L.ang[e], [ex, ey] = L.n[e];
  for (const sd of [-1, 1]) {
    if (depth < 2 && r() < 0.4) continue;
    growBranch(r, out, ex, ey, ea + sd * (0.3 + r() * 0.3), len * (0.4 + r() * 0.2), L.w[e] * 0.85, depth - 1, o);
  }
  return L;
}

function buildBonsai(r, hh, k, wk) {
  const out = [], dir = r() < 0.5 ? -1 : 1, step = 18 * k;
  const o = { wk, step, up: 0.55, bend: 0.5, kink: 0.28 };
  for (const sd of [-1, 0, 1]) {
    const L = (sd ? 46 + r() * 28 : 26) * wk;
    out.push(mkLimb(r, throughNodes(r, [[sd * 6 * wk, -48 * wk], [sd * L * 0.45, -20 * wk], [sd * L, 0]], step, 5 * wk), 15 * wk, 3 * wk, { taper: 0.7, rough: 1.3, knots: 0 }));
  }
  const trunk = mkLimb(r, walkNodes(r, 0, 0, -Math.PI / 2 - dir * 0.45, hh * 1.1, dir * (1.7 + r() * 0.5), 0.26, step), 30 * wk, 8 * wk, { taper: 0.9, rough: 1.4, knots: 1 });
  out.push(trunk);
  const m = trunk.n.length;
  const nb = 3 + Math.floor(r() * 2);
  for (let i = 0; i < nb; i++) {
    const t = 0.3 + 0.62 * ((i + r() * 0.5) / nb), idx = clamp(Math.round(t * (m - 1)), 1, m - 2);
    const side = i % 2 ? dir : -dir, [px, py] = trunk.n[idx];
    const a = trunk.ang[idx] + side * (0.55 + r() * 0.5);
    growBranch(r, out, px, py, a, hh * (0.55 - 0.25 * t + r() * 0.12), trunk.w[idx] * (0.6 + r() * 0.1), 2, o);
  }
  const e = m - 1;
  for (const sd of [-1, 1]) growBranch(r, out, trunk.n[e][0], trunk.n[e][1], trunk.ang[e] + sd * (0.3 + r() * 0.3), hh * (0.28 + r() * 0.12), trunk.w[e] * 0.9, 2, o);
  return out;
}

function buildSpider(r, hh, k, wk) {
  const out = [], step = 18 * k, n = 5 + Math.floor(r() * 2);
  for (const sd of [-1, 1]) {
    out.push(mkLimb(r, walkNodes(r, sd * 14 * k, -4 * k, sd > 0 ? -0.1 : Math.PI + 0.1, hh * (0.6 + r() * 0.3), -sd * 0.9, 0.5, step), 9 * wk, 2 * wk, { rough: 1.2 }));
  }
  for (let i = 0; i < n; i++) {
    const f = (i / (n - 1)) * 2 - 1;
    const ang = -Math.PI / 2 + f * 1.15 + (r() - 0.5) * 0.35;
    const len = hh * (0.75 + r() * 0.45) * (1 - 0.25 * Math.abs(f));
    const L = mkLimb(r, walkNodes(r, (f * 10 + (r() - 0.5) * 8) * k, -r() * 8 * k, ang, len, (r() - 0.5) * 1.4, 0.6, step), (16 + r() * 5) * wk, 2.6 * wk, { rough: 1.2 });
    out.push(L);
    addBranches(r, out, L, 3, {
      t0: 0.2, t1: 0.9, spread: [0.45, 1.0], len: [hh * 0.3, hh * 0.5], up: 0.8, bend: 1.0, kink: 0.7,
      step, wMax: 11 * wk, w1: 1.6 * wk, depth: 2, fan: 0.8, lenDecay: 0.6, cutP: 0.15, unit: wk,
    });
  }
  return out;
}

function buildTrunk(r, hh, k, wk) {
  const out = [], step = 22 * k, wb = (40 + r() * 14) * wk;
  const trunk = mkLimb(r, walkNodes(r, 0, 0, -Math.PI / 2 + (r() - 0.5) * 0.12, hh, (r() - 0.5) * 0.3, 0.1, step), wb, wb * 0.72, { cut: true, rough: 2, knots: 2 });
  const nr = 5 + Math.floor(r() * 2), back = [], front = [];
  for (let i = 0; i < nr; i++) {
    const sd = i % 2 ? 1 : -1, ox = sd * wb * (0.05 + r() * 0.3), h0 = (80 + r() * 90) * k, len = (1.1 + r() * 1.0) * wb;
    const root = mkLimb(r, throughNodes(r, [[ox, -h0], [ox + sd * len * 0.3, -h0 * 0.3], [sd * (wb * 0.4 + len), 0]], step, 7 * wk), wb * 0.5, 6 * wk, { taper: 0.7, rough: 1.6, knots: 0 });
    (i >= nr - 2 ? front : back).push(root);
  }
  for (const sd of [-1, 1]) back.push(mkLimb(r, throughNodes(r, [[sd * wb * 0.4, -8 * k], [sd * wb * 0.95, -3 * k], [sd * wb * (1.7 + r() * 0.6), 0]], step, 3 * wk), 5 * wk, 1.5 * wk, { knots: 0 }));
  out.push(...back, trunk);
  for (let i = 0; i < 2; i++) {
    const idx = clamp(Math.round((0.35 + r() * 0.45 + i * 0.1) * (trunk.n.length - 1)), 1, trunk.n.length - 2), sd = i ? 1 : -1;
    const [x, y] = trunk.n[idx];
    out.push(mkLimb(r, walkNodes(r, x, y, -Math.PI / 2 + sd * (0.9 + r() * 0.4), (22 + r() * 18) * k, sd * -0.3, 0.3, step), 12 * wk, 9 * wk, { cut: true, knots: 0 }));
  }
  out.push(...front);
  return out;
}

function initWood(it) {
  const r = rng(it.seed);
  it.style = Math.floor(r() * 3);
  const k = it.size, wk = Math.pow(it.size, 0.85);
  const hh = (it.style === 2 ? 190 + r() * 90 : 130 + r() * 110) * k;
  it.wk = wk;
  it.limbs = [buildBonsai, buildSpider, buildTrunk][it.style](r, hh, k, wk);
  let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
  const grow = ([x, y], pad = 0) => { x0 = Math.min(x0, x - pad); x1 = Math.max(x1, x + pad); y0 = Math.min(y0, y - pad); y1 = Math.max(y1, y + pad); };
  for (const L of it.limbs) {
    limbGeom(L);
    for (const p of L.Lf) grow(p);
    for (const p of L.Rt) grow(p);
    if (L.cut) grow(L.n[L.n.length - 1], L.w[L.w.length - 1] * 0.6);
  }
  it.hgt = -y0;
  it.w = x1 - x0;
  it.hw = Math.max(-x0, x1);
  it.bh = it.hgt;
  it.bounds = [x0 - 8, y0 - 8, x1 + 8, Math.max(14, y1 + 8)];
}

function limbGeom(L) {
  if (L.Lf) return L;
  const m = L.n.length;
  L.Lf = []; L.Rt = [];
  for (let i = 0; i < m; i++) {
    const a = L.n[Math.max(0, i - 1)], b = L.n[Math.min(m - 1, i + 1)];
    const tx = b[0] - a[0], ty = b[1] - a[1], d = Math.hypot(tx, ty) || 1, nx = ty / d, ny = -tx / d, h = L.w[i] / 2;
    L.Lf.push([L.n[i][0] + nx * h, L.n[i][1] + ny * h]);
    L.Rt.push([L.n[i][0] - nx * h, L.n[i][1] - ny * h]);
  }
  return L;
}

function paintLimb(g, L, dark, light, r, wk) {
  limbGeom(L);
  const m = L.n.length, Lv = [-0.55, -0.83], maxw = Math.max(...L.w);
  g.lineJoin = 'round';
  for (let i = 0; i < m - 1; i++) {
    const a = L.n[i], b = L.n[i + 1], tx = b[0] - a[0], ty = b[1] - a[1], d = Math.hypot(tx, ty) || 1;
    const fl = 0.5 + 0.5 * ((ty / d) * Lv[0] + (-tx / d) * Lv[1]), j = (r() - 0.5) * 0.14;
    const sides = [[L.Lf, mix(dark, light, clamp(0.12 + fl * 0.78 + j, 0, 1))], [L.Rt, mix(dark, light, clamp(0.12 + (1 - fl) * 0.78 + j, 0, 1))]];
    for (const [E, col] of sides) {
      g.fillStyle = g.strokeStyle = col;
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(E[i][0], E[i][1]); g.lineTo(E[i + 1][0], E[i + 1][1]); g.lineTo(b[0], b[1]); g.lineTo(a[0], a[1]);
      g.closePath(); g.fill(); g.stroke();
    }
  }
  g.strokeStyle = 'rgba(0,0,0,0.24)'; g.lineWidth = Math.max(1, wk * 0.9);
  strokePoly(g, L.Rt);
  g.strokeStyle = 'rgba(0,0,0,0.12)';
  strokePoly(g, L.Lf);
  const lines = clamp(Math.round(maxw / (7 * wk) * L.rough), 1, 10);
  const pt = (i, off) => [L.Rt[i][0] + (L.Lf[i][0] - L.Rt[i][0]) * (0.5 + off), L.Rt[i][1] + (L.Lf[i][1] - L.Rt[i][1]) * (0.5 + off)];
  for (let q = 0; q < lines; q++) {
    const off = (lines === 1 ? 0 : q / (lines - 1) - 0.5) * 0.8 + (r() - 0.5) * 0.08;
    g.strokeStyle = `rgba(25,12,6,${0.2 + 0.09 * L.rough})`;
    g.lineWidth = Math.max(0.7, wk * (0.5 + r() * 0.7));
    for (let i = 0; i < m - 1; i++) {
      if (r() > 0.82) continue;
      const a = pt(i, off), b = pt(i + 1, off + (r() - 0.5) * 0.06);
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    }
  }
  if (maxw > 5 * wk) {
    g.strokeStyle = 'rgba(255,235,200,0.24)'; g.lineWidth = Math.max(0.8, wk * 0.9);
    g.beginPath();
    for (let i = 0; i < m; i++) { const p = pt(i, 0.36); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }
    g.stroke();
  }
  for (let q = 0; q < L.kn * 2; q++) {
    const i = 1 + Math.floor(r() * (m - 2)), w = L.w[i];
    if (w < 7 * wk) continue;
    const c = pt(i, (r() - 0.5) * 0.4);
    g.beginPath(); g.ellipse(c[0], c[1], w * 0.14, w * 0.22, L.ang[i], 0, TAU);
    g.fillStyle = 'rgba(20,10,5,0.26)'; g.fill();
    g.strokeStyle = 'rgba(255,230,190,0.14)'; g.lineWidth = 1; g.stroke();
  }
  const pits = Math.min(70, Math.floor(m * 1.5 * maxw / (9 * wk)));
  for (let q = 0; q < pits; q++) {
    const i = Math.floor(r() * m), p = pt(i, (r() - 0.5) * 0.8);
    g.fillStyle = r() < 0.7 ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.12)';
    g.fillRect(p[0], p[1], (1 + r() * 1.8) * Math.sqrt(wk), (0.8 + r() * 1.2) * Math.sqrt(wk));
  }
  if (L.cut) {
    const e = m - 1, A = L.Lf[e], B = L.Rt[e], ta = L.ang[e], w = L.w[e];
    const zz = [A];
    const nz = 4 + Math.floor(r() * 3);
    for (let q = 1; q < nz; q++) {
      const f = q / nz, o = (r() - 0.35) * w * 0.35;
      zz.push([A[0] + (B[0] - A[0]) * f + Math.cos(ta) * o, A[1] + (B[1] - A[1]) * f + Math.sin(ta) * o]);
    }
    zz.push(B);
    g.fillStyle = mix(dark, light, 0.88); g.strokeStyle = 'rgba(20,10,5,0.45)'; g.lineWidth = Math.max(1, wk * 0.9);
    g.beginPath();
    g.moveTo(L.n[e][0], L.n[e][1]);
    pathPoly(g, zz); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(60,30,12,0.3)';
    g.beginPath(); g.ellipse(L.n[e][0] + Math.cos(ta) * w * 0.05, L.n[e][1] + Math.sin(ta) * w * 0.05, w * 0.26, w * 0.1, ta + Math.PI / 2, 0, TAU); g.stroke();
  }
}

function drawWood(g, it) {
  drawSprite(g, sprite(it, 'wood', () => it.bounds, p => paintWood(p, it)));
}

function paintWood(g, it) {
  const r = rng(it.seed + 3);
  const st = (CONFIG.wood.styles || [])[it.style] || CONFIG.wood;
  const dark = tint(st.dark, it.layer), light = tint(st.light, it.layer);
  g.fillStyle = 'rgba(0,0,0,0.22)';
  g.beginPath(); g.ellipse(0, 2, Math.max(20, it.w * 0.36), 4, 0, 0, TAU); g.fill();
  for (const L of it.limbs) paintLimb(g, L, dark, light, r, it.wk);
}

function blade(g, o, t) {
  const N = Math.max(6, Math.round(9 * QUALITY)), Ls = [], Rs = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const sway = (Math.sin(t * 0.0013 + o.phase + u * 2.0) + 0.5 * Math.sin(t * 0.0007 + o.phase * 1.7)) * o.amp * u * u;
    const cx = o.x + o.bend * o.h * u * u + sway, cy = -o.h * u;
    const hw = o.shape === 'leaf'
      ? o.w * 0.5 * Math.pow(Math.sin(Math.PI * (u * 0.96 + 0.02)), 0.7)
      : o.w * 0.5 * (1 - u * 0.85);
    Ls.push([cx - hw, cy]);
    Rs.push([cx + hw, cy]);
  }
  g.fillStyle = o.col;
  g.beginPath();
  g.moveTo(Ls[0][0], Ls[0][1]);
  for (let i = 1; i <= N; i++) g.lineTo(Ls[i][0], Ls[i][1]);
  for (let i = N; i >= 0; i--) g.lineTo(Rs[i][0], Rs[i][1]);
  g.closePath();
  g.fill();
  if (o.rib) {
    g.strokeStyle = o.rib;
    g.lineWidth = 0.9;
    g.beginPath();
    for (let i = 0; i <= N; i++) { const mx = (Ls[i][0] + Rs[i][0]) / 2; i ? g.lineTo(mx, Ls[i][1]) : g.moveTo(mx, Ls[i][1]); }
    g.stroke();
  }
}

function drawRibbon(g, it, t) {
  const P = CONFIG.plants.ribbon, r = rng(it.seed), n = 5 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const h = (P.height[0] + r() * (P.height[1] - P.height[0])) * it.size;
    blade(g, {
      x: (r() - 0.5) * 34 * it.size, h, w: (7 + r() * 5) * Math.sqrt(it.size),
      bend: (r() - 0.5) * 0.5, phase: r() * 6.28 + it.x * 0.01, amp: 8 + h * 0.06,
      col: tint(P.colors[Math.floor(r() * P.colors.length)], it.layer), rib: 'rgba(255,255,255,0.16)',
    }, t);
  }
}

function contactShadow(g, x, y, hw) {
  g.save(); g.translate(x, y); g.scale(1, Math.min(0.14, 11 / hw));
  const s = g.createRadialGradient(0, 0, 0, 0, 0, hw * 1.25);
  s.addColorStop(0, 'rgba(20,14,8,0.42)'); s.addColorStop(0.65, 'rgba(20,14,8,0.22)'); s.addColorStop(1, 'rgba(20,14,8,0)');
  g.fillStyle = s; g.fillRect(-hw * 1.25, -hw * 1.25, hw * 2.5, hw * 2.5); g.restore();
}
function bury(g, layer, x, y, hw, depth, follow) {
  const c = sandCache[layer], k = c.width / W, n = Math.max(6, Math.round(hw / 9));
  let top = y - depth;
  g.save(); g.beginPath(); g.moveTo(x - hw * 1.15, y + 14);
  for (let i = 0; i <= n; i++) {
    const u = i / n * 2 - 1, wave = Math.abs(Math.sin(i * 12.9898 + x * 0.07));
    const px = x + u * hw * 1.15;
    let py = y - depth * (0.25 + 0.75 * wave) * (1 - u ** 8);
    if (follow) py = Math.min(py, groundY(layer, px) + 3 + 3 * wave);
    top = Math.min(top, py);
    g.lineTo(px, py);
  }
  g.lineTo(x + hw * 1.15, y + 14); g.closePath(); g.clip();
  const l = Math.max(0, x - hw * 1.2), t = Math.max(0, top - 2), w = Math.min(W - l, hw * 2.4), h = Math.min(H - t, y - top + 18);
  if (w > 0 && h > 0) for (let i = 0; i < 3; i++) g.drawImage(c, l * k, t * k, w * k, h * k, l, t, w, h);
  g.restore();
}

function paintGrass(g, it) {
  const P = CONFIG.plants.grass, r = rng(it.seed), n = 11 + Math.floor(r() * 5);
  const vigor = 0.5 + r() * 0.65;
  for (let i = 0; i < n; i++) {
    const u = r() + r() - 1, h = (P.height[0] + r() * (P.height[1] - P.height[0])) * it.size * vigor * (1 - 0.6 * Math.abs(u));
    const col = P.colors[Math.floor(r() * P.colors.length)];
    g.save(); g.translate(u * 36 * it.size, r() * 7 - 2);
    blade(g, {
      x: 0, h, w: 3.4,
      bend: u * 0.7 + (r() - 0.5) * 0.5, phase: r() * 6.28 + it.x * 0.02, amp: 3 + h * 0.08,
      col: tint(col, it.layer),
    }, 0);
    g.restore();
  }
}

function drawGrass(g, it, t) {
  const k = it.size;
  const s = sprite(it, 'grass', () => [-62 * k, -75 * k, 62 * k, 10], p => paintGrass(p, it), it.seed + ',' + k + ',' + Math.round(it.x));
  g.save();

  drawSprite(g, s);
  g.restore();
}

function drawFern(g, it, t) {
  const P = CONFIG.plants.fern, r = rng(it.seed);
  g.fillStyle = tint('#5a4330', it.layer);
  g.beginPath(); g.ellipse(0, -1, 9 * it.size, 4, 0, 0, TAU); g.fill();
  const n = 4 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const h = (P.height[0] + r() * (P.height[1] - P.height[0])) * it.size;
    blade(g, {
      x: (r() - 0.5) * 14 * it.size, h, w: (19 + r() * 8) * Math.sqrt(it.size), shape: 'leaf',
      bend: (r() - 0.5) * 1.1, phase: r() * 6.28 + it.x * 0.01, amp: 4 + h * 0.05,
      col: tint(P.colors[Math.floor(r() * P.colors.length)], it.layer), rib: 'rgba(255,255,255,0.18)',
    }, t);
  }
}

function drawStem(g, it, t) {
  const P = CONFIG.plants.stem, r = rng(it.seed);
  const [cA, cB] = P.gradients[Math.floor(r() * P.gradients.length)];
  const n = 3 + Math.floor(r() * 3);
  for (let s = 0; s < n; s++) {
    const bx = (r() - 0.5) * 40 * it.size;
    const h = (P.height[0] + r() * (P.height[1] - P.height[0])) * it.size;
    const bend = (r() - 0.5) * 0.5, phase = r() * 6.28 + it.x * 0.01, amp = 6 + h * 0.05;
    const N = Math.max(6, Math.floor(h / 16)), pts = [];
    for (let j = 0; j <= N; j++) {
      const u = j / N;
      const sway = (Math.sin(t * 0.0013 + phase + u * 2.0) + 0.5 * Math.sin(t * 0.0007 + phase * 1.7)) * amp * u * u;
      pts.push([bx + bend * h * u * u + sway, -h * u]);
    }
    g.strokeStyle = tint(cA, it.layer);
    g.lineWidth = 1.6;
    g.beginPath();
    pts.forEach((p, j) => j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
    g.stroke();
    const buckets = Array.from({ length: 6 }, () => new Path2D());
    for (let j = 1; j <= N; j++) {
      const u = j / N, p = pts[j], q = pts[j - 1];
      const tang = Math.atan2(p[1] - q[1], p[0] - q[0]);
      const len = (14 - 6 * u) * Math.sqrt(it.size), wid = 4.6 - 1.6 * u;
      const bk = buckets[Math.min(5, Math.floor(u * 6))];
      for (const side of [-1, 1]) {
        const a = tang + side * 1.0, ex = p[0] + Math.cos(a) * len * 0.5, ey = p[1] + Math.sin(a) * len * 0.5;
        bk.moveTo(ex + Math.cos(a) * len * 0.5, ey + Math.sin(a) * len * 0.5);
        bk.ellipse(ex, ey, len * 0.5, wid, a, 0, TAU);
      }
    }
    for (let b = 0; b < 6; b++) { g.fillStyle = tint(mix(cA, cB, (b + 0.5) / 6), it.layer); g.fill(buckets[b]); }
  }
}

function drawMoss(g, it, t) {
  const P = CONFIG.plants.moss, r = rng(it.seed);
  mossBlob(g, r, 24 * it.size, 13 * it.size, Math.floor(28 + 20 * it.size), tint(P.colors[0], it.layer), tint(P.colors[P.colors.length - 1], it.layer), t);
}

function mossBlob(g, r, rx, ry, n, dark, light, t) {
  for (let i = 0; i < n; i++) {
    const d = Math.sqrt(1 - i / n), a = r() * Math.PI;
    const px = Math.cos(a) * rx * d + Math.sin(t * 0.001 + i) * 0.6, py = -Math.sin(a) * ry * d;
    g.fillStyle = mix(dark, light, (1 - d) * 0.9 + r() * 0.1);
    g.beginPath();
    g.arc(px, py, 4.2 + r() * 4, 0, TAU);
    g.fill();
  }
}

function drawMarimo(g, it) {
  const P = CONFIG.plants.marimo, r = rng(it.seed);
  const rad = (9 + r() * 6) * it.size, cy = -rad * 0.9;
  const dark = tint(P.colors[0], it.layer), light = tint(P.colors[1], it.layer);
  g.fillStyle = 'rgba(0,0,0,0.2)';
  g.beginPath(); g.ellipse(0, 1, rad * 0.95, 2.6, 0, 0, TAU); g.fill();
  const grad = g.createRadialGradient(-rad * 0.3, cy - rad * 0.4, 1, 0, cy, rad * 1.1);
  grad.addColorStop(0, light);
  grad.addColorStop(1, dark);
  g.fillStyle = grad;
  g.beginPath(); g.arc(0, cy, rad, 0, TAU); g.fill();
  g.lineWidth = 1;
  for (let i = 0; i < 24; i++) {
    const a = r() * TAU, l = 2 + r() * 2.5;
    g.strokeStyle = mix(dark, light, r());
    g.beginPath();
    g.moveTo(Math.cos(a) * rad * 0.92, cy + Math.sin(a) * rad * 0.92);
    g.lineTo(Math.cos(a) * (rad + l), cy + Math.sin(a) * (rad + l));
    g.stroke();
  }
}

function addPatch(o, kind, u, size) {
  if (!o.p) return null;
  if (u === null || u === undefined) u = rand(o.p.x0 + 10, o.p.x0 + o.p.step * (o.p.ys.length - 1) - 10);
  if (topAt(o, u) === null) return null;
  const p = { u, size, kind, seed: Math.random() * 1e9 | 0 };
  o.patches.push(p);
  return p;
}

const patchFloor = p => p.kind === 'moss' ? CONFIG.moss.minSize : CONFIG.algae.minSize;
const patchGrazable = p => p.size >= (p.kind === 'moss' ? CONFIG.moss.grazeAbove : CONFIG.algae.grazeAbove);

function spawnCrumbs(o, p, n) {
  if (!CONFIG.crumbs.enabled || REDUCED) return;
  const C = p.kind === 'moss' ? CONFIG.plants.moss.colors : CONFIG.algae.colors;
  const x = o.x + p.u, y = o.y + (topAt(o, p.u) ?? 0) + 2, reach = 5 + 13 * p.size, up = 4 + 9 * p.size;
  for (let i = 0; i < n; i++) {
    if (state.crumbs.length >= CONFIG.crumbs.max) state.crumbs.shift();
    state.crumbs.push({ x: x + rand(-reach, reach), y: y - rand(2, up), vx: rand(-16, 16), vy: rand(-36, -12), r: rand(1, 2.2), age: 0, life: rand(1.2, 2.4), c: pick(C) });
  }
}

function grazePatch(o, p, s, rate, dt) {
  const fl = patchFloor(p);
  if (p.kind === 'moss') rate *= CONFIG.moss.eatRate / CONFIG.algae.eatRate;
  p.size = Math.max(fl, p.size - rate * dt);
  p.hurt = 1;
  s.biteT = (s.biteT ?? 0) - dt;
  if (s.biteT <= 0) {
    s.biteT = rand(0.22, 0.45);
    p.jolt = 1;
    spawnCrumbs(o, p, Math.random() < 0.4 ? 2 : 1);
  }
  return p.size <= fl + 0.005;
}

const PATCH_TIRED = '#cfc48a';
function drawPatches(g, it, t) {
  for (const p of it.patches) {
    const ty = topAt(it, p.u);
    if (ty === null) continue;
    const r = rng(p.seed), hurt = p.hurt || 0, jolt = p.jolt || 0;
    const tired = hurt > 0.02 ? tint(PATCH_TIRED, it.layer) : null;
    const fade = c => tired ? mix(c, tired, hurt * 0.5) : c;
    g.save();
    g.translate(p.u + Math.sin(t * 0.06 + p.seed) * 2.4 * jolt, ty + 2);
    if (jolt > 0) g.scale(1 + 0.07 * jolt, 1 - 0.16 * jolt);
    if (p.kind === 'moss') {
      const C = CONFIG.plants.moss.colors;
      mossBlob(g, r, 10 + 26 * p.size, (5 + 14 * p.size) * (1 - 0.15 * hurt), Math.floor(8 + 30 * p.size), fade(tint(C[0], it.layer)), fade(tint(C[C.length - 1], it.layer)), t);
    } else {
      const C = CONFIG.algae.colors, n = Math.floor(6 + 24 * p.size), spread = 8 + 28 * p.size;
      g.lineWidth = 1.1;
      g.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const x0 = (r() - 0.5) * spread, len = (3 + 15 * p.size) * (0.6 + r() * 0.7) * (1 - 0.25 * hurt);
        const sw = Math.sin(t * 0.002 + r() * 6) * 3 * p.size + Math.sin(t * 0.035 + i * 1.7) * 3.5 * jolt;
        g.strokeStyle = fade(tint(C[Math.floor(r() * C.length)], it.layer));
        g.beginPath();
        g.moveTo(x0, 0);
        g.quadraticCurveTo(x0 + sw * 0.5, -len * 0.6, x0 + sw, -len);
        g.stroke();
      }
    }
    g.restore();
  }
}

let ecoTick = 0;
function updateEcology(dt) {
  for (const o of state.items) {
    if (!o.grows) continue;
    for (const p of o.patches) {
      const moss = p.kind === 'moss';
      if (p.hurt > 0) p.hurt = Math.max(0, p.hurt - dt / (moss ? CONFIG.moss.recoverSecs : CONFIG.algae.recoverSecs));
      if (p.jolt > 0) p.jolt = Math.max(0, p.jolt - dt * 3.5);
      p.size = Math.min(1, p.size + dt / (moss ? CONFIG.moss.growSecs : CONFIG.algae.growSecs) * (1 - (p.hurt || 0)));
    }
  }
  ecoTick += dt;
  if (ecoTick < 1) return;
  ecoTick -= 1;
  for (const o of state.items) {
    if (!o.grows) continue;
    const algae = o.patches.filter(p => p.kind === 'algae').length;
    const moss = o.patches.length - algae;
    if (algae < CONFIG.algae.maxPerItem && Math.random() < CONFIG.algae.spawnPerSec) addPatch(o, 'algae', null, 0.05);
    if (moss < CONFIG.moss.maxPerItem) {
      for (const p of o.patches) {
        if (p.kind === 'moss' && p.size > 0.9 && Math.random() < CONFIG.moss.spreadPerSec) {
          addPatch(o, 'moss', p.u + (Math.random() < 0.5 ? -1 : 1) * rand(18, 42), 0.05);
          break;
        }
      }
    }
  }
}

const KINDS = {
  rock:   { init: it => initRock(it, false), draw: drawRock },
  pebble: { init: it => initRock(it, true),  draw: drawPebble },
  cave:   { init: initCave, draw: drawCave, drawBack: drawCaveBack, drawShade: drawCaveShade },
  ledge:  { init: initLedge, draw: drawLedge, freeY: true },
  wood:   { init: initWood, draw: drawWood },
  ribbon: { draw: drawRibbon, init: it => { it.bh = 0.6 * CONFIG.plants.ribbon.height[1] * it.size; } },
  grass:  { draw: drawGrass,  init: it => { it.bh = 40 * it.size; } },
  fern:   { draw: drawFern,   init: it => { it.bh = 0.7 * CONFIG.plants.fern.height[1] * it.size; } },
  stem:   { draw: drawStem,   init: it => { it.bh = 0.7 * CONFIG.plants.stem.height[1] * it.size; } },
  moss:   { draw: drawMoss },
  marimo: { draw: drawMarimo, init: it => { it.hw = 14 * it.size; it.bh = 24 * it.size; } },
};

const PLANTS = new Set(['ribbon', 'stem', 'grass', 'fern', 'moss', 'marimo', 'float']);
function drawPlants(g, layer, now) {
  for (const it of state.items) {
    if (it.layer !== layer || !PLANTS.has(it.kind)) continue;
    g.save(); g.translate(it.x, it.y); KINDS[it.kind].draw(g, it, CONFIG.render.stillPlants ? 0 : now); g.restore();
  }
}
function surfaceLayer(x, y, onTop, keep) {
  if (onTop) for (const L of [...LAYERS].reverse()) for (const o of state.items) {
    if (o.layer !== L || o.dragging || !o.p) continue;
    const t = topAt(o, x - o.x);
    if (t !== null && y >= o.y + t - 12 && y < o.y - 4) return L;
  }
  if (y < groundY('back', x) - 14) return null;
  const gap = l => Math.abs(groundY(l, x) - y);
  const best = LAYERS.reduce((a, b) => gap(b) < gap(a) ? b : a);
  return keep && gap(keep) <= gap(best) + 5 ? keep : best;
}
function setAutoLayer(name) {
  if (name && name !== state.layer) { state.layer = name; syncLayerUI(name); }
}

function drawOnSand(g, layer, it, now) {
  const def = KINDS[it.kind];
  const onSand = !def.floating && Math.abs(it.y - groundY(layer, it.x)) < 16;
  const plant = PLANTS.has(it.kind), foot = plant ? Math.min(it.hw, 30 * it.size) : it.hw;
  g.save();
  g.translate(it.x, it.y);
  def.draw(g, it, now);
  g.restore();
  if (onSand) {
    const depth = plant ? 5 : 9;
    bury(g, layer, it.x, it.y, foot, depth);
    contactShadow(g, it.x, it.y - depth * 0.55, foot);
  }
}

const plantCache = {};
function drawStillPlants(g, layer, here) {
  const plants = here.filter(it => PLANTS.has(it.kind));
  if (!plants.length) return;
  const sand = sandCache[layer];
  const key = [RS, W, H, waterSig(), ...plants.map(it => [it.kind, it.x, it.y, it.size, it.seed].join())].join('|');
  let c = plantCache[layer];
  if (!c || c.key !== key || c.sand !== sand) {
    const cv = c?.cv ?? document.createElement('canvas');
    cv.width = Math.round(W * RS); cv.height = Math.round(H * RS);
    const p = cv.getContext('2d');
    p.setTransform(RS, 0, 0, RS, 0, 0);
    for (const it of plants) drawOnSand(p, layer, it, 0);
    c = plantCache[layer] = { cv, key, sand };
  }
  g.drawImage(c.cv, 0, 0, W, H);
}

function renderLayer(layer, now) {
  const g = ctxs[layer];
  g.setTransform(RS, 0, 0, RS, 0, 0);
  g.clearRect(0, 0, W, H);
  g.drawImage(sandCache[layer], 0, 0, W, H);
  const toys = window.toyScene, still = CONFIG.render.stillPlants;
  const here = state.items.filter(it => it.layer === layer).sort((a, b) => PLANTS.has(a.kind) - PLANTS.has(b.kind));
  let toysDone = false;
  const toysUnder = () => { if (!toysDone) toys?.under(g, layer, now); toysDone = true; };
  for (const it of here) {
    if (PLANTS.has(it.kind)) toysUnder();
    const def = KINDS[it.kind];
    if (def.drawBack) {
      g.save(); g.translate(it.x, it.y); def.drawBack(g, it, now); g.restore();
      for (const s of allAnimals()) if (s.cave === it) ANIMALS[s.type].draw(g, s, now);
      if (def.drawShade) def.drawShade(g, it, now);
    }
    if (!(still && PLANTS.has(it.kind))) drawOnSand(g, layer, it, now);
  }
  toysUnder();
  if (still) drawStillPlants(g, layer, here);
  drawAnimals(g, layer, now); toys?.over(g, layer, now); drawFoods(g, layerIndex(layer));
}

const ANIMALS = {
  shrimp: {
    list: () => state.shrimps, draw: (g, s, now) => drawShrimp(g, s, now),
    birth: (m, g) => { const b = addShrimp(m.x + rand(-10, 10), null, g, { age: 0, ref: m.ref, y: m.y, depth: m.depth }); b.cave = m.cave; },
    restore: d => addShrimp(d.x, undefined, d.genes, { sex: d.sex, age: d.age, depth: d.depth }),
  },
  snail: {
    list: () => state.snails, draw: (g, s, now) => drawSnail(g, s, now),
    birth: (m, g) => addSnail(m.x + rand(-8, 8), g, undefined, m.depth, { age: 0, ref: m.ref, y: m.y }),
    restore: d => addSnail(d.x, d.genes, undefined, d.depth, { age: d.age }),
  },
  critter: {
    list: () => state.critters, draw: (g, s, now) => drawCritter(g, s, now),
    birth: (m, g) => addCritter(m.x + rand(-10, 10), undefined, m.sp, m.depth, g, { age: 0, ref: m.ref, y: m.y }),
    restore: d => addCritter(d.x, d.y - 2, d.sp, d.depth, d.genes, { sex: d.sex, age: d.age }),
  },
  fish: {
    list: () => state.fish, draw: (g, s, now) => drawFish(g, s, now),
    birth: (m, g) => addFish(m.x + rand(-12, 12), m.y + rand(-8, 8), m.sp, m.depth, g, { age: 0, shoalOf: m.shoal }),
    restore: d => addFish(d.x, d.y, d.sp, d.depth, d.genes, { sex: d.sex, age: d.age }),
  },
  axolotl: {
    list: () => state.axolotls, draw: (g, s, now) => drawAxolotl(g, s, now),
    birth: (m, g) => addAxolotl(m.x + rand(-10, 10), null, g, { age: 0, ref: m.ref, y: m.y, depth: m.depth }),
    restore: d => addAxolotl(d.x, undefined, d.genes, { sex: d.sex, age: d.age, depth: d.depth }),
  },
};
const ANIMAL_NAMES = { critter: 'Invertebrato', shrimp: 'Gambero', snail: 'Lumaca', fish: 'Pesce', axolotl: 'Axolotl' };
const animalName = s => s.type === 'critter' ? CONFIG.critter.species[s.sp].name : s.type === 'fish' ? CONFIG.fish.species[s.sp].name : ANIMAL_NAMES[s.type];
const allAnimals = () => Object.values(ANIMALS).flatMap(a => a.list());
const canvasOf = s => animalLayer(s);
function drawAnimals(g, canvasName, now) {
  for (const A of Object.values(ANIMALS)) {
    for (const s of A.list()) if (!s.cave && canvasOf(s) === canvasName) A.draw(g, s, now);
  }
}
function sendToLayer(s, idx) {
  s.dTarget = idx;
  if (s.type === 'fish') {
    s.state = 'swim'; s.timer = 8; s.food = null; s.algae = null; s.tz = idx * FISH_Z; s.hurry = 6;
    return;
  }
  s.cave = null; s.hide = null; s.target = null; s.algae = null;
  if (s.type === 'critter') {
    s.ref = null; s.state = 'drop'; s.vy = 0; s.depth = idx;
    return;
  }
  if (s.type === 'axolotl') {
    if (s.ref) { s.ref = null; fall(s); }
    else { s.state = 'walk'; s.tx = clamp(s.x + (Math.random() < 0.5 ? -1 : 1) * rand(120, 240), 40, W - 40); s.timer = 12; }
    return;
  }
  if (s.type === 'snail') {
    if (s.ref) { s.ref = null; landCreature(s); }
    s.state = 'rest'; s.timer = 0.2;
  } else startSwim(s, idx);
}

function surfY(s, x) {
  if (s.ref) {
    const t = topAt(s.ref, x - s.ref.x);
    return t === null ? null : s.ref.y + t + 1;
  }
  return groundAt(x, s.depth) + s.lane;
}

function easeY(s, ty, k, dt) {
  const step = (ty - s.y) * Math.min(1, dt * k), max = s.ref?.solid ? 50 * dt : Infinity;
  s.y += clamp(step, -max, max);
}

function caveUpdate(s, oldX) {
  if (s.cave) {
    const c = s.cave, hx = c.x + c.hole.cx;
    if ((oldX - hx) * c.side < 0 && (s.x - hx) * c.side >= 0) { s.cave = null; s.hide = null; }
  } else if (s.hide) {
    const c = s.hide, hx = c.x + c.hole.cx;
    if ((oldX - hx) * c.side >= 0 && (s.x - hx) * c.side < 0) s.cave = c;
  }
}

function walkStep(s, dx) {
  const ox = s.x, nx = s.x + dx;
  if (nx < 30 || nx > W - 30) return 'blocked';

  if (s.cave) {
    const c = s.cave, far = c.x + c.far;
    if ((nx - far) * -c.side > 0) return 'blocked';
    s.x = nx;
    caveUpdate(s, ox);
    return 'ok';
  }

  for (const o of window.toyScene?.surfaces() ?? []) {
    if (o === s.ref || Math.abs(s.depth - Math.round(s.depth)) >= 0.15 || o.layer !== animalLayer(s)) continue;
    const t = topAt(o, nx - o.x), cur = surfY(s, ox);
    if (t === null || cur === null) continue;
    const d = o.y + t + 1 - cur;
    if (d < 0 && (o.solid || d >= -40)) { s.ref = o; s.x = nx; return 'ok'; }
  }

  if (!s.ref) {
    if (s.climbCd <= 0 && Math.abs(s.depth - Math.round(s.depth)) < 0.15) {
      const cur = groundAt(ox, s.depth) + s.lane, layer = animalLayer(s);
      for (const o of walkables()) {
        if (!o.walk || o.layer !== layer) continue;
        const t = topAt(o, nx - o.x);
        if (t === null) continue;
        const d = o.y + t + 1 - cur;
        if (d < 0 && d >= -24) { if (Math.random() < 0.6) s.ref = o; s.climbCd = 2.5; break; }
      }
    }
    s.x = nx;
    if (s.hide) caveUpdate(s, ox);
    return 'ok';
  }

  const o = s.ref, cur = surfY(s, ox), t = topAt(o, nx - o.x);
  if (t === null || cur === null) {
    let best = null;
    for (const c of surfaceList(nx, s.lane, s.depth)) {
      if (c.ref === o) continue;
      const d = c.y - (cur ?? s.y);
      if (d >= -24 && d <= 30 && (!best || Math.abs(d) < Math.abs(best.d))) best = { ref: c.ref, d };
    }
    s.x = nx;
    if (best) { s.ref = best.ref; return 'ok'; }
    return 'fall';
  }
  const d = o.y + t + 1 - cur;
  if (d < -26) return 'blocked';
  s.x = nx;
  return d > 34 ? 'fall' : 'ok';
}

function landCreature(s) {
  let best = null;
  for (const c of surfaceList(s.x, s.lane, s.depth)) if (c.y >= s.y - 8 && (!best || c.y < best.y)) best = c;
  if (!best) best = { y: groundAt(s.x, s.depth) + s.lane, ref: null };
  s.y = best.y;
  s.ref = best.ref;
}

function fall(s) { s.state = 'sink'; s.ref = null; s.vy = 0; s.vx = s.dir * 15; }

function dropFood(x, depth = 1) {
  state.foods.push({ x, y: 22, depth, landed: false, age: 0, claimed: null, ref: null });
}

function updateFoods(dt) {
  for (let i = state.foods.length - 1; i >= 0; i--) {
    const f = state.foods[i];
    f.age += dt;
    if (f.landed && f.ref && !f.ref.alive) { f.landed = false; f.ref = null; }
    if (!f.landed) {
      f.y += 38 * dt;
      f.x += Math.sin(f.age * 3 + f.x) * 5 * dt;
      let best = null;
      for (const c of surfaceList(f.x, 7, f.depth)) if (c.y >= f.y - 1 && (!best || c.y < best.y)) best = c;
      if (!best) best = { y: groundAt(f.x, f.depth) + 7, ref: null };
      if (f.y >= best.y) { f.y = best.y; f.landed = true; f.ref = best.ref; }
    }
    if (f.age > 70) state.foods.splice(i, 1);
  }
}

function drawFoods(g, layerIdx) {
  for (const f of state.foods) {
    if (Math.round(f.depth) !== layerIdx) continue;
    const k = depthK(f.depth);
    g.fillStyle = '#b98b4a';
    g.beginPath(); g.arc(f.x, f.y, 2.7 * k, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.5)';
    g.beginPath(); g.arc(f.x - 0.8 * k, f.y - 0.9 * k, 0.9 * k, 0, TAU); g.fill();
  }
}

function randomGenes() {
  const C = CONFIG.shrimp, M = C.morphs, m1 = weightedIndex(M);
  return {
    m1, m2: Math.random() < C.pureChance ? m1 : weightedIndex(M),
    kind: Math.random() < C.plainChance ? 'solid' : pickWeighted(C.patterns).kind,
    seed: Math.random() * 1e9 | 0, hue: rand(-6, 6), dl: rand(-0.04, 0.04),
  };
}

function morphNeighbours(i) {
  const M = CONFIG.shrimp.morphs, me = M[i];
  return M.map((m, k) => k).filter(k => M[k].from.includes(me.id) || me.from.includes(M[k].id));
}

function inheritShrimpColors(g, a, b) {
  const C = CONFIG.shrimp, from = Math.random() < 0.5 ? a : (b || a), other = from === a ? (b || a) : a;
  g.m1 = C.morphs[from.m1] ? from.m1 : 0;
  if (Math.random() < C.mutation) {
    const next = morphNeighbours(g.m1);
    if (next.length) g.m1 = pick(next);
  }
  g.m2 = Math.random() < C.pureChance ? g.m1 : other.m1;
}

function shrimpColors(g) {
  const M = CONFIG.shrimp.morphs, A = M[g.m1] || M[0], B = M[g.m2] || A;
  const c2 = g.m1 === g.m2 ? shiftColor(A.body, (g.seed % 2 ? 30 : -30), 0.16) : shiftColor(B.body, -g.hue * 0.5, g.dl * 0.5);
  return {
    body: shiftColor(A.body, g.hue, g.dl), light: shiftColor(A.light, g.hue, g.dl), dark: shiftColor(A.dark, g.hue, g.dl), c2,
    alpha: A.alpha, mark: g.kind === 'rili' ? 'rili' : A.mark, mk: A.mk || '#dfe8ee',
  };
}

function buildPattern(g) {
  const r = rng(g.seed);
  const P = { kind: g.kind, phase: r() < 0.5 ? 0 : 1, rev: r() < 0.5, sw: 1.4 + r() * 1.8, parts: [], spots: [], speck: [] };
  for (let k = 0; k < 8; k++) P.parts.push(r());
  const ns = 9 + Math.floor(r() * 9);
  for (let i = 0; i < ns; i++) P.spots.push({ k: Math.floor(r() * 8), ox: (r() * 2 - 1) * 0.7, oy: (r() * 2 - 1) * 0.7, r: 0.8 + r() * 1.6 });
  for (let i = 0; i < 46; i++) P.speck.push({ k: Math.floor(r() * 8), ox: (r() * 2 - 1) * 0.8, oy: (r() * 2 - 1) * 0.8, r: 0.45 + r() * 0.5, light: r() < 0.5 });
  return P;
}

function addShrimp(x, yDrop, genes, opts = {}) {
  const C = CONFIG.shrimp;
  x = clamp(x ?? rand(120, W - 120), 40, W - 40);
  const g = genes || randomGenes();
  const depth = opts.depth ?? randomDepth();
  const s = {
    type: 'shrimp', depth, dTarget: depth, depthRate: C.depthRate,
    x, y: 0, ref: opts.ref || null, cave: null, hide: null, lane: rand(-4, 16),
    dir: Math.random() < 0.5 ? -1 : 1,
    genes: g, col: shrimpColors(g), pat: buildPattern(g),
    sex: opts.sex ?? (Math.random() < 0.5 ? 'f' : 'm'),
    age: opts.age ?? rand(C.adultAfter + C.growTime, 500),
    gravid: 0, sire: null, eggSeed: Math.random() * 1e9 | 0, fed: 40, size: C.size,
    speed: rand(...C.walkSpeed), state: 'idle', timer: rand(0.3, 2),
    tx: x, ty: 0, vx: 0, vy: 0, swimSpeed: 90, t: rand(0, 50), seed: rand(0, 100),
    tilt: 0, curl: 0, dip: 0, ground: 1, walk: 0, target: null, algae: null, climbCd: 0,
  };
  if (yDrop !== undefined && yDrop !== null) { s.y = yDrop; s.state = 'sink'; }
  else if (opts.y !== undefined) s.y = opts.y;
  else s.y = groundAt(x, depth) + s.lane;
  state.shrimps.push(s);
  return s;
}

function nearestFood(s) {
  let best = null, bd = Infinity;
  for (const f of state.foods) {
    if (f.claimed && f.claimed !== s && state.shrimps.includes(f.claimed)) continue;
    const d = Math.hypot(f.x - s.x, (f.y - s.y) * 0.5) + Math.abs(f.depth - s.depth) * 150;
    if (d < bd) { bd = d; best = f; }
  }
  return best;
}

function seekAlgae(s) {
  const cands = [], here = Math.round(s.depth);
  for (const o of state.items) {
    if (!o.grows) continue;
    const li = layerIndex(o.layer);
    for (const p of o.patches) if (patchGrazable(p)) cands.push({ o, p, d: Math.abs(o.x + p.u - s.x) + Math.abs(li - here) * 400 + (p.kind === 'moss' ? 160 : 0) });
  }
  if (!cands.length) return false;
  cands.sort((a, b) => a.d - b.d);
  const c = cands[Math.min(cands.length - 1, Math.floor(Math.random() * 3))];
  s.algae = c;
  s.tx = c.o.x + c.p.u;
  if (s.ref === c.o) { s.state = 'walk'; s.timer = 10; }
  else {
    s.state = 'swim'; s.ref = null; s.timer = 8; s.dTarget = layerIndex(c.o.layer); s.swimSpeed = rand(...CONFIG.shrimp.swimSpeed);
    s.ty = c.o.y + (topAt(c.o, c.p.u) ?? 0) - 32;
  }
  return true;
}

function tryCave(s) {
  if (s.ref || Math.abs(s.depth - Math.round(s.depth)) > 0.15) return false;
  const layer = animalLayer(s);
  const caves = state.items.filter(o => o.kind === 'cave' && o.layer === layer);
  if (!caves.length) return false;
  const c = pick(caves), hx = c.x + c.hole.cx, far = c.x + c.far;
  s.hide = c;
  s.state = 'walk';
  s.tx = hx + (far - hx) * rand(0.35, 0.95);
  s.timer = 14;
  return true;
}

function startSwim(s, layerIdx) {
  s.state = 'swim'; s.ref = null; s.timer = 7;
  s.swimSpeed = rand(...CONFIG.shrimp.swimSpeed);
  if (layerIdx === undefined) layerIdx = Math.random() < 0.22 ? pickAdjacentDepth(s.depth) : Math.round(s.depth);
  s.dTarget = layerIdx;
  const layer = LAYERS[layerIdx];
  const plats = walkables().filter(o => o.walk && o.layer === layer);
  if (plats.length && Math.random() < 0.55) {
    const o = pick(plats), lx = o.p.x0 + rand(0.2, 0.8) * o.p.step * (o.p.ys.length - 1), t = topAt(o, lx);
    if (t !== null) { s.tx = o.x + lx; s.ty = o.y + t - rand(25, 50); return; }
  }
  s.tx = clamp(s.x + rand(-300, 300), 50, W - 50);
  s.ty = clamp(groundAt(s.tx, layerIdx) - rand(80, 420), 60, H);
}

function chooseNext(s) {
  s.algae = null;
  const roll = Math.random();
  if (s.cave) {
    const c = s.cave, hx = c.x + c.hole.cx, far = c.x + c.far;
    if (roll < 0.4) { s.state = 'walk'; s.tx = hx + (far - hx) * rand(0.1, 1); s.timer = 6; }
    else if (roll < 0.82) { s.state = 'idle'; s.timer = rand(3, 10); }
    else { s.state = 'walk'; s.tx = hx + c.side * (c.hole.w / 2 + 50); s.timer = 8; }
    return;
  }
  if (Math.abs(s.depth - s.dTarget) > 0.01 && !s.ref && roll < 0.85) {
    s.state = 'walk'; s.tx = clamp(s.x + (Math.random() < 0.5 ? -1 : 1) * rand(100, 240), 40, W - 40); s.timer = 8;
    return;
  }
  if (roll < 0.09) {
    const target = pickAdjacentDepth(s.depth);
    if (s.ref || Math.random() < 0.35) { startSwim(s, target); return; }
    s.dTarget = target; s.state = 'walk'; s.tx = clamp(s.x + (Math.random() < 0.5 ? -1 : 1) * rand(120, 260), 40, W - 40); s.timer = 9;
    return;
  }
  if (roll < 0.17 && tryCave(s)) return;
  if (roll < 0.38 && seekAlgae(s)) return;
  if (roll < 0.60) { s.state = 'walk'; s.tx = clamp(s.x + rand(-220, 220), 40, W - 40); s.timer = rand(2, 6); }
  else if (roll < 0.75) { s.state = 'graze'; s.timer = rand(2, 5); }
  else if (roll < 0.86) startSwim(s);
  else { s.state = 'idle'; s.timer = rand(0.8, 2.5); }
}

function updateShrimp(s, dt) {
  const C = CONFIG.shrimp;
  s.t += dt; s.age += dt;
  if (s.fed > 0) s.fed -= dt;
  if (s.climbCd > 0) s.climbCd -= dt;
  s.size = C.size * (s.sex === 'f' ? 1.08 : 0.94) * (0.3 + 0.7 * clamp(s.age / C.growTime, 0, 1));

  breedStep(s, dt);
  if (s.state === 'held') return;

  if (s.cave && !s.cave.alive) { s.cave = null; s.hide = null; }
  if (s.hide && !s.hide.alive) s.hide = null;
  if (s.ref && !s.ref.alive) { s.ref = null; if (s.state !== 'swim') fall(s); }

  let tilt = 0, curl = 0, walking = 0, dip = 0;

  if (!s.cave && (s.state === 'idle' || s.state === 'walk' || s.state === 'graze') && state.foods.length && Math.random() < dt * 1.5) {
    const f = nearestFood(s);
    if (f) { f.claimed = s; s.target = f; s.algae = null; s.state = 'seek'; }
  }

  switch (s.state) {
    case 'idle':
      s.timer -= dt;
      if (s.timer <= 0) chooseNext(s);
      break;
    case 'walk': {
      const dx = s.tx - s.x;
      s.timer -= dt;
      if (Math.abs(dx) < 3) {
        if (s.algae && s.algae.o.alive) { s.state = 'graze'; s.timer = rand(5, 10); } else chooseNext(s);
        break;
      }
      if (s.timer <= 0) { chooseNext(s); break; }
      s.dir = Math.sign(dx);
      const r = walkStep(s, s.dir * s.speed * dt * (0.65 + 0.35 * Math.sin(s.t * 4)));
      walking = 1;
      if (r === 'fall') fall(s); else if (r === 'blocked') chooseNext(s);
      break;
    }
    case 'graze': {
      s.timer -= dt; dip = 1;
      const a = s.algae;
      if (a) {
        if (!a.o.alive || !a.o.patches.includes(a.p)) chooseNext(s);
        else {
          s.fed = 120;
          if (grazePatch(a.o, a.p, s, CONFIG.algae.eatRate, dt)) chooseNext(s);
        }
      } else s.fed = Math.max(s.fed, 40);
      if (s.timer <= 0) chooseNext(s);
      break;
    }
    case 'seek': {
      const f = s.target;
      if (!f || !state.foods.includes(f) || s.cave) {
        if (f && f.claimed === s) f.claimed = null;
        s.target = null; s.state = 'idle'; s.timer = 0.4;
        break;
      }
      const sameDepth = Math.abs(s.depth - f.depth) < 0.05;
      if (!sameDepth && !s.ref && Math.abs(s.depth - f.depth) <= 1.01) s.dTarget = f.depth;
      else if (!sameDepth || (f.landed && f.ref !== s.ref)) {
        s.tx = f.x; s.ty = f.y - 14; s.dTarget = f.depth; s.swimSpeed = rand(...C.swimSpeed); s.timer = 6; s.ref = null; s.state = 'swim';
        break;
      }
      const dx = f.x - s.x;
      if (Math.abs(dx) > 7) {
        s.dir = Math.sign(dx);
        const r = walkStep(s, s.dir * s.speed * 1.6 * dt);
        walking = 1;
        if (r !== 'ok') { f.claimed = null; s.target = null; if (r === 'fall') fall(s); else { s.state = 'idle'; s.timer = 0.5; } }
      } else if (!sameDepth) walking = 1;
      else if (f.landed) { s.state = 'eat'; s.timer = rand(1.5, 3); }
      break;
    }
    case 'eat':
      s.timer -= dt; dip = 1;
      if (s.timer <= 0) {
        const i = state.foods.indexOf(s.target);
        if (i >= 0) state.foods.splice(i, 1);
        s.target = null; s.fed = 120;
        chooseNext(s);
      }
      break;
    case 'swim': {
      const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy);
      s.timer -= dt;
      if ((d < 10 && Math.abs(s.depth - s.dTarget) < 0.02) || s.timer <= 0) { s.state = 'sink'; s.vy = 0; s.vx = s.dir * 20; break; }
      curl = 0.5 + 0.5 * Math.sin(s.t * 9);
      const v = s.swimSpeed * (0.35 + 0.9 * curl);
      if (d > 10) { s.vx = dx / d * v; s.vy = dy / d * v; } else { s.vx = 0; s.vy = 0; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (Math.abs(dx) > 4) s.dir = Math.sign(dx);
      tilt = Math.atan2(s.dir * s.vy, Math.abs(s.vx));
      break;
    }
    case 'sink': {
      s.vy = Math.min(s.vy + 160 * dt, 120);
      s.y += s.vy * dt;
      s.x = clamp(s.x + s.vx * dt, 30, W - 30); s.vx *= 0.98;
      curl = 0.3; tilt = 0.3;
      let best = null;
      for (const c of surfaceList(s.x, s.lane, s.depth)) if (c.y >= s.y - 1 && (!best || c.y < best.y)) best = c;
      if (!best) best = { y: groundAt(s.x, s.depth) + s.lane, ref: null };
      if (s.y >= best.y) {
        s.y = best.y; s.ref = best.ref;
        if (s.target) s.state = 'seek';
        else if (s.algae && s.algae.o.alive) { s.state = 'walk'; s.tx = s.algae.o.x + s.algae.p.u; s.timer = 8; }
        else { s.state = 'idle'; s.timer = rand(0.5, 1.5); }
      }
      break;
    }
  }

  s.x = clamp(s.x, 30, W - 30);
  const dr = s.state === 'swim' || s.state === 'sink' ? CONFIG.depth.swimRate : (walking && !s.ref && !s.cave ? s.depthRate : 0);
  if (dr && s.depth !== s.dTarget) s.depth += clamp(s.dTarget - s.depth, -dr * dt, dr * dt);
  if (s.state !== 'swim' && s.state !== 'sink') {
    const ty = surfY(s, s.x);
    if (ty === null) fall(s);
    else {
      easeY(s, ty, 12, dt);
      const a = surfY(s, s.x - 8), b = surfY(s, s.x + 8);
      tilt = a !== null && b !== null ? Math.atan2(b - a, 16) * 0.8 : 0;
    }
  }
  if (s.gravid > 0 && s.state !== 'swim') curl = Math.max(curl, 0.3);
  const grounded = s.state !== 'swim' && s.state !== 'sink';
  const k = Math.min(1, dt * 10);
  s.tilt += (tilt - s.tilt) * k;
  s.curl += (curl - s.curl) * Math.min(1, dt * 14);
  s.dip += (dip - s.dip) * k;
  s.ground += ((grounded ? 1 : 0) - s.ground) * k;
  s.walk += walking * dt * 11;
}

function drawShrimp(g, s, now) {
  const col = s.col, P = s.pat, sc = s.size * dScale(s), t = now * 0.001;

  let shY = s.y + 2;
  if (s.state === 'swim' || s.state === 'sink') {
    let best = null;
    for (const c of surfaceList(s.x, s.lane, s.depth)) if (c.y >= s.y - 1 && (!best || c.y < best.y)) best = c;
    shY = (best ? best.y : groundAt(s.x, s.depth) + s.lane) + 2;
  }
  const h = Math.max(0, shY - 2 - s.y), sa = 0.22 * clamp(1 - h / 260, 0, 1);
  if (sa > 0.01) {
    g.fillStyle = `rgba(0,0,0,${sa})`;
    g.beginPath();
    g.ellipse(s.x, shY, 26 * sc * (1 - Math.min(h, 400) / 700), 4 * sc, 0, 0, TAU);
    g.fill();
  }

  g.save();
  g.translate(s.x, s.y);
  g.rotate(s.tilt + s.dip * 0.22 * s.dir);
  g.scale(s.dir * sc, sc);
  g.lineCap = 'round';
  g.lineJoin = 'round';

  const L = [7, 7, 6.5, 6, 5.2, 4.6], R = [6.6, 6.9, 6.3, 5.5, 4.6, 3.7];
  const pts = [[3, -12]], ang = [], parts = [];
  for (let i = 0; i < 6; i++) {
    const phi = 0.45 - i * 0.34 - s.curl * 0.7 * (0.3 + 0.26 * i), th = Math.PI + phi;
    ang.push(th);
    pts.push([pts[i][0] + Math.cos(th) * L[i], pts[i][1] + Math.sin(th) * L[i]]);
  }
  for (let i = 0; i < 6; i++) {
    parts.push({ cx: (pts[i][0] + pts[i + 1][0]) / 2, cy: (pts[i][1] + pts[i + 1][1]) / 2, rx: L[i] * 0.78, ry: R[i], th: ang[i] });
  }
  parts.push({ cx: 10, cy: -10.5, rx: 13.5, ry: 8.6, th: -0.05 });
  parts.push({ cx: 19, cy: -9.5, rx: 7.5, ry: 5.4, th: 0 });

  const isClear = k => col.mark === 'rili' && (k < 3 || k === 6);
  const partCol = k => {
    if (isClear(k)) return col.mk;
    switch (P.kind) {
      case 'calico':   return P.parts[k] > 0.66 ? col.c2 : P.parts[k] < 0.3 ? '#f1ece2' : col.body;
      case 'bands':    return k < 6 && (k % 2) === P.phase ? col.c2 : col.body;
      case 'gradient': { const tt = k >= 6 ? 1 : 1 - k / 6; return mix(col.body, col.c2, P.rev ? 1 - tt : tt); }
      case 'head':     return k >= 6 ? col.c2 : col.body;
      case 'tail':     return k >= 3 && k < 6 ? col.c2 : col.body;
      case 'patched':  return P.parts[k] > 0.5 ? col.c2 : col.body;
      default:         return col.body;
    }
  };

  drawLegs(g, s, col, 0.5, 4);

  const tip = pts[6];
  g.globalAlpha = 0.9;
  for (const d of [-0.55, 0, 0.55]) {
    const th = ang[5] + d;
    g.fillStyle = P.kind === 'tail' ? col.c2 : col.light;
    g.beginPath();
    g.ellipse(tip[0] + Math.cos(th) * 4.5, tip[1] + Math.sin(th) * 4.5, 5.2, 2.3, th, 0, TAU);
    g.fill();
  }

  for (let i = 5; i >= 0; i--) {
    const pg = parts[i];
    g.globalAlpha = isClear(i) ? 0.55 : col.alpha;
    g.fillStyle = partCol(i);
    g.beginPath(); g.ellipse(pg.cx, pg.cy, pg.rx, pg.ry, pg.th, 0, TAU); g.fill();
    g.globalAlpha = 0.35;
    g.strokeStyle = col.dark; g.lineWidth = 0.8; g.stroke();
    g.fillStyle = col.light;
    g.beginPath();
    g.ellipse(pg.cx - Math.sin(pg.th) * pg.ry * 0.4, pg.cy + Math.cos(pg.th) * pg.ry * 0.4, pg.rx * 0.7, pg.ry * 0.3, pg.th, 0, TAU);
    g.fill();
  }

  if (s.gravid > 0) {
    const prog = gravidProgress(s), er = rng(s.eggSeed);
    const body = mix('#ffd92e', '#e2a21e', clamp((prog - 0.5) / 0.5, 0, 1));
    for (let i = 0; i < 24; i++) {
      const tp = 0.9 + er() * 4.4, k = Math.min(5, Math.floor(tp)), fr = tp - k, th = ang[k];
      const bx = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * fr, by = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * fr;
      const off = R[k] * 0.8 + 0.6 + er() * 5, rr = 2.0 + er() * 0.9;
      const ex = bx + Math.sin(th) * off + Math.sin(t * 3 + i) * 0.25, ey = by - Math.cos(th) * off;
      g.globalAlpha = 1;
      g.fillStyle = body; g.strokeStyle = 'rgba(95,60,0,0.8)'; g.lineWidth = 0.7;
      g.beginPath(); g.arc(ex, ey, rr, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.75)';
      g.beginPath(); g.arc(ex - rr * 0.3, ey - rr * 0.35, rr * 0.28, 0, TAU); g.fill();
      if (prog > 0.72) { g.fillStyle = '#16180f'; g.beginPath(); g.arc(ex + rr * 0.25, ey + rr * 0.1, rr * 0.32, 0, TAU); g.fill(); }
    }
  }

  g.globalAlpha = 0.75;
  g.strokeStyle = col.light; g.lineWidth = 0.9;
  for (let i = 1; i <= 4; i++) {
    const p = pts[i], th = ang[i] - 0.1, len = R[i] * 0.8 + 3.5, fl = Math.sin(t * 14 + i) * 0.6;
    g.beginPath();
    g.moveTo(p[0] + Math.sin(th) * R[i] * 0.7, p[1] - Math.cos(th) * R[i] * 0.7);
    g.lineTo(p[0] + Math.sin(th) * len + fl, p[1] - Math.cos(th) * len);
    g.stroke();
  }

  g.globalAlpha = isClear(6) ? 0.55 : col.alpha;
  g.fillStyle = partCol(6);
  g.beginPath(); g.ellipse(10, -10.5, 13.5, 8.6, -0.05, 0, TAU); g.fill();
  g.globalAlpha = col.alpha;
  g.fillStyle = partCol(7);
  g.beginPath(); g.ellipse(19, -9.5, 7.5, 5.4, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(24, -12.5); g.lineTo(32, -15.5); g.lineTo(25, -9.5); g.closePath(); g.fill();
  g.globalAlpha = 0.4;
  g.strokeStyle = col.dark; g.lineWidth = 0.8;
  g.beginPath(); g.ellipse(10, -10.5, 13.5, 8.6, -0.05, 0, TAU); g.stroke();
  g.fillStyle = col.light;
  g.beginPath(); g.ellipse(11, -14.2, 9, 3, -0.08, 0, TAU); g.fill();

  const dot = (pg, ox, oy) => [
    pg.cx + Math.cos(pg.th) * ox * pg.rx - Math.sin(pg.th) * oy * pg.ry,
    pg.cy + Math.sin(pg.th) * ox * pg.rx + Math.cos(pg.th) * oy * pg.ry,
  ];
  if (P.kind === 'saddle') {
    g.globalAlpha = 0.85; g.fillStyle = col.c2;
    for (const k of [1, 2, 3]) {
      const pg = parts[k];
      g.beginPath(); g.ellipse(pg.cx - Math.sin(pg.th) * pg.ry * 0.15, pg.cy + Math.cos(pg.th) * pg.ry * 0.15, pg.rx * 0.62, pg.ry * 0.78, pg.th, 0, TAU); g.fill();
    }
    g.beginPath(); g.ellipse(5, -12.5, 5.5, 4, 0, 0, TAU); g.fill();
  } else if (P.kind === 'stripe') {
    g.globalAlpha = 0.9; g.strokeStyle = col.c2; g.lineWidth = P.sw;
    g.beginPath();
    g.moveTo(27, -14.2); g.lineTo(19, -14.4); g.lineTo(10, -16.4);
    for (let k = 0; k < 6; k++) { const pg = parts[k]; g.lineTo(pg.cx - Math.sin(pg.th) * pg.ry * 0.5, pg.cy + Math.cos(pg.th) * pg.ry * 0.5); }
    g.stroke();
  } else if (P.kind === 'spots') {
    g.globalAlpha = 0.85; g.fillStyle = col.c2;
    for (const sp of P.spots) { const [x, y] = dot(parts[sp.k], sp.ox, sp.oy); g.beginPath(); g.arc(x, y, sp.r, 0, TAU); g.fill(); }
  } else if (P.kind === 'speckle') {
    g.globalAlpha = 0.55;
    for (const sp of P.speck) { const [x, y] = dot(parts[sp.k], sp.ox, sp.oy); g.fillStyle = sp.light ? col.light : col.dark; g.beginPath(); g.arc(x, y, sp.r, 0, TAU); g.fill(); }
  } else if (P.kind === 'tiger') {
    g.globalAlpha = 0.85; g.strokeStyle = col.dark; g.lineWidth = 1.5;
    for (const k of [0, 1, 2, 3, 4, 6]) { g.beginPath(); g.moveTo(...dot(parts[k], 0.15, -0.9)); g.lineTo(...dot(parts[k], -0.15, 0.7)); g.stroke(); }
  } else if (P.kind === 'snow') {
    g.globalAlpha = 0.95; g.fillStyle = '#fff';
    for (const sp of P.spots) { const [x, y] = dot(parts[sp.k], sp.ox, sp.oy); g.beginPath(); g.arc(x, y, sp.r * 0.6, 0, TAU); g.fill(); }
  }

  const backLine = (color, width, alpha) => {
    g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = width;
    g.beginPath(); g.moveTo(25, -13.8); g.lineTo(17, -15.6); g.lineTo(9, -18);
    for (let k = 0; k < 6; k++) g.lineTo(...dot(parts[k], 0, 0.72));
    g.stroke();
  };
  if (P.kind === 'skunk') backLine('#fbf6ea', 2.2, 0.95);

  if (col.mark === 'gold') backLine(col.mk, 3, 0.95);
  else if (col.mark === 'neon') backLine(col.mk, 1.4, 0.9);
  else if (col.mark === 'pearl') {
    g.globalAlpha = 0.85; g.fillStyle = col.mk; g.beginPath(); g.ellipse(14, -11, 4.6, 3.6, 0, 0, TAU); g.fill();
  } else if (col.mark === 'wild' || col.mark === 'dots') {
    const wild = col.mark === 'wild';
    g.fillStyle = col.mk; g.globalAlpha = wild ? 0.55 : 0.85;
    for (const sp of (wild ? P.speck : P.spots)) { const [x, y] = dot(parts[sp.k], sp.ox, sp.oy); g.beginPath(); g.arc(x, y, wild ? sp.r : sp.r * 0.85, 0, TAU); g.fill(); }
  }
  g.globalAlpha = 1;

  g.fillStyle = '#10141a';
  g.beginPath(); g.arc(19.6, -14.4, 1.4, 0, TAU); g.fill();
  g.beginPath(); g.arc(21.8, -13.2, 1.8, 0, TAU); g.fill();
  g.fillStyle = '#fff';
  g.beginPath(); g.arc(22.2, -13.8, 0.55, 0, TAU); g.fill();

  drawLegs(g, s, col, 1, 5);
  const peck = Math.sin(t * 18 + s.seed) * 1.3 * s.dip;
  g.strokeStyle = col.dark; g.lineWidth = 1; g.globalAlpha = 0.9;
  for (const o of [0, 2]) {
    g.beginPath(); g.moveTo(19 + o, -6); g.lineTo(23.5 + o + peck, -3.8 + peck * 0.3); g.stroke();
  }

  const wob = Math.sin(t * 2.1 + s.seed) * 3, wob2 = Math.sin(t * 1.4 + s.seed * 2) * 4, back = s.curl * 18;
  g.strokeStyle = col.light; g.lineWidth = 0.8; g.globalAlpha = 0.85;
  g.beginPath(); g.moveTo(24, -11); g.quadraticCurveTo(40 - back, -26 + wob, 64 - back * 2.2, -20 + wob2); g.stroke();
  g.beginPath(); g.moveTo(24, -10.5); g.quadraticCurveTo(40 - back, -8 + wob2 * 0.5, 60 - back * 2, -2 + wob); g.stroke();
  g.beginPath(); g.moveTo(25, -12); g.quadraticCurveTo(30, -17 + wob * 0.4, 35 - back * 0.5, -21 + wob); g.stroke();

  g.restore();
  g.globalAlpha = 1;
}

function drawLegs(g, s, col, alpha, n) {
  g.globalAlpha = alpha * 0.85;
  g.strokeStyle = col.dark;
  g.lineWidth = 0.9;
  for (let i = 0; i < n; i++) {
    const hx = 16 - i * 4.2, hy = -5.5;
    const ph = s.walk + i * 1.3 + (alpha < 1 ? 1.6 : 0);
    const fx = hx - 2 + Math.sin(ph) * 3.2, lift = Math.max(0, Math.cos(ph)) * 2.5, gx = s.ground;
    const footX = fx * gx + (hx - 4) * (1 - gx), footY = -lift * gx - 4 * (1 - gx);
    g.beginPath();
    g.moveTo(hx, hy);
    g.lineTo((hx + footX) / 2 + 1.8, -3.2 + footY / 2);
    g.lineTo(footX, footY);
    g.stroke();
  }
  g.globalAlpha = 1;
}

function randomSnailGenes() {
  const C = CONFIG.snail;
  return {
    m1: weightedIndex(C.shells), m2: weightedIndex(C.shells), body: weightedIndex(C.bodies),
    kind: pickWeighted(C.patterns).kind, seed: Math.random() * 1e9 | 0, hue: rand(-15, 15), dl: rand(-0.06, 0.06),
  };
}

function snailColors(g) {
  const C = CONFIG.snail, A = C.shells[g.m1] || C.shells[0], B = C.shells[g.m2] || C.shells[0];
  const c2 = g.m1 === g.m2 ? shiftColor(A.c2, 30, 0.05) : B.c2;
  return {
    base: shiftColor(A.base, g.hue, g.dl), line: shiftColor(A.line, g.hue, g.dl * 0.5), c2: shiftColor(c2, g.hue * 0.5, 0),
    body: shiftColor((C.bodies[g.body] || C.bodies[0]).color, g.hue * 0.3, g.dl),
  };
}

function addSnail(x, genes, yDrop, depthArg, opts = {}) {
  const C = CONFIG.snail, depth = depthArg ?? randomDepth(), g = genes || randomSnailGenes();
  const s = {
    type: 'snail', depth, dTarget: depth, depthRate: C.depthRate,
    x: clamp(x ?? rand(120, W - 120), 40, W - 40), y: yDrop ?? 0, ref: opts.ref || null, lane: 3,
    dir: Math.random() < 0.5 ? -1 : 1, genes: g, col: snailColors(g), pat: buildPattern(g),
    sex: 'h', age: opts.age ?? rand(C.breed.adultAfter + C.breed.growTime, 400), gravid: 0, sire: null, fed: 40,
    baseSize: C.size * rand(0.85, 1.2), size: 1, speed: rand(...C.speed),
    state: 'rest', timer: rand(1, 4), tx: x, t: rand(0, 50), tilt: 0, moveAmt: 0, climbCd: 0,
  };
  s.size = s.baseSize * growth(s);
  s.tx = s.x;
  if (opts.y !== undefined) s.y = opts.y; else landCreature(s);
  state.snails.push(s);
  return s;
}

function updateSnail(s, dt) {
  s.t += dt; s.age += dt;
  if (s.fed > 0) s.fed -= dt;
  if (s.climbCd > 0) s.climbCd -= dt;
  s.size = s.baseSize * growth(s);
  breedStep(s, dt);
  if (s.state === 'held') return;
  if (s.ref && !s.ref.alive) { s.ref = null; landCreature(s); }
  let moving = 0;
  if (s.state === 'rest') {
    s.timer -= dt;
    if (s.timer <= 0) {
      s.state = 'move'; s.timer = rand(12, 35);
      if (!s.ref && Math.random() < 0.25) s.dTarget = pickAdjacentDepth(s.depth);
      const far = Math.abs(s.depth - s.dTarget) > 0.01;
      s.tx = clamp(s.x + (far ? (Math.random() < 0.5 ? -1 : 1) * rand(120, 220) : rand(-180, 180)), 40, W - 40);
      if (far) s.timer = 40;
    }
  } else {
    const dx = s.tx - s.x;
    s.timer -= dt;
    if (Math.abs(dx) < 3 || s.timer <= 0) { s.state = 'rest'; s.timer = rand(2, 8); }
    else {
      s.dir = Math.sign(dx);
      const ox = s.x;
      let r = walkStep(s, s.dir * s.speed * dt);
      if (r === 'fall') { s.x = ox; r = 'blocked'; }
      if (r !== 'ok') { s.state = 'rest'; s.timer = rand(1, 3); } else moving = 1;
    }
  }
  if (moving) s.fed = Math.max(s.fed, 30);
  if (moving && !s.ref && s.depth !== s.dTarget) s.depth += clamp(s.dTarget - s.depth, -s.depthRate * dt, s.depthRate * dt);
  if (s.ref) {
    for (const p of s.ref.patches) {
      if (patchGrazable(p) && Math.abs(s.ref.x + p.u - s.x) < 14) { grazePatch(s.ref, p, s, 0.05, dt); s.fed = 120; }
    }
  }
  for (let i = state.foods.length - 1; i >= 0; i--) {
    const f = state.foods[i];
    if (f.landed && f.ref === s.ref && Math.abs(f.x - s.x) < 10 && Math.abs(f.depth - s.depth) < 0.3) { state.foods.splice(i, 1); s.fed = 120; }
  }
  const ty = surfY(s, s.x);
  if (ty === null) { s.ref = null; landCreature(s); }
  else {
    easeY(s, ty, 10, dt);
    const a = surfY(s, s.x - 8), b = surfY(s, s.x + 8);
    s.tilt += ((a !== null && b !== null ? Math.atan2(b - a, 16) * 0.8 : 0) - s.tilt) * Math.min(1, dt * 8);
  }
  s.moveAmt += (moving - s.moveAmt) * Math.min(1, dt * 6);
}

function drawSnail(g, s, now) {
  const t = now * 0.001, col = s.col, P = s.pat, k = s.size * dScale(s);
  g.fillStyle = 'rgba(0,0,0,0.16)';
  g.beginPath(); g.ellipse(s.x, s.y + 1, 13 * k, 2.4 * k, 0, 0, TAU); g.fill();

  g.save();
  g.translate(s.x, s.y);
  g.rotate(s.tilt);
  g.scale(s.dir * k, k);
  g.lineCap = 'round';
  const und = Math.sin(s.t * 3) * s.moveAmt;
  g.fillStyle = col.body;
  g.beginPath(); g.ellipse(0, -2.6, 12.5 + und * 0.9, 3.2, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(11, -4.6, 4.2, 3.4, -0.2, 0, TAU); g.fill();
  g.strokeStyle = col.body; g.lineWidth = 1.2;
  const sw = Math.sin(t * 1.6 + s.genes.seed % 5) * 1.2;
  for (const [bx, ex] of [[13, 17], [11.5, 13]]) {
    g.beginPath(); g.moveTo(bx, -6.5); g.lineTo(ex + sw, -12.5); g.stroke();
    g.fillStyle = '#1a1d22';
    g.beginPath(); g.arc(ex + sw, -12.7, 0.95, 0, TAU); g.fill();
  }
  g.save();
  g.translate(-2, -10);
  g.rotate(-0.25);
  const R = 9.5;
  const grad = g.createRadialGradient(-R * 0.3, -R * 0.3, 1, 0, 0, R * 1.1);
  grad.addColorStop(0, mix(col.base, '#ffffff', 0.28));
  grad.addColorStop(1, col.base);
  g.fillStyle = grad;
  g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();

  g.save();
  g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip();
  g.strokeStyle = col.c2; g.fillStyle = col.c2; g.lineCap = 'round';
  if (P.kind === 'bands') {
    g.globalAlpha = 0.75; g.lineWidth = 2.1;
    for (const f of [0.4, 0.66, 0.88]) { g.beginPath(); g.arc(0, 0, R * f, 0.4, 5.4); g.stroke(); }
  } else if (P.kind === 'speckle') {
    g.globalAlpha = 0.85;
    for (const sp of P.speck) { g.fillStyle = sp.light ? col.c2 : col.line; g.beginPath(); g.arc(sp.ox * R * 0.95, sp.oy * R * 0.95, sp.r * 1.2, 0, TAU); g.fill(); }
  } else if (P.kind === 'zigzag') {
    g.globalAlpha = 0.85; g.lineWidth = 1.4;
    for (const f of [0.5, 0.78]) {
      g.beginPath();
      for (let a = 0, i = 0; a <= TAU + 0.01; a += 0.32, i++) {
        const rr = R * f + (i % 2 ? 1.7 : -1.7);
        i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      g.stroke();
    }
  } else if (P.kind === 'spiral') {
    g.globalAlpha = 0.8; g.lineWidth = 1.7;
    for (let off = 1; off <= 2; off++) {
      g.beginPath();
      for (let u = 0; u <= 1.001; u += 0.02) {
        const a = u * Math.PI * 6.4 + off * (TAU / 3), rr = R * (0.08 + 0.9 * u);
        u ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      g.stroke();
    }
  } else if (P.kind === 'blotch') {
    g.globalAlpha = 0.8;
    for (const sp of P.spots.slice(0, 5)) { g.beginPath(); g.arc(sp.ox * R * 0.85, sp.oy * R * 0.85, 2.2 + sp.r * 1.4, 0, TAU); g.fill(); }
  }
  g.restore();

  g.strokeStyle = col.line; g.lineWidth = 1.1; g.globalAlpha = 0.75;
  g.beginPath();
  for (let u = 0; u <= 1.001; u += 0.02) {
    const a = u * Math.PI * 6.4, rr = R * (0.08 + 0.9 * u);
    u ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  g.stroke();
  g.globalAlpha = 1;
  g.restore();
  g.restore();
}

const FISH_Z = 180;
const fishIndex = id => CONFIG.fish.species.findIndex(p => p.id === id);

let shoalSeq = 1;
const shoalMates = s => state.fish.filter(o => o !== s && o.sp === s.sp && o.shoal === s.shoal);
function shoalCap() { const [a, b] = CONFIG.fish.school.size; return Math.floor(rand(a, b + 1)); }
function joinShoal(s, prefer) {
  const cap = CONFIG.fish.school.size[1], size = new Map(), near = new Map();
  for (const o of state.fish) {
    if (o === s || o.sp !== s.sp || !o.shoal) continue;
    size.set(o.shoal, (size.get(o.shoal) || 0) + 1);
    const d = Math.hypot(o.x - s.x, o.y - s.y, (o.depth - s.depth) * FISH_Z);
    if (!near.has(o.shoal) || d < near.get(o.shoal)) near.set(o.shoal, d);
  }
  if (prefer && (size.get(prefer) || 0) > 0 && size.get(prefer) < cap) { s.shoal = prefer; return; }
  let best = 0, bd = CONFIG.fish.school.range * 1.8;
  for (const [id, n] of size) if (n < cap && near.get(id) < bd) { bd = near.get(id); best = id; }
  s.shoal = best || shoalSeq++;
}

function randomFishGenes(sp) {
  const P = CONFIG.fish.species[sp], A = CONFIG.fish.accents;
  if (P.wild && Math.random() < (P.wildChance ?? 0.5)) {
    return { ...P.wild, seed: Math.random() * 1e9 | 0, hue: rand(-6, 6), dl: rand(-0.03, 0.03) };
  }
  return {
    m1: weightedIndex(P.bodies), m2: Math.floor(Math.random() * A.length), kind: pickWeighted(P.patterns).kind,
    seed: Math.random() * 1e9 | 0, hue: rand(-18, 18), dl: rand(-0.06, 0.06),
  };
}

function fishColors(g, P) {
  const B = P.bodies[g.m1] || P.bodies[0], acc = CONFIG.fish.accents[g.m2] || CONFIG.fish.accents[0];
  const sh = c => shiftColor(c, g.hue, g.dl), a1 = shiftColor(acc, g.hue * 0.4, 0);
  return { back: sh(B.back), body: sh(B.body), belly: sh(B.belly), fin: sh(B.fin), a1, a2: shiftColor(a1, 150, 0) };
}

function addFish(x, y, sp, depth, genes, opts = {}) {
  const P = CONFIG.fish.species[sp], B = CONFIG.fish.breed, d = clamp(depth ?? randomDepth(), 0, TOP);
  const g = genes || randomFishGenes(sp);
  x = clamp(x, 50, W - 50);
  const s = {
    type: 'fish', sp, depth: d, dTarget: Math.round(d), depthRate: 0, ref: null, lane: 0,
    genes: g, col: fishColors(g, P), pat: buildPattern(g),
    sex: opts.sex ?? (Math.random() < 0.5 ? 'f' : 'm'), age: opts.age ?? rand(B.adultAfter + B.growTime, 500),
    gravid: 0, sire: null, fed: 40,
    x, y: clamp(y, 90, groundAt(x, d) - 40), vx: rand(-20, 20), vy: 0, vz: 0,
    dir: Math.random() < 0.5 ? -1 : 1, flip: 0, state: 'swim', timer: 0,
    tx: x, ty: y, tz: d * FISH_Z, t: rand(0, 50), phase: rand(0, 6), tilt: 0,
    baseSize: CONFIG.fish.size * P.size * rand(0.9, 1.1), size: 1, speed: rand(...P.speed), food: null, algae: null, hurry: 0,
  };
  s.size = s.baseSize * growth(s);
  s.flip = s.dir;
  s.shoal = opts.shoal || 0;
  if (P.school && !s.shoal) joinShoal(s, opts.shoalOf);
  pickFishTarget(s);
  state.fish.push(s);
  return s;
}

function addFishGroupAt(x, y, pick, depth, count) {
  const sp = pick === 'random' ? CONFIG.fish.species.indexOf(pickWeighted(CONFIG.fish.species)) : fishIndex(pick);
  if (sp < 0) return;
  const P = CONFIG.fish.species[sp], n = count ?? (P.school ? 4 : 1);
  const sizes = [];
  for (let rem = P.school ? n : 0; rem > 0;) { let c = Math.min(shoalCap(), rem); if (rem - c === 1) c = rem; sizes.push(c); rem -= c; }
  let shoal = 0, left = 0, cx = x, cy = y, cd = depth, k = 0;
  for (let i = 0; i < n && hasRoom('fish'); i++) {
    if (P.school && left <= 0) {
      shoal = shoalSeq++; left = sizes[k++];
      if (i > 0) { cx = rand(120, W - 120); cy = rand(140, Math.max(200, H * 0.6)); cd = randomDepth(); }
    }
    left--;
    addFish(cx + rand(-40, 40), cy + rand(-30, 30), sp, cd + (n > 1 ? rand(-0.15, 0.15) : 0), undefined, { sex: n > 1 ? (i % 2 ? 'm' : 'f') : undefined, shoal: P.school ? shoal : 0 });
  }
}

function findAlgaeFor(s) {
  const c = [];
  for (const o of state.items) {
    if (!o.grows) continue;
    for (const p of o.patches) {
      if (p.kind !== 'algae' || !patchGrazable(p)) continue;
      const dx = o.x + p.u - s.x, dy = (o.y + (topAt(o, p.u) ?? 0)) - s.y, dz = (layerIndex(o.layer) - s.depth) * FISH_Z;
      c.push({ o, p, d: Math.hypot(dx, dy * 0.5, dz) });
    }
  }
  if (!c.length) return null;
  c.sort((a, b) => a.d - b.d);
  return c[Math.min(c.length - 1, Math.floor(Math.random() * 3))];
}

const fishClearance = s => Math.max(22, FISH_SHAPES[CONFIG.fish.species[s.sp].kind].hB * (s.size || 1) + 8);

function pickFishTarget(s) {
  const P = CONFIG.fish.species[s.sp];
  s.timer = rand(4, 9);
  s.algae = null;
  if (P.grazer && Math.random() < 0.85) {
    const a = findAlgaeFor(s);
    if (a) {
      s.algae = a;
      s.tx = a.o.x + a.p.u;
      s.ty = a.o.y + (topAt(a.o, a.p.u) ?? 0) - 7;
      s.tz = layerIndex(a.o.layer) * FISH_Z;
      s.state = 'approach';
      s.timer = 14;
      return;
    }
  }
  s.state = 'swim';
  if (P.school) {
    if (Math.random() < 0.3 && !shoalMates(s).length) joinShoal(s);
    for (const o of shoalMates(s)) {
      if (o.state === 'swim' && Math.hypot(o.x - s.x, o.y - s.y) < 300) {
        s.tx = clamp(o.tx + rand(-70, 70), 60, W - 60); s.ty = o.ty + rand(-45, 45); s.tz = clamp(o.tz + rand(-40, 40), 0, TOP * FISH_Z);
        return;
      }
    }
  }
  s.tx = rand(80, W - 80);
  s.tz = clamp(s.depth + rand(-0.9, 0.9), 0, TOP) * FISH_Z;
  const gnd = groundAt(s.tx, s.tz / FISH_Z), clear = fishClearance(s);
  if (P.bottom || P.grazer) s.ty = gnd - clear - rand(0, P.bottom ? 14 : 65);
  else if (P.zone) s.ty = 90 + (gnd - clear - 110) * rand(P.zone[0], P.zone[1]);
  else s.ty = rand(90, gnd - 40);
  if (P.oc) s.timer += Math.hypot(s.tx - s.x, s.ty - s.y) / s.speed;
}

function updateFish(s, dt) {
  const P = CONFIG.fish.species[s.sp];
  s.t += dt; s.age += dt;
  if (s.fed > 0) s.fed -= dt;
  if (Math.random() < dt * 0.05) s.fed = Math.max(s.fed, 40);
  s.size = s.baseSize * (s.sex === 'f' ? 1.06 : 0.95) * growth(s);
  breedStep(s, dt);
  if (s.state === 'held') return;
  if (s.algae && !s.algae.o.alive) pickFishTarget(s);

  if ((s.state === 'swim' || s.state === 'approach') && !P.grazer && state.foods.length && Math.random() < dt * 1.2) {
    let best = null, bd = Infinity;
    for (const f of state.foods) {
      const d = Math.hypot(f.x - s.x, f.y - s.y, (f.depth - s.depth) * FISH_Z * 0.8);
      if (d < bd) { bd = d; best = f; }
    }
    if (best) { s.food = best; s.state = 'chase'; }
  }
  if (s.state === 'chase') {
    const f = s.food;
    if (!f || !state.foods.includes(f)) { s.food = null; pickFishTarget(s); }
    else {
      s.tx = f.x; s.ty = f.y; s.tz = f.depth * FISH_Z;
      if (Math.hypot(f.x - s.x, f.y - s.y) < 10 && Math.abs(f.depth - s.depth) < 0.3) {
        state.foods.splice(state.foods.indexOf(f), 1);
        s.food = null; s.state = 'eat'; s.timer = 0.5; s.fed = 120;
      }
    }
  } else if (s.state === 'eat') {
    s.timer -= dt;
    if (s.timer <= 0) pickFishTarget(s);
  } else {
    s.timer -= dt;
    const arrived = Math.hypot(s.tx - s.x, s.ty - s.y, s.tz - s.depth * FISH_Z) < 24;
    if (s.state === 'swim' && (arrived || s.timer <= 0)) pickFishTarget(s);
    else if (s.state === 'approach') {
      if (arrived && Math.abs(s.tz / FISH_Z - s.depth) < 0.2) { s.state = 'graze'; s.timer = rand(4, 8); }
      else if (s.timer <= 0) pickFishTarget(s);
    } else if (s.state === 'graze') {
      const a = s.algae;
      if (!a || !a.o.patches.includes(a.p)) pickFishTarget(s);
      else {
        s.fed = 120;
        if (grazePatch(a.o, a.p, s, CONFIG.algae.eatRate * 1.2, dt) || s.timer <= 0) pickFishTarget(s);
      }
    }
  }

  const gz = s.depth * FISH_Z, spd = s.speed * (s.state === 'chase' ? 1.6 : s.state === 'graze' ? 0.12 : s.state === 'eat' ? 0.2 : 1);
  const dx = s.tx - s.x, dy = s.ty - s.y, dz = s.tz - gz, dist = Math.hypot(dx, dy, dz) || 1;
  let ax = (dx / dist * spd - s.vx) * 1.6, ay = (dy / dist * spd - s.vy) * 1.6, az = (dz / dist * spd * (s.hurry > 0 ? 2.6 : 0.6) - s.vz) * 1.6;
  if (s.hurry > 0) s.hurry -= dt;
  if (s.state === 'graze') { ax += dx * 3; ay += dy * 3; }

  if (P.school) {
    const K = CONFIG.fish.school, sep = K.spacing * (0.8 + 0.2 * s.size);
    let n = 0, cx = 0, cy = 0, cz = 0, avx = 0, avy = 0, avz = 0, sx = 0, sy = 0, sz = 0, rx = 0, ry = 0, rz = 0;
    for (const o of state.fish) {
      if (o === s || o.sp !== s.sp) continue;
      const ox = o.x - s.x, oy = o.y - s.y, oz = (o.depth - s.depth) * FISH_Z, d = Math.hypot(ox, oy, oz);
      if (o.shoal === s.shoal) {
        if (d > K.range) continue;
        n++; cx += o.x; cy += o.y; cz += o.depth * FISH_Z; avx += o.vx; avy += o.vy; avz += o.vz;
        if (d < sep && d > 0.1) { sx -= ox / d * (sep - d); sy -= oy / d * (sep - d); sz -= oz / d * (sep - d); }
      } else if (d < K.apart && d > 0.1) {
        rx -= ox / d * (K.apart - d); ry -= oy / d * (K.apart - d); rz -= oz / d * (K.apart - d);
      }
    }
    if (n) {
      ax += (cx / n - s.x) * K.cohesion + (avx / n - s.vx) * K.align + sx * 6;
      ay += (cy / n - s.y) * K.cohesion + (avy / n - s.vy) * K.align + sy * 6;
      az += (cz / n - gz) * K.cohesion + (avz / n - s.vz) * K.align + sz * 6;
    }
    ax += rx * K.apartForce; ay += ry * K.apartForce; az += rz * K.apartForce * 0.5;
  }
  if (s.x < 80) ax += (80 - s.x) * 4;
  if (s.x > W - 80) ax -= (s.x - (W - 80)) * 4;
  if (s.y < 80) ay += (80 - s.y) * 4;
  const floor = groundAt(s.x, s.depth) - (s.state === 'chase' || P.bottom ? 12 : fishClearance(s));
  const margin = P.bottom ? 8 : 30;
  if (s.y > floor - margin && s.state !== 'graze' && s.state !== 'approach') ay -= (s.y - (floor - margin)) * 5;
  if (gz < 15) az += (15 - gz) * 4;
  if (gz > 2 * FISH_Z - 15) az -= (gz - (2 * FISH_Z - 15)) * 4;

  s.vx += ax * dt; s.vy += ay * dt; s.vz += az * dt;
  const sp = Math.hypot(s.vx, s.vy, s.vz), maxS = s.speed * 1.7;
  if (sp > maxS) { s.vx *= maxS / sp; s.vy *= maxS / sp; s.vz *= maxS / sp; }
  s.x = clamp(s.x + s.vx * dt, 40, W - 40);
  s.y = Math.min(s.y + s.vy * dt, floor + (s.state === 'graze' || s.state === 'approach' ? 60 : 0));
  s.y = Math.max(s.y, 50);
  s.depth = clamp((gz + s.vz * dt) / FISH_Z, 0, TOP);
  s.dTarget = Math.round(s.depth);

  if (Math.abs(s.vx) > 6) s.dir = Math.sign(s.vx);
  s.flip += (s.dir - s.flip) * Math.min(1, dt * 8);
  const tilt = clamp(Math.atan2(s.dir * s.vy, Math.abs(s.vx) + 12), -0.6, 0.6);
  s.tilt += (tilt - s.tilt) * Math.min(1, dt * 6);
  s.phase += dt * (5 + Math.hypot(s.vx, s.vy) / 9);
}

function fishBody(g, L, hT, hB) {
  const n = L / 2, tb = -L / 2;
  g.beginPath();
  g.moveTo(n, 0.5);
  g.bezierCurveTo(n * 0.7, -hT, n * 0.1, -hT * 1.05, tb * 0.55, -hT * 0.45);
  g.lineTo(tb, -hT * 0.18);
  g.lineTo(tb, hB * 0.18);
  g.bezierCurveTo(tb * 0.55, hB * 0.5, n * 0.1, hB * 1.05, n * 0.7, hB * 0.9);
  g.bezierCurveTo(n * 0.92, hB * 0.6, n, hB * 0.4, n, 0.5);
  g.closePath();
}

function fishTail(g, tb, wag, span, len, fork) {
  g.beginPath();
  g.moveTo(tb + 1, 0);
  g.quadraticCurveTo(tb - len * 0.5, -span * 0.5 + wag * 0.5, tb - len, -span + wag);
  g.quadraticCurveTo(tb - len * fork, wag * 0.5, tb - len, span + wag);
  g.quadraticCurveTo(tb - len * 0.5, span * 0.5 + wag * 0.5, tb + 1, 0);
  g.closePath();
  g.fill();
}

function fishEye(g, x, y, r, ring) {
  g.fillStyle = ring; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.fillStyle = '#0d1014'; g.beginPath(); g.arc(x + r * 0.15, y, r * 0.58, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(x - r * 0.1, y - r * 0.3, r * 0.2, 0, TAU); g.fill();
}

function fishFins(g, hT, hB, wag, col) {
  g.globalAlpha = 0.72; g.fillStyle = col;
  g.beginPath(); g.moveTo(-4, -hT * 0.9); g.lineTo(2 + wag * 0.15, -hT - 5); g.lineTo(7, -hT * 0.8); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-7, hB * 0.8); g.lineTo(-3 + wag * 0.2, hB + 4.5); g.lineTo(3, hB * 0.85); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(9, hB * 0.35); g.lineTo(3 - wag * 0.2, hB * 0.9 + 2.5); g.lineTo(6, hB * 0.15); g.closePath(); g.fill();
  g.globalAlpha = 1;
}

const FISH_SHAPES = {
  tetra:   { L: 40, hT: 6.4, hB: 5.8, tail: [9, 10, 0.62], eye: [13.5, -1.4, 2.5], ring: '#e8eef2', wag: 1 },
  rasbora: { L: 38, hT: 7,   hB: 6.4, tail: [9, 10, 0.6],  eye: [12.5, -1.6, 2.4], ring: '#f6e4b0', wag: 1 },
  oto:     { L: 34, hT: 4.6, hB: 3.8, tail: [5, 6, 0.35],  eye: [11.5, -1.5, 2.1], ring: '#d9c58a', wag: 0.6 },
  angel:   { L: 34, hT: 15,  hB: 15,  tail: [11, 13, 0.75], eye: [9.5, -3, 2.6],   ring: '#f0c060', wag: 0.5 },
  disc:    { L: 40, hT: 19,  hB: 18,  tail: [10, 9, 0.9],   eye: [11.5, -4, 3],    ring: '#e0381c', wag: 0.4 },
  guppy:   { L: 30, hT: 4.8, hB: 5,   tail: [12, 17, 1],    eye: [10, -1.3, 2.1],  ring: '#e8eef2', wag: 1.2 },
  betta:   { L: 34, hT: 6,   hB: 6,   tail: [17, 22, 1.1],  eye: [11.5, -1.5, 2.2], ring: '#c0c8d8', wag: 0.8 },
  gourami: { L: 42, hT: 10,  hB: 10,  tail: [10, 11, 0.8],  eye: [14, -2, 2.6],    ring: '#f0a050', wag: 0.6 },
  ramirezi:{ L: 34, hT: 10,  hB: 8,   tail: [9, 10, 0.95],  eye: [10.5, -3, 2.5],  ring: '#e83828', wag: 0.8 },
  platy:   { L: 32, hT: 8,   hB: 8,   tail: [9, 9, 1.1],    eye: [10, -1.8, 2.4],  ring: '#f0e0c0', wag: 1 },
  cory:    { L: 32, hT: 10,  hB: 5,   tail: [8, 9, 0.6],    eye: [9.5, -3.4, 2.4], ring: '#e8d8a0', wag: 0.8 },
  ancistrus:{ L: 40, hT: 7,  hB: 4,   tail: [8, 8, 0.85],   eye: [12, -2.8, 2],    ring: '#b89858', wag: 0.5 },
  barb:    { L: 36, hT: 10,  hB: 9,   tail: [9, 10, 0.55],  eye: [11.5, -2.2, 2.5], ring: '#f4d890', wag: 1 },
};

function fishBackFins(g, kind, Sh, wag, col) {
  const poly = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.closePath(); g.fill(); };
  const hT = Sh.hT, hB = Sh.hB, w = wag * 0.6;
  g.fillStyle = col.fin; g.globalAlpha = 0.78;
  if (kind === 'angel') {
    poly(8, -hT * 0.7, -2, -hT - 12, -20 + w, -hT - 22, -10, -hT - 2, -12, -hT * 0.3);
    poly(8, hB * 0.7, -2, hB + 12, -20 + w, hB + 22, -10, hB + 2, -12, hB * 0.3);
    g.strokeStyle = col.fin; g.lineWidth = 1.1;
    g.beginPath(); g.moveTo(8, hB * 0.6); g.quadraticCurveTo(6, hB + 14, -10 + w, hB + 27); g.stroke();
  } else if (kind === 'disc') {
    poly(10, -hT * 0.8, -8, -hT - 8, -20 + w * 0.3, -hT * 0.45, -12, -hT * 0.4, -6, -hT * 0.5);
    poly(10, hB * 0.8, -8, hB + 8, -20 + w * 0.3, hB * 0.45, -12, hB * 0.4, -6, hB * 0.5);
  } else if (kind === 'betta') {
    poly(4, -hT * 0.7, -6, -hT - 11, -22 + w, -hT - 9, -18, -hT, -12, -1);
    poly(8, hB * 0.7, 2, hB + 19, -24 + w * 1.4, hB + 17, -18, hB, -13, 1);
  } else if (kind === 'cory' || kind === 'ancistrus') {
    const h = kind === 'cory' ? 9 : 11;
    poly(6, -hT * 0.8, 3, -hT - h, -5 + w * 0.3, -hT - h + 2, -5, -hT * 0.9, -7, -hT * 0.7);
  } else if (kind === 'platy' || kind === 'barb' || kind === 'ramirezi') {
    poly(6, -hT * 0.8, 1, -hT - 7, -9 + w * 0.3, -hT - (kind === 'ramirezi' ? 5 : 2), -8, -hT * 0.8, -9, -hT * 0.6);
  }
  g.globalAlpha = 1;
}
function fishExtras(g, kind, Sh, t, col) {
  const n = Sh.L / 2, hB = Sh.hB, wave = Math.sin(t * 2.3) * 2;
  g.lineWidth = 0.9; g.strokeStyle = col.back;
  if (kind === 'cory' || kind === 'ancistrus') {
    for (const dx of [0, -3]) { g.beginPath(); g.moveTo(n - 1 + dx, 2); g.quadraticCurveTo(n + 3 + dx, 4, n + 2 + dx, hB + 3); g.stroke(); }
  }
  if (kind === 'ancistrus') {
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(n - 1 - i * 2, -1 - i); g.quadraticCurveTo(n + 4 - i * 2, -5 - i, n + 2 - i * 2 + wave * 0.4, -8 - i * 1.2); g.stroke(); }
    g.fillStyle = col.belly; g.beginPath(); g.ellipse(n - 3, hB * 0.85, 4, 2, 0.2, 0, TAU); g.fill();
  }
  if (kind === 'gourami') {
    g.strokeStyle = col.fin;
    g.beginPath(); g.moveTo(7, hB * 0.6); g.quadraticCurveTo(2, hB + 14 + wave, -20, hB + 11 - wave); g.stroke();
  }
}

function fishPattern(g, P, col, Sh, hB) {
  const L = Sh.L, hT = Sh.hT;
  g.lineCap = 'round';
  switch (P.kind) {
    case 'neon':
      g.fillStyle = col.a2; g.fillRect(-L / 2 - 2, 0.7, L * 0.5 - 2, hB + 3);
      g.strokeStyle = col.a1; g.globalAlpha = 0.35; g.lineWidth = 4.2;
      g.beginPath(); g.moveTo(L * 0.37, -1.2); g.lineTo(-L * 0.42, -0.5); g.stroke();
      g.globalAlpha = 1; g.lineWidth = 2;
      g.beginPath(); g.moveTo(L * 0.37, -1.2); g.lineTo(-L * 0.42, -0.5); g.stroke();
      break;
    case 'stripe':
      g.strokeStyle = col.a1; g.lineWidth = Math.max(1.6, hT * 0.34);
      g.beginPath(); g.moveTo(L * 0.4, -0.4); g.lineTo(-L * 0.46, 0.1); g.stroke();
      break;
    case 'patch':
      g.fillStyle = col.a1; g.globalAlpha = 0.92;
      g.beginPath(); g.moveTo(-L / 2 - 2, -2.6); g.lineTo(L * 0.1, -hT - 1); g.lineTo(-L * 0.08, 1.5); g.lineTo(-L / 2 - 2, 2.6); g.closePath(); g.fill();
      break;
    case 'bands':
      g.fillStyle = col.a1; g.globalAlpha = 0.85;
      for (const f of [0.2, -0.02, -0.24]) g.fillRect(L * f - 1.6, -hT - 2, 3.2, hT + hB + 4);
      break;
    case 'spots':
      g.fillStyle = col.a1; g.globalAlpha = 0.85;
      for (const sp of P.spots) { g.beginPath(); g.arc(sp.ox * L * 0.42, sp.oy * hT * 0.8, 0.8 + sp.r * 0.45, 0, TAU); g.fill(); }
      break;
    case 'speckle':
      g.globalAlpha = 0.6;
      for (const sp of P.speck) { g.fillStyle = sp.light ? '#ffffff' : col.back; g.beginPath(); g.arc(sp.ox * L * 0.45, sp.oy * hT * 0.85, sp.r * 0.8, 0, TAU); g.fill(); }
      break;
    case 'vbands':
    case 'tiger': {
      const tiger = P.kind === 'tiger';
      g.fillStyle = col.a1; g.globalAlpha = 0.88;
      for (const [f, w] of tiger ? [[0.3, 3], [0.05, 4.2], [-0.2, 3.6], [-0.42, 2.6]] : [[0.27, 2.6], [0.02, 4.4], [-0.3, 3.4]]) g.fillRect(L * f - w / 2, -hT - 2, w, hT + hB + 4);
      break;
    }
    case 'wavy':
      g.strokeStyle = col.a1; g.lineWidth = 1.3; g.globalAlpha = 0.85;
      for (let y = -hT; y < hB; y += 5) {
        g.beginPath(); g.moveTo(L / 2, y);
        for (let x = L / 2; x > -L / 2; x -= 7) g.quadraticCurveTo(x - 3.5, y + ((x + y) % 2 > 0 ? 3 : -3), x - 7, y);
        g.stroke();
      }
      break;
    case 'pearls':
      g.fillStyle = col.a1; g.globalAlpha = 0.8;
      for (const sp of P.speck) { g.beginPath(); g.arc(sp.ox * L * 0.5, sp.oy * hT * 1.1, 1.1, 0, TAU); g.fill(); }
      g.strokeStyle = '#201814'; g.lineWidth = 1.4; g.globalAlpha = 0.75;
      g.beginPath(); g.moveTo(L * 0.5, 0); g.lineTo(-L * 0.45, 0.5); g.stroke();
      break;
    case 'snowdots':
      g.fillStyle = col.a1; g.globalAlpha = 0.85;
      for (const sp of P.speck) { g.beginPath(); g.arc(sp.ox * L * 0.55, sp.oy * hT, 0.85, 0, TAU); g.fill(); }
      break;
    case 'koi':
    case 'mottle': {
      const koi = P.kind === 'koi';
      g.fillStyle = col.a1; g.globalAlpha = koi ? 0.92 : 0.6;
      for (const sp of P.spots.slice(0, koi ? 5 : 14)) { g.beginPath(); g.ellipse(sp.ox * L * 0.6, sp.oy * hT, koi ? sp.r * 2.6 : sp.r + 0.6, koi ? sp.r * 1.8 : sp.r, sp.k, 0, TAU); g.fill(); }
      break;
    }
    case 'marble':
      g.strokeStyle = col.a1; g.lineWidth = 2.6; g.globalAlpha = 0.65;
      for (const sp of P.spots.slice(0, 8)) {
        const x = sp.ox * L * 0.6, y = sp.oy * hT;
        g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + sp.r * 4, y - 5, x - 5, y + sp.r * 3, x + 6, y + 4); g.stroke();
      }
      break;
    case 'ram':
      g.fillStyle = col.a1; g.fillRect(L * 0.31 - 1.4, -hT - 2, 2.8, hT + hB);
      g.beginPath(); g.arc(-L * 0.04, -1, 3.6, 0, TAU); g.fill();
      g.fillStyle = '#4ce0ff';
      for (const sp of P.speck.slice(0, 22)) { g.beginPath(); g.arc(-Math.abs(sp.ox) * L * 0.5, sp.oy * hT * 0.9, 0.8, 0, TAU); g.fill(); }
      break;
    case 'tailtip':
      g.fillStyle = col.a1; g.globalAlpha = 0.9; g.fillRect(-L / 2 - 2, -hT - 2, L * 0.28, hT + hB + 4);
      break;
    case 'dorsal':
      g.fillStyle = col.a1; g.globalAlpha = 0.8; g.fillRect(-L / 2 - 2, -hT - 2, L + 4, hT * 0.7);
      break;
    case 'gradient': {
      const gr = g.createLinearGradient(L * 0.3, 0, -L / 2, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, col.a1);
      g.fillStyle = gr; g.globalAlpha = 0.85; g.fillRect(-L / 2 - 2, -hT - 2, L + 4, hT + hB + 4);
      break;
    }
  }
  g.globalAlpha = 1;
}

function drawFish(g, s, now) {
  const P = CONFIG.fish.species[s.sp], Sh = FISH_SHAPES[P.kind], col = s.col, t = now * 0.001, sc = s.size * dScale(s);
  const fl = Math.abs(s.flip) < 0.05 ? (s.flip < 0 ? -0.05 : 0.05) : s.flip;
  const wag = Math.sin(s.phase) * (1.5 + Math.min(4.5, Math.hypot(s.vx, s.vy) / 16)) * Sh.wag;
  const swell = s.gravid > 0 ? 0.38 * Math.min(1, gravidProgress(s) * 4) : 0;
  const L = Sh.L, hT = Sh.hT, hB = Sh.hB * (1 + swell);
  g.save();
  g.translate(s.x, s.y);
  g.rotate(s.tilt + (s.state === 'graze' ? (0.45 + Math.sin(t * 9 + s.t) * 0.07) * Math.sign(fl) : 0));
  g.scale(fl * sc, sc);
  g.lineJoin = 'round';
  fishBackFins(g, P.kind, Sh, wag, col);
  const patternedTail = s.genes.kind === 'koi' || s.genes.kind === 'tailtip';
  g.fillStyle = patternedTail && (P.kind === 'guppy' || P.kind === 'betta' || P.kind === 'platy') ? col.a1 : col.fin; g.globalAlpha = 0.75;
  fishTail(g, -L / 2, wag, Sh.tail[0], Sh.tail[1], Sh.tail[2]);
  g.globalAlpha = 1;
  fishFins(g, hT, hB, wag, col.fin);
  fishBody(g, L, hT, hB);
  const gr = g.createLinearGradient(0, -hT, 0, hB);
  gr.addColorStop(0, col.back); gr.addColorStop(0.5, col.body); gr.addColorStop(1, col.belly);
  g.fillStyle = gr; g.fill();
  g.save();
  fishBody(g, L, hT, hB); g.clip();
  fishPattern(g, s.pat, col, Sh, hB);
  g.restore();
  g.strokeStyle = 'rgba(0,0,0,0.24)'; g.lineWidth = 0.6; fishBody(g, L, hT, hB); g.stroke();
  if (P.kind === 'oto') { g.fillStyle = col.belly; g.beginPath(); g.ellipse(L / 2 - 1, hB * 0.55, 2.3, 1.5, 0.3, 0, TAU); g.fill(); }
  if (s.gravid > 0) { g.fillStyle = '#ffd84a'; g.globalAlpha = 0.9; g.beginPath(); g.arc(-L * 0.08, hB * 0.55, 1.8, 0, TAU); g.fill(); g.globalAlpha = 1; }
  fishExtras(g, P.kind, Sh, t + s.t, col);
  fishEye(g, Sh.eye[0], Sh.eye[1], Sh.eye[2], Sh.ring);
  g.restore();
  g.globalAlpha = 1;
}

function randomAxolotlGenes() {
  const C = CONFIG.axolotl;
  return {
    m1: weightedIndex(C.bodies), m2: weightedIndex(C.bodies), gill: Math.floor(Math.random() * C.gills.length),
    kind: pickWeighted(C.patterns).kind, seed: Math.random() * 1e9 | 0, hue: rand(-8, 8), dl: rand(-0.04, 0.04),
  };
}

function axolotlColors(g) {
  const C = CONFIG.axolotl, A = C.bodies[g.m1] || C.bodies[0], B = C.bodies[g.m2] || C.bodies[0];
  const sh = c => shiftColor(c, g.hue, g.dl);
  const c2 = g.m1 === g.m2 ? shiftColor(A.body, 20, -0.14) : sh(B.body);
  return { back: sh(A.back), body: sh(A.body), belly: sh(A.belly), fin: sh(A.fin), c2, gill: shiftColor(C.gills[g.gill] || C.gills[0], g.hue * 0.5, 0) };
}

function addAxolotl(x, yDrop, genes, opts = {}) {
  const C = CONFIG.axolotl, B = C.breed, depth = opts.depth ?? randomDepth(), g = genes || randomAxolotlGenes();
  x = clamp(x ?? rand(150, W - 150), 70, W - 70);
  const s = {
    type: 'axolotl', depth, dTarget: depth, depthRate: C.depthRate,
    x, y: 0, ref: opts.ref || null, lane: 8, dir: Math.random() < 0.5 ? -1 : 1,
    genes: g, col: axolotlColors(g), pat: buildPattern(g),
    sex: opts.sex ?? (Math.random() < 0.5 ? 'f' : 'm'), age: opts.age ?? rand(B.adultAfter + B.growTime, 600),
    gravid: 0, sire: null, fed: 40,
    baseSize: C.size * rand(0.9, 1.1), size: 1, speed: rand(...C.speed), swimSpeed: rand(...C.swimSpeed),
    state: 'rest', timer: rand(0.5, 4), tx: x, ty: 0, vx: 0, vy: 0, t: rand(0, 50), phase: rand(0, 6),
    tilt: 0, ground: 1, walk: 0, undul: 0, target: null, climbCd: 0, gulp: false,
  };
  s.size = s.baseSize * growth(s);
  if (yDrop !== undefined && yDrop !== null) { s.y = yDrop; s.state = 'sink'; }
  else if (opts.y !== undefined) s.y = opts.y;
  else s.y = groundAt(x, depth) + s.lane;
  state.axolotls.push(s);
  return s;
}

function startAxoSwim(s, layerIdx, gulp) {
  s.state = 'swim'; s.ref = null; s.dTarget = layerIdx; s.timer = 10; s.gulp = !!gulp;
  s.swimSpeed = rand(...CONFIG.axolotl.swimSpeed);
  s.tx = clamp(s.x + rand(-300, 300), 70, W - 70);
  s.ty = gulp ? 70 : clamp(groundAt(s.tx, layerIdx) - rand(60, 300), 80, H);
}

function axoWalkFar(s) {
  s.state = 'walk'; s.timer = 14;
  s.tx = clamp(s.x + (Math.random() < 0.5 ? -1 : 1) * rand(140, 280), 70, W - 70);
}

function chooseNextAxo(s) {
  const roll = Math.random();
  if (roll < 0.07) {
    const target = pickAdjacentDepth(s.depth);
    s.dTarget = target;
    if (s.ref || Math.random() < 0.4) startAxoSwim(s, target, false); else axoWalkFar(s);
    return;
  }
  if (Math.abs(s.depth - s.dTarget) > 0.01 && !s.ref && roll < 0.8) { axoWalkFar(s); return; }
  if (roll < 0.45) { s.state = 'rest'; s.timer = rand(5, 14); }
  else if (roll < 0.78) { s.state = 'walk'; s.tx = clamp(s.x + rand(-260, 260), 70, W - 70); s.timer = rand(6, 16); }
  else if (roll < 0.9) startAxoSwim(s, Math.round(s.depth), Math.random() < 0.4);
  else { s.state = 'rest'; s.timer = rand(2, 5); }
}

function updateAxolotl(s, dt) {
  const C = CONFIG.axolotl;
  s.t += dt; s.age += dt;
  s.phase += dt * (2 + s.undul * 5);
  if (s.fed > 0) s.fed -= dt;
  if (s.climbCd > 0) s.climbCd -= dt;
  if (Math.random() < dt * 0.03) s.fed = Math.max(s.fed, 40);
  s.size = s.baseSize * (s.sex === 'f' ? 1.05 : 0.96) * growth(s);
  breedStep(s, dt);
  if (s.state === 'held') return;
  if (s.ref && !s.ref.alive) { s.ref = null; if (s.state !== 'swim' && s.state !== 'gulp') fall(s); }

  let walking = 0, swimming = 0, tilt = 0;
  const mouth = s.x + s.dir * 52 * s.size * dScale(s);

  if ((s.state === 'rest' || s.state === 'walk') && state.foods.length && Math.random() < dt * 0.8) {
    const f = nearestFood(s);
    if (f) { f.claimed = s; s.target = f; s.state = 'seek'; }
  }

  switch (s.state) {
    case 'rest':
      s.timer -= dt;
      if (s.timer <= 0) chooseNextAxo(s);
      break;
    case 'walk': {
      const dx = s.tx - s.x;
      s.timer -= dt;
      if (Math.abs(dx) < 4 || s.timer <= 0) { chooseNextAxo(s); break; }
      s.dir = Math.sign(dx);
      const r = walkStep(s, s.dir * s.speed * dt * (0.7 + 0.3 * Math.sin(s.t * 3)));
      walking = 1;
      if (r === 'fall') fall(s); else if (r === 'blocked') chooseNextAxo(s);
      break;
    }
    case 'seek': {
      const f = s.target;
      if (!f || !state.foods.includes(f)) { s.target = null; s.state = 'rest'; s.timer = 0.5; break; }
      const sameDepth = Math.abs(s.depth - f.depth) < 0.05;
      if (!sameDepth && !s.ref && Math.abs(s.depth - f.depth) <= 1.01) s.dTarget = f.depth;
      else if (!sameDepth || (f.landed && f.ref !== s.ref)) {
        s.tx = f.x - s.dir * 40; s.ty = f.y - 14; s.dTarget = f.depth; s.swimSpeed = rand(...C.swimSpeed);
        s.timer = 8; s.ref = null; s.gulp = false; s.state = 'swim';
        break;
      }
      const dx = f.x - mouth;
      if (Math.abs(dx) > 8) {
        s.dir = Math.sign(dx);
        const r = walkStep(s, s.dir * s.speed * 1.6 * dt);
        walking = 1;
        if (r !== 'ok') { f.claimed = null; s.target = null; if (r === 'fall') fall(s); else { s.state = 'rest'; s.timer = 0.5; } }
      } else if (!sameDepth) walking = 1;
      else if (f.landed) { s.state = 'eat'; s.timer = rand(1, 2); }
      break;
    }
    case 'eat':
      s.timer -= dt;
      if (s.timer <= 0) {
        const i = state.foods.indexOf(s.target);
        if (i >= 0) state.foods.splice(i, 1);
        s.target = null; s.fed = 120;
        chooseNextAxo(s);
      }
      break;
    case 'swim': {
      const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy) || 1;
      s.timer -= dt;
      if ((d < 14 && Math.abs(s.depth - s.dTarget) < 0.02) || s.timer <= 0) {
        if (s.gulp) { s.state = 'gulp'; s.timer = 1.2; s.vx = 0; s.vy = 0; s.bubbled = false; }
        else { s.state = 'sink'; s.vy = 0; s.vx = s.dir * 10; }
        break;
      }
      swimming = 1;
      s.vx = dx / d * s.swimSpeed; s.vy = dy / d * s.swimSpeed;
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (Math.abs(dx) > 6) s.dir = Math.sign(dx);
      tilt = Math.atan2(s.dir * s.vy, Math.abs(s.vx) + 8) * 0.8;
      break;
    }
    case 'gulp':
      s.timer -= dt; swimming = 0.3; tilt = -0.5;
      if (s.timer < 0.7 && !s.bubbled) {
        s.bubbled = true;
        for (let i = 0; i < 3; i++) state.bubbles.push({ x: s.x + s.dir * 50 + rand(-4, 4), y: s.y - 10, r: rand(1.8, 3.6), ph: rand(0, 6), vy: rand(50, 90) });
      }
      if (s.timer <= 0) { s.state = 'sink'; s.vy = 0; s.vx = 0; }
      break;
    case 'sink': {
      s.vy = Math.min(s.vy + 70 * dt, 70);
      s.y += s.vy * dt;
      s.x = clamp(s.x + s.vx * dt, 70, W - 70); s.vx *= 0.98;
      swimming = 0.4; tilt = 0.12;
      let best = null;
      for (const c of surfaceList(s.x, s.lane, s.depth)) if (c.y >= s.y - 1 && (!best || c.y < best.y)) best = c;
      if (!best) best = { y: groundAt(s.x, s.depth) + s.lane, ref: null };
      if (s.y >= best.y) {
        s.y = best.y; s.ref = best.ref;
        if (s.target) s.state = 'seek'; else { s.state = 'rest'; s.timer = rand(1, 3); }
      }
      break;
    }
  }

  s.x = clamp(s.x, 70, W - 70);
  const swimmingNow = s.state === 'swim' || s.state === 'sink' || s.state === 'gulp';
  const dr = swimmingNow ? CONFIG.depth.swimRate * 0.7 : (walking && !s.ref ? s.depthRate : 0);
  if (dr && s.depth !== s.dTarget) s.depth += clamp(s.dTarget - s.depth, -dr * dt, dr * dt);
  if (!swimmingNow) {
    const ty = surfY(s, s.x);
    if (ty === null) fall(s);
    else {
      easeY(s, ty, 10, dt);
      const a = surfY(s, s.x - 14), b = surfY(s, s.x + 14);
      tilt = a !== null && b !== null ? Math.atan2(b - a, 28) * 0.8 : 0;
    }
  }
  const grounded = !(s.state === 'swim' || s.state === 'sink' || s.state === 'gulp');
  const k = Math.min(1, dt * 8);
  s.tilt += (tilt - s.tilt) * k;
  s.ground += ((grounded ? 1 : 0) - s.ground) * k;
  s.undul += ((swimming || walking * 0.35) - s.undul) * Math.min(1, dt * 4);
  s.walk += walking * dt * 4.5;
}

function drawAxolotl(g, s, now) {
  const col = s.col, P = s.pat, k = s.size * dScale(s), t = now * 0.001;

  let shY = s.y + 2;
  if (s.state === 'swim' || s.state === 'sink' || s.state === 'gulp') {
    let best = null;
    for (const c of surfaceList(s.x, s.lane, s.depth)) if (c.y >= s.y - 1 && (!best || c.y < best.y)) best = c;
    shY = (best ? best.y : groundAt(s.x, s.depth) + s.lane) + 2;
  }
  const h = Math.max(0, shY - 2 - s.y), sa = 0.22 * clamp(1 - h / 260, 0, 1);
  if (sa > 0.01) {
    g.fillStyle = `rgba(0,0,0,${sa})`;
    g.beginPath(); g.ellipse(s.x, shY, 50 * k * (1 - Math.min(h, 400) / 700), 5 * k, 0, 0, TAU); g.fill();
  }

  g.save();
  g.translate(s.x, s.y);
  g.rotate(s.tilt);
  g.scale(s.dir * k, k);
  g.lineCap = 'round';
  g.lineJoin = 'round';

  const N = 10, amp = 0.7 + s.undul * 4.2, X = [], Y = [];
  const swell = s.gravid > 0 ? 0.32 * Math.min(1, gravidProgress(s) * 4) : 0;
  const HW = [6.5, 10.5, 12, 11.5, 10.5, 9, 7.5, 6, 4.5, 3].map((w, i) => i >= 3 && i <= 5 ? w * (1 + swell) : w);
  for (let i = 0; i < N; i++) {
    X.push(54 - i * 12.4);
    Y.push(-13 + Math.sin(s.phase - i * 0.75) * amp * (0.1 + i * 0.1));
  }
  const outline = [[X[0] + 6, Y[0] + 1]];
  for (let i = 0; i < N; i++) outline.push([X[i], Y[i] - HW[i]]);
  outline.push([X[N - 1] - 9, Y[N - 1]]);
  for (let i = N - 1; i >= 0; i--) outline.push([X[i], Y[i] + HW[i] * 0.85]);

  const leg = (i, ph0, far) => {
    const hx = X[i] - 1 + (far ? 3 : 0), hy = Y[i] + HW[i] * 0.7;
    const a = s.walk + ph0 + (far ? Math.PI : 0), sw = Math.sin(a), lift = Math.max(0, Math.cos(a)) * 3;
    const gx = s.ground, fx = (hx + 4 + sw * 6) * gx + (hx - 9) * (1 - gx), fy = -lift * gx + (hy + 6) * (1 - gx);
    g.strokeStyle = far ? col.back : col.body;
    g.lineWidth = 4.2;
    g.beginPath(); g.moveTo(hx, hy); g.lineTo((hx + fx) / 2 + 2, (hy + fy) / 2 + 1); g.lineTo(fx, fy); g.stroke();
    g.lineWidth = 1.5;
    for (const d of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + Math.cos(d) * 5, fy + Math.sin(d) * 3 + 1); g.stroke(); }
  };

  const gills = far => {
    const bases = [[X[1] - 1, Y[1] - HW[1] * 0.5], [X[1] - 4, Y[1] - HW[1] * 0.1], [X[1] - 6, Y[1] + HW[1] * 0.25]];
    const angs = [Math.PI + 0.95, Math.PI + 0.5, Math.PI + 0.08], lens = [17, 18, 15];
    g.strokeStyle = col.gill;
    g.globalAlpha = far ? 0.6 : 1;
    bases.forEach(([bx, by], i) => {
      const x0 = bx + (far ? 3 : 0), y0 = by + (far ? -2 : 0);
      const a = angs[i] + Math.sin(t * 2.6 + i * 1.3 + (far ? 1 : 0)) * 0.14 - s.undul * 0.2, len = lens[i] * (far ? 0.9 : 1);
      const ex = x0 + Math.cos(a) * len, ey = y0 + Math.sin(a) * len;
      g.lineWidth = 2.4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(ex, ey); g.stroke();
      g.lineWidth = 1.1;
      for (let j = 1; j <= 6; j++) {
        const u = j / 6.5, px = x0 + (ex - x0) * u, py = y0 + (ey - y0) * u, fl = 6.2 * (1 - u * 0.45);
        for (const sd of [-1, 1]) {
          const fa = a + sd * 0.95 + Math.sin(t * 3 + j + i) * 0.1;
          g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(fa) * fl, py + Math.sin(fa) * fl); g.stroke();
        }
      }
    });
    g.globalAlpha = 1;
  };

  leg(2, 0, true); leg(5, Math.PI / 2, true);
  gills(true);

  const FH = [0, 0, 0, 2.5, 5, 7, 7.5, 7, 6, 4], VH = [0, 0, 0, 0, 0, 0, 2, 3.5, 4, 3.5];
  const fin = [];
  for (let i = 3; i < N; i++) fin.push([X[i], Y[i] - HW[i] - FH[i]]);
  fin.push([X[N - 1] - 13, Y[N - 1] + 1]);
  for (let i = N - 1; i >= 6; i--) fin.push([X[i], Y[i] + HW[i] * 0.85 + VH[i]]);
  g.globalAlpha = 0.8; g.fillStyle = col.fin;
  g.beginPath(); pathPoly(g, fin); g.fill();
  g.globalAlpha = 0.28; g.strokeStyle = col.back; g.lineWidth = 0.8;
  for (let i = 4; i < N; i++) { g.beginPath(); g.moveTo(X[i], Y[i] - HW[i]); g.lineTo(X[i], Y[i] - HW[i] - FH[i] * 0.9); g.stroke(); }
  g.globalAlpha = 1;

  const gr = g.createLinearGradient(0, -28, 0, 4);
  gr.addColorStop(0, col.back); gr.addColorStop(0.45, col.body); gr.addColorStop(1, col.belly);
  g.fillStyle = gr;
  smoothPath(g, outline);
  g.fill();

  g.save();
  smoothPath(g, outline);
  g.clip();
  const mapX = u => 52 - (u * 0.5 + 0.5) * 112;
  switch (P.kind) {
    case 'speckle':
      for (const sp of P.speck) { g.globalAlpha = 0.55; g.fillStyle = sp.light ? col.belly : col.c2; g.beginPath(); g.arc(mapX(sp.ox), -13 + sp.oy * 11, sp.r * 1.2, 0, TAU); g.fill(); }
      break;
    case 'spots':
      g.globalAlpha = 0.8; g.fillStyle = col.c2;
      for (const sp of P.spots) { g.beginPath(); g.arc(mapX(sp.ox), -13 + sp.oy * 10, 1.6 + sp.r * 1.5, 0, TAU); g.fill(); }
      break;
    case 'marbled':
      g.globalAlpha = 0.5; g.fillStyle = col.c2;
      for (const sp of P.spots.slice(0, 7)) { g.beginPath(); g.ellipse(mapX(sp.ox), -13 + sp.oy * 9, 5 + sp.r * 3, 3 + sp.r * 1.6, sp.ox, 0, TAU); g.fill(); }
      break;
    case 'mosaic': {
      const sx = 40 - P.parts[0] * 70;
      g.globalAlpha = 0.9; g.fillStyle = col.c2;
      g.beginPath(); g.moveTo(sx, -32); g.lineTo(sx + (P.parts[1] - 0.5) * 18, -20); g.lineTo(sx + (P.parts[2] - 0.5) * 18, -12);
      g.lineTo(sx + (P.parts[3] - 0.5) * 18, -4); g.lineTo(sx + (P.parts[4] - 0.5) * 18, 8); g.lineTo(-80, 8); g.lineTo(-80, -32); g.closePath(); g.fill();
      break;
    }
    case 'gradient': {
      const gg = g.createLinearGradient(0, -28, 0, -6);
      gg.addColorStop(0, col.c2); gg.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalAlpha = 0.85; g.fillStyle = gg; g.fillRect(-80, -32, 150, 30);
      break;
    }
    case 'stripe':
      g.globalAlpha = 0.9; g.strokeStyle = col.c2; g.lineWidth = 3.4;
      g.beginPath(); for (let i = 1; i < N; i++) { const px = X[i], py = Y[i] - HW[i] * 0.55; i > 1 ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
      break;
    case 'tailtip':
      g.globalAlpha = 0.9; g.fillStyle = col.c2; g.fillRect(-80, -32, 48, 50);
      break;
  }
  g.globalAlpha = 1;
  g.restore();
  g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 0.8;
  smoothPath(g, outline); g.stroke();

  leg(2, Math.PI, false); leg(5, Math.PI * 1.5, false);

  g.fillStyle = '#0d0f12';
  g.beginPath(); g.arc(X[0] - 7, Y[0] - HW[0] * 0.5, 1.8, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.7)';
  g.beginPath(); g.arc(X[0] - 7.5, Y[0] - HW[0] * 0.5 - 0.6, 0.55, 0, TAU); g.fill();
  g.fillStyle = 'rgba(40,20,20,0.5)';
  g.beginPath(); g.arc(X[0] + 3, Y[0] - 2.5, 0.8, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(70,30,30,0.6)'; g.lineWidth = 1.1;
  g.beginPath(); g.moveTo(X[0] + 4.5, Y[0] + 1.6); g.quadraticCurveTo(X[0] - 1, Y[0] + 6.6, X[0] - 9, Y[0] + 3); g.stroke();

  gills(false);
  g.restore();
  g.globalAlpha = 1;
}

const critterIndex = id => CONFIG.critter.species.findIndex(p => p.id === id);
const critterSpec = s => CONFIG.critter.species[s.sp];

function randomCritterGenes(sp) {
  const P = CONFIG.critter.species[sp];
  return { m1: weightedIndex(P.morphs), kind: P.kind || 'solid', seed: Math.random() * 1e9 | 0, hue: rand(-5, 5), dl: rand(-0.03, 0.03) };
}
function critterColors(g, P) {
  const M = P.morphs[g.m1] || P.morphs[0], sh = c => shiftColor(c, g.hue, g.dl);
  return { body: sh(M.body), light: sh(M.light), dark: sh(M.dark), c2: M.c2, eye: M.eye, alpha: M.alpha ?? 1, mark: M.mark, mk: M.mk };
}

function addCritter(x, yDrop, sp, depth, genes, opts = {}) {
  const P = CONFIG.critter.species[sp], B = CONFIG.critter.breed, d = clamp(Math.round(depth ?? randomDepth()), 0, TOP);
  x = clamp(x ?? rand(120, W - 120), 40, W - 40);
  const g = genes || randomCritterGenes(sp);
  const s = {
    type: 'critter', sp, depth: d, dTarget: d, depthRate: 0.12, x, y: 0, ref: opts.ref || null, cave: null, hide: null, lane: rand(-4, 14),
    dir: Math.random() < 0.5 ? -1 : 1, genes: g, col: critterColors(g, P), pat: buildPattern(g),
    sex: opts.sex ?? (P.shape === 'apple' ? 'h' : Math.random() < 0.5 ? 'f' : 'm'),
    age: opts.age ?? rand(B.adultAfter + B.growTime, 600), gravid: 0, sire: null, fed: 40,
    baseSize: P.size * rand(0.92, 1.08), size: 1, speed: rand(...P.speed), state: 'idle', timer: rand(0.3, 3),
    tx: x, vy: 0, t: rand(0, 50), seed: rand(0, 100), tilt: 0, curl: 0, dip: 0, ground: 1, walk: 0, climbCd: 0,
  };
  s.size = s.baseSize * growth(s);
  if (yDrop !== undefined && yDrop !== null) { s.y = yDrop; s.state = 'drop'; }
  else if (opts.y !== undefined) s.y = opts.y;
  else s.y = groundAt(x, d) + s.lane;
  state.critters.push(s);
  return s;
}

function updateCritter(s, dt) {
  const P = critterSpec(s);
  s.t += dt; s.age += dt;
  if (s.fed > 0) s.fed -= dt;
  if (Math.random() < dt * 0.04) s.fed = Math.max(s.fed, 40);
  if (s.climbCd > 0) s.climbCd -= dt;
  s.size = s.baseSize * growth(s);
  breedStep(s, dt);
  if (s.state === 'held') return;
  if (s.ref && !s.ref.alive) { s.ref = null; s.state = 'drop'; }
  if (s.state === 'drop') {
    s.vy = Math.min(90, s.vy + 140 * dt);
    const ny = s.y + s.vy * dt;
    let best = null;
    for (const c of surfaceList(s.x, s.lane, s.depth)) if (c.y >= s.y - 1 && (!best || c.y < best.y)) best = c;
    if (!best) best = { y: groundAt(s.x, s.depth) + s.lane, ref: null };
    if (ny >= best.y) { s.y = best.y; s.ref = best.ref; s.vy = 0; s.state = 'idle'; s.timer = rand(0.5, 2); }
    else s.y = ny;
    return;
  }
  s.dip = 0;
  s.timer -= dt;
  if (s.state === 'idle') {
    s.dip = P.shape === 'apple' ? 0 : 0.5 + 0.5 * Math.sin(s.t * 3);
    if (s.timer <= 0) {
      s.state = 'walk'; s.timer = rand(6, 16);
      if (!s.ref && Math.random() < 0.25) s.dTarget = pickAdjacentDepth(s.depth);
      s.tx = clamp(s.x + (Math.random() < 0.5 ? -1 : 1) * rand(50, 260), 40, W - 40);
    }
  } else {
    const dx = s.tx - s.x;
    if (Math.abs(dx) < 3 || s.timer <= 0) { s.state = 'idle'; s.timer = P.shape === 'fan' ? rand(8, 18) : rand(1.5, 6); }
    else {
      s.dir = Math.sign(dx);
      const r = walkStep(s, s.dir * s.speed * dt);
      if (r === 'fall' && P.shape !== 'apple') { s.ref = null; s.state = 'drop'; s.vy = 0; return; }
      if (r !== 'ok') { s.state = 'idle'; s.timer = rand(1, 3); }
      else {
        s.walk += dt * s.speed * 0.45;
        if (!s.ref && s.depth !== s.dTarget) s.depth += clamp(s.dTarget - s.depth, -s.depthRate * dt, s.depthRate * dt);
      }
    }
  }
  if (s.ref) {
    for (const p of s.ref.patches) {
      if (patchGrazable(p) && Math.abs(s.ref.x + p.u - s.x) < 14) { grazePatch(s.ref, p, s, 0.04, dt); s.fed = 120; }
    }
  }
  for (let i = state.foods.length - 1; i >= 0; i--) {
    const f = state.foods[i];
    if (f.landed && f.ref === s.ref && Math.abs(f.x - s.x) < 16 && Math.abs(f.depth - s.depth) < 0.3) { state.foods.splice(i, 1); s.fed = 120; }
  }
  const ty = surfY(s, s.x);
  if (ty === null) { s.ref = null; s.state = 'drop'; }
  else {
    easeY(s, ty, 10, dt);
    const a = surfY(s, s.x - 8), b = surfY(s, s.x + 8);
    s.tilt += ((a !== null && b !== null ? Math.atan2(b - a, 16) * 0.8 : 0) - s.tilt) * Math.min(1, dt * 8);
  }
}

function drawCrab(g, s, now) {
  const col = s.col, t = now * 0.001;
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = 'rgba(0,0,0,0.2)'; g.beginPath(); g.ellipse(0, 1, 27, 3.5, 0, 0, TAU); g.fill();
  for (const side of [-1, 1]) {
    for (let i = 3; i >= 0; i--) {
      const lift = Math.max(0, Math.sin(s.walk + i * 1.7 + (side > 0 ? 2 : 0))) * 4 * (s.state === 'walk' ? 1 : 0);
      g.strokeStyle = i % 2 ? col.dark : col.body; g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(side * 11, -10 + i);
      g.lineTo(side * (21 + i * 4), -16 + i * 3 - lift);
      g.lineTo(side * (24 + i * 4.5), -1 - lift - (3 - i) * 1.2);
      g.stroke();
    }
  }
  g.fillStyle = col.body;
  g.beginPath();
  g.moveTo(-14, -18); g.quadraticCurveTo(0, -25, 14, -18); g.quadraticCurveTo(18, -11, 12, -6);
  g.quadraticCurveTo(0, -2, -12, -6); g.quadraticCurveTo(-18, -11, -14, -18); g.fill();
  g.strokeStyle = col.dark; g.lineWidth = 1; g.stroke();
  g.fillStyle = col.light; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(0, -19, 9, 2.8, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  for (const side of [-1, 1]) {
    const nip = s.dip * (side > 0 ? 1 : 0.4) * 5;
    g.strokeStyle = col.body; g.lineWidth = 4;
    g.beginPath(); g.moveTo(side * 10, -9); g.lineTo(side * 18, -5); g.lineTo(side * 11, -5 - nip); g.stroke();
    g.fillStyle = col.c2;
    g.beginPath(); g.ellipse(side * 9, -5 - nip, 6, 4.2, side * 0.35, 0, TAU); g.fill();
    g.strokeStyle = col.dark; g.lineWidth = 0.9; g.stroke();
    g.beginPath(); g.moveTo(side * 3.5, -5 - nip); g.lineTo(side * 9, -4.4 - nip); g.stroke();
    g.strokeStyle = col.body; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(side * 6, -19); g.lineTo(side * 7, -23 + Math.sin(t * 1.3 + s.seed + side) * 0.6); g.stroke();
    g.fillStyle = col.eye || '#ffd21e'; g.beginPath(); g.arc(side * 7, -24, 3.1, 0, TAU); g.fill();
    g.fillStyle = '#15100a'; g.beginPath(); g.arc(side * 7, -24, 1.2, 0, TAU); g.fill();
  }
}

function drawApple(g, s) {
  const col = s.col, stretch = s.state === 'walk' ? Math.sin(s.walk * 1.5) * 1.5 : 0;
  g.scale(s.dir, 1);
  g.lineCap = 'round';
  g.fillStyle = col.c2;
  g.beginPath(); g.ellipse(3 + stretch, -3.5, 22 + stretch, 4.5, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(19 + stretch, -7, 7, 6, 0, 0, TAU); g.fill();
  g.strokeStyle = col.c2; g.lineWidth = 1.3;
  for (const [ex, ey] of [[38, -22], [40, -10]]) { g.beginPath(); g.moveTo(22, -10); g.quadraticCurveTo(30, ey - 4, ex + stretch, ey); g.stroke(); }
  g.fillStyle = col.body;
  g.beginPath(); g.arc(-4, -19, 18, 0, TAU); g.fill();
  g.strokeStyle = col.dark; g.lineWidth = 1.2; g.stroke();
  g.beginPath();
  for (let a = 0; a <= TAU * 3; a += 0.15) { const r = 1 + a * 0.74; g.lineTo(-4 + Math.cos(a) * r, -19 + Math.sin(a) * r); }
  g.globalAlpha = 0.55; g.stroke(); g.globalAlpha = 0.45;
  g.fillStyle = col.light; g.beginPath(); g.ellipse(0, -28, 8, 4, 0.4, 0, TAU); g.fill();
  g.globalAlpha = 1;
  g.fillStyle = '#14100c'; g.beginPath(); g.arc(23 + stretch, -10, 1.4, 0, TAU); g.fill();
}

function drawCritter(g, s, now) {
  const P = critterSpec(s), sc = s.size * dScale(s), t = now * 0.001;
  if (P.shape === 'crab' || P.shape === 'apple') {
    g.save(); g.translate(s.x, s.y); g.rotate(s.tilt); g.scale(sc, sc);
    if (P.shape === 'crab') drawCrab(g, s, now); else drawApple(g, s);
    g.restore(); g.globalAlpha = 1;
    return;
  }
  drawShrimp(g, s, now);
  if (P.shape === 'shrimp') return;
  g.save(); g.translate(s.x, s.y); g.rotate(s.tilt); g.scale(s.dir * sc, sc); g.lineCap = 'round';
  if (P.shape === 'fan') {
    g.strokeStyle = s.col.light; g.lineWidth = 0.8;
    for (const [bx, by, k] of [[22, -7, 0], [26, -9, 1.6]]) {
      const open = s.state === 'idle' ? 0.6 + 0.4 * Math.sin(t * 3 + k) : 0.15;
      for (let i = -3; i <= 3; i++) { const a = 0.15 + i * 0.3 * open; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + 8, by + i, bx + Math.cos(a) * 17, by + Math.sin(a) * 17 * open); g.stroke(); }
    }
  } else {
    for (const [dy, a] of [[-3, 0.55], [0, 1]]) {
      const lift = s.dip * 3;
      g.globalAlpha = a; g.strokeStyle = s.col.dark; g.lineWidth = 3;
      g.beginPath(); g.moveTo(16, -8 + dy); g.lineTo(25, -3 + dy); g.lineTo(32, -8 + dy - lift); g.stroke();
      g.fillStyle = s.col.body;
      g.beginPath(); g.ellipse(37, -9 + dy - lift, 7.5, 3.8, -0.15, 0, TAU); g.fill(); g.stroke();
      g.lineWidth = 0.9; g.beginPath(); g.moveTo(38, -9 + dy - lift); g.lineTo(45, -9.6 + dy - lift); g.stroke();
    }
  }
  g.restore(); g.globalAlpha = 1;
}

let backdropCache = null;
// lo sfondo si disegna sempre a zoom 1 e poi si scala in modo uniforme: con lo zoom non si deforma
function rebuildBackdrop() {
  const vw = W, vh = H, rs = RS;
  W = CONFIG.tank.width; H = CONFIG.tank.height; RS = rs * vw / W;
  try { disegnaSfondo(); } finally { W = vw; H = vh; RS = rs; }
}

function disegnaSfondo() {
  backdropCache = null;
  const tank = localStorage.getItem('aquarium-type') || 'dolce';
  if (CONFIG.backdrop.presets[state.backdrop]?.tank !== tank) state.backdrop = { dolce: 'roccia', marino: 'scogliera', oceano: 'blu', foresta: 'mangrovie' }[tank];
  if (state.backdrop === 'nessuno') return;
  const k = RS * (state.backdrop === 'roccia' ? 0.55 : 0.75);
  const c = document.createElement('canvas');
  c.width = Math.round(W * k); c.height = Math.round(H * k);
  const g = c.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, 0);
  const Wt = waterLook(), r = rng(8123);
  const far = (color, f) => mix(color, Wt.mid, f);
  const fillAll = (top, bottom) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, W, H); };

  const pickOf = list => list[Math.floor(r() * list.length)];
  const leaf = (x, y, ang, len, wid, col) => {
    g.save(); g.translate(x, y); g.rotate(ang);
    g.fillStyle = col; g.beginPath(); g.moveTo(0, 0);
    g.quadraticCurveTo(len * 0.45, -wid, len, 0); g.quadraticCurveTo(len * 0.45, wid, 0, 0); g.fill();
    g.strokeStyle = mix(col, '#e8ffc8', 0.3); g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(len * 0.9, 0);
    for (let p = 0.2; p < 0.7; p += 0.16) for (const d of [-1, 1]) { g.moveTo(len * p, 0); g.lineTo(len * (p + 0.17), d * wid * 0.34); }
    g.stroke(); g.restore();
  };
  const clump = (x, y, rad, col, n) => {
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, d = Math.sqrt(r()) * rad;
      g.fillStyle = mix(col, r() < 0.5 ? '#c8e880' : '#10240f', r() * 0.45);
      g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.55, 1.5 + r() * 3, 0, TAU); g.fill();
    }
  };
  const stones = (f, n, size) => {
    for (let i = 0; i < n; i++) {
      const x = (i + r()) * W / n, y = H - 90 - r() * 80, rx = size * (0.6 + r()), pts = [];
      for (let j = 0; j < 10; j++) { const a = j / 10 * TAU, q = 0.75 + r() * 0.35; pts.push([x + Math.cos(a) * rx * q, y + Math.sin(a) * rx * 0.65 * q]); }
      const col = far(pickOf(['#6d6a62', '#57534b', '#7d7366']), f);
      g.beginPath(); pathPoly(g, pts); g.fillStyle = col; g.fill();
      g.save(); g.clip();
      for (let j = 0; j < 9; j++) {
        g.strokeStyle = r() < 0.5 ? 'rgba(255,245,225,0.22)' : 'rgba(0,0,0,0.35)'; g.lineWidth = 1 + r() * 3;
        const px = x - rx + r() * rx * 2, py = y - rx * 0.6 + r() * rx;
        g.beginPath(); g.moveTo(px, py); g.lineTo(px + 20 + r() * 40, py + (r() - 0.5) * 30); g.stroke();
      }
      g.restore();
      if (r() < 0.6) clump(x, y - rx * 0.5, rx * 0.5, far('#4f8a3a', f), 60);
    }
  };
  const plants = (f, n, hmax, palette) => {
    for (let i = 0; i < n; i++) {
      const x = (i + r()) * W / n, h = hmax * (0.4 + r() * 0.6), lean = (r() - 0.5) * 120;
      const col = far(pickOf(palette), f), type = Math.floor(r() * 4), base = H - 60;
      if (type === 0) for (let j = 0; j < 6; j++) {
        const bx = x + (r() - 0.5) * 50, tx = bx + lean + (r() - 0.5) * 90, ty = base - h * (0.7 + r() * 0.4);
        g.strokeStyle = col; g.lineWidth = 7 + r() * 6; g.lineCap = 'round';
        g.beginPath(); g.moveTo(bx, base); g.quadraticCurveTo(bx - lean * 0.6, (base + ty) / 2, tx, ty); g.stroke();
        g.strokeStyle = mix(col, '#e8ffc8', 0.3); g.lineWidth = 1.2; g.stroke();
      }
      else if (type === 3) for (let j = 0; j < 14; j++) leaf(x, base, -Math.PI / 2 + (r() - 0.5) * 2.2, h * (0.25 + r() * 0.3), 14 + r() * 10, col);
      else {
        const px = p => x + lean * p * p, py = p => base - h * p;
        g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x, base - h * 0.5, px(1), py(1)); g.stroke();
        for (let p = 0.08; p <= 1; p += type === 1 ? 0.08 : 0.05) for (const d of [-1, 1]) {
          const tone = p > 0.8 ? mix(col, '#d8c060', 0.3) : col;
          leaf(px(p), py(p), -Math.PI / 2 + d * (0.8 + r() * 0.5), type === 1 ? 26 + r() * 14 : 34 + r() * 18, type === 1 ? 13 : 4, tone);
        }
      }
    }
  };
  const GREENS = ['#2f7a3a', '#4c9a46', '#6fb04e', '#24603a', '#8fbc4a', '#a45a48'];
  if (SFONDI[state.backdrop]) SFONDI[state.backdrop](g, r, fillAll);
  else if (state.backdrop === 'scogliera') {
    fillAll('#3a9ad0', '#06233f');
    const masso = (x, y, rx, ry, col) => { const pts = []; for (let j = 0; j <= 14; j++) { const a = Math.PI + j / 14 * Math.PI, q = 0.72 + r() * 0.42; pts.push([x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]); } pts.push([x + rx, H], [x - rx, H]); g.beginPath(); pathPoly(g, pts); g.fillStyle = col; g.fill(); };
    const corallo = (x, y, a, l, d, col) => { const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l; g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = d * 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke(); if (d > 1) for (const s of [-1, 1]) corallo(ex, ey, a + s * (0.3 + r() * 0.35), l * 0.78, d - 1, col); };
    for (const [f, base, alt, n] of [[0.6, H * 0.7, H * 0.6, 7], [0.38, H * 0.73, H * 0.42, 8], [0.12, H * 0.76, H * 0.25, 9]]) {
      for (let i = 0; i < n; i++) {
        const x = (i + r()) * W / n, lato = Math.abs(x / W - 0.5) * 2, ry = alt * (0.35 + lato * 0.65) * (0.6 + r() * 0.5), rx = 70 + r() * 100;
        masso(x, base, rx, ry, far(pickOf(['#4a4652', '#5a4d48', '#3d4a50']), f));
        for (let j = 0; j < 4; j++) {
          const cx = x + (r() - 0.5) * rx, cy = base - ry * (0.35 + r() * 0.5), col = far(pickOf(['#e0607a', '#e88a3c', '#b060c0', '#d8c050', '#48a888']), f), tipo = Math.floor(r() * 3);
          if (tipo === 0) corallo(cx, cy, -Math.PI / 2, 14 + r() * 14, 4, col);
          else if (tipo === 1) for (let t = 0; t < 4; t++) { const hh = 20 + r() * 40; g.fillStyle = col; g.fillRect(cx + t * 11, cy - hh, 9, hh); g.beginPath(); g.ellipse(cx + t * 11 + 4.5, cy - hh, 5.5, 3, 0, 0, TAU); g.fill(); }
          else { const R = 14 + r() * 18; g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, R * 1.3, R, 0, Math.PI, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2; for (let q = 0.3; q < 1; q += 0.25) { g.beginPath(); g.ellipse(cx, cy, R * 1.3 * q, R * q, 0, Math.PI, TAU); g.stroke(); } }
        }
      }
    }
  } else if (state.backdrop === 'blu') {
    fillAll('#5ab8e8', '#020a1c');
    for (let i = 0; i < 11; i++) { const x = r() * W, w = 20 + r() * 70; const gr = g.createLinearGradient(0, 0, 0, H * 0.85); gr.addColorStop(0, 'rgba(210,245,255,0.22)'); gr.addColorStop(1, 'rgba(210,245,255,0)'); g.fillStyle = gr; g.beginPath(); pathPoly(g, [[x, 0], [x + w, 0], [x + w * 2 - 160, H * 0.85], [x - 200, H * 0.85]]); g.fill(); }
    g.fillStyle = 'rgba(6,40,80,0.35)';
    const pesce = (x, y, s) => { g.beginPath(); g.ellipse(x, y, s, s * 0.34, 0, 0, TAU); g.moveTo(x - s * 0.8, y); g.lineTo(x - s * 1.6, y - s * 0.5); g.lineTo(x - s * 1.6, y + s * 0.5); g.fill(); };
    for (let k = 0; k < 3; k++) { const cx = W * (0.15 + k * 0.32 + r() * 0.1), cy = H * (0.2 + r() * 0.45); for (let i = 0; i < 70; i++) { const a = r() * TAU, d = Math.sqrt(r()); pesce(cx + Math.cos(a) * d * 130, cy + Math.sin(a) * d * 55, 4 + r() * 4); } }
    g.save(); g.translate(W * 0.72, H * 0.6); g.beginPath(); g.moveTo(90, 0); g.quadraticCurveTo(20, -30, -20, -95); g.quadraticCurveTo(-30, -25, -80, -4); g.lineTo(-190, 2); g.lineTo(-80, 6); g.quadraticCurveTo(-30, 20, -20, 60); g.quadraticCurveTo(30, 20, 90, 0); g.fill(); g.restore();
  } else if (state.backdrop === 'mangrovie') {
    fillAll('#7a9a58', '#1a1a0c');
    for (let i = 0; i < 260; i++) { g.fillStyle = mix('#173a1c', '#5a8a3a', r()); g.beginPath(); g.ellipse(r() * W, r() * r() * 130, 10 + r() * 22, 5 + r() * 9, r() * 3, 0, TAU); g.fill(); }
    g.lineCap = 'round';
    for (const [f, n, sp] of [[0.6, 7, 9], [0.32, 5, 15], [0.08, 3, 24]]) {
      for (let i = 0; i < n; i++) {
        const x = (i + 0.2 + r() * 0.6) * W / n, nodo = H * (0.2 + r() * 0.25), col = far(pickOf(['#4a3220', '#5c4028', '#3a2a1c']), f);
        g.strokeStyle = col; g.lineWidth = sp * 2; g.beginPath(); g.moveTo(x + (r() - 0.5) * 60, 0); g.quadraticCurveTo(x + (r() - 0.5) * 50, nodo * 0.6, x, nodo); g.stroke();
        for (let j = 0; j < 9; j++) {
          const d = j % 2 ? 1 : -1, ex = x + d * (25 + r() * 170), y0 = nodo + (r() - 0.65) * 130;
          g.lineWidth = sp * (0.35 + r() * 0.6); g.beginPath(); g.moveTo(x, y0); g.bezierCurveTo(x + (ex - x) * 0.7, y0 - 20, ex, y0 + 90, ex + (r() - 0.5) * 30, H - 40); g.stroke();
        }
      }
    }
    for (let i = 0; i < 4; i++) { const x = r() * W, y = H - 100 - r() * 40; g.strokeStyle = far('#4a3424', 0.15); g.lineWidth = 16 + r() * 14; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 110, y - 50 * r(), x + 240, y + 30); g.stroke(); }
  } else if (state.backdrop === 'nero') {
    fillAll('#0b1013', '#030506');
    g.globalAlpha = 0.4; plants(0.1, 16, 560, GREENS); stones(0.1, 9, 80); g.globalAlpha = 1;
  } else if (state.backdrop === 'sfumato') {
    fillAll('#06101f', '#2f7fc4');
    g.globalAlpha = 0.55; plants(0.75, 26, 620, GREENS); g.globalAlpha = 0.8; stones(0.55, 11, 100); plants(0.45, 14, 300, GREENS); g.globalAlpha = 1;
  } else if (state.backdrop === 'satinato') {
    fillAll('#eef7f8', '#9fc4cc');
    g.globalAlpha = 0.3;
    for (let i = 0; i < 16; i++) {
      const x = (i + r()) * W / 16, top = 80 + r() * 420, lean = (r() - 0.5) * 90;
      g.strokeStyle = '#4f7d78'; g.lineWidth = 5 + r() * 8; g.beginPath(); g.moveTo(x, H); g.lineTo(x + lean, top); g.stroke();
      for (let p = 0; p < 1; p += 0.12) {
        const px = x + lean * p, py = H + (top - H) * p;
        g.fillStyle = '#4f7d78'; g.fillRect(px - 8, py, 16, 3);
        leaf(px, py, (r() < 0.5 ? Math.PI : 0) + (r() - 0.5), 50 + r() * 60, 11, '#5b8b80');
      }
    }
    g.globalAlpha = 0.5; stones(0.6, 10, 80); g.globalAlpha = 1;
  }
  else if (state.backdrop === 'roccia') {
    fillAll('#1b1a17', '#0b0b0a');
    const tones = ['#5d554a', '#6b6358', '#4a463f', '#776a58', '#52504b'];
    for (let y = -20; y < H + 40; y += 34 + r() * 30) {
      for (let x = -r() * 120; x < W; ) {
        const w = 70 + r() * 190, h = 28 + r() * 44, tilt = (r() - 0.5) * 16;
        const pts = [[x, y + r() * 9], [x + w * 0.4, y - r() * 8], [x + w, y + tilt], [x + w - r() * 14, y + h + tilt], [x + w * 0.45, y + h + r() * 9], [x + r() * 14, y + h]];
        g.beginPath(); pathPoly(g, pts); g.fillStyle = far(tones[Math.floor(r() * tones.length)], 0.18); g.fill();
        g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 3 + r() * 4; g.stroke();
        g.fillStyle = 'rgba(255,240,215,0.13)'; g.beginPath(); pathPoly(g, [pts[0], pts[1], pts[2], [x + w * 0.5, y + h * 0.3]]); g.fill();
        x += w * 0.94;
      }
    }
  } else if (state.backdrop === 'radici') {
    fillAll(far('#3a5a4c', 0.45), '#0e1d19');
    g.globalAlpha = 0.5; plants(0.6, 18, 520, GREENS); g.globalAlpha = 1;
    const root = (x, y, ang, len, w, f, depth) => {
      const bend = (r() - 0.5) * 1.1, mx = x + Math.cos(ang) * len * 0.5, my = y + Math.sin(ang) * len * 0.5;
      const ex = x + Math.cos(ang + bend) * len, ey = y + Math.sin(ang + bend) * len;
      const line = (dx, lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x + dx, y); g.quadraticCurveTo(mx + dx, my, ex + dx * 0.6, ey); g.stroke(); };
      g.lineCap = 'round';
      line(0, w, far('#5c3d24', f));
      line(-w * 0.22, w * 0.3, far('#a27c54', f));
      for (let i = 0; i < 6; i++) line((r() - 0.5) * w * 0.85, 1 + r() * 1.5, far(r() < 0.6 ? '#2e1c0f' : '#c29c70', f));
      if (r() < 0.35) clump(mx, my, w * 0.9, far('#4f8a3a', f), 45);
      if (depth < 2 && r() < 0.5) for (let i = 0; i < 4; i++) leaf(ex, ey, -Math.PI / 2 + (r() - 0.5) * 2.6, 32 + r() * 26, 15, far(pickOf(GREENS.slice(0, 4)), f));
      if (depth > 0) for (let i = 0; i < 2; i++) root(ex, ey, ang + bend + (r() - 0.5) * 1.7, len * (0.6 + r() * 0.25), w * 0.6, f, depth - 1);
    };
    for (const [f, n, w] of [[0.5, 5, 32], [0.2, 4, 48]]) {
      for (let i = 0; i < n; i++) root((i + r()) * W / n, H - 90, -Math.PI / 2 + (r() - 0.5) * 1.3, 220 + r() * 160, w * (0.7 + r() * 0.5), f, 3);
    }
    stones(0.2, 12, 70);
  } else if (state.backdrop === 'giungla') {
    fillAll(far('#2f6a4c', 0.5), '#0c2418');
    plants(0.65, 30, 880, GREENS);
    plants(0.4, 24, 640, GREENS);
    stones(0.3, 8, 90);
    plants(0.12, 20, 360, GREENS);
    for (let i = 0; i < 16; i++) clump(r() * W, H - 80 - r() * 60, 40 + r() * 50, far('#5c9a48', 0.1), 110);
  }
  if (state.backdrop !== 'satinato') {
    const v = g.createLinearGradient(0, 0, 0, H);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.45)');
    g.fillStyle = v; g.fillRect(0, 0, W, H);
    const e = g.createRadialGradient(W / 2, H * 0.3, W * 0.25, W / 2, H * 0.3, W * 0.75);
    e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,0.4)');
    g.fillStyle = e; g.fillRect(0, 0, W, H);
  }
  backdropCache = c;
}

function clearAnimals() {
  for (const A of Object.values(ANIMALS)) A.list().length = 0;
  state.foods.length = 0;
  state.selected = null;
  refreshSelUI();
}

function populateDefault() {
  for (let i = 0; i < CONFIG.shrimp.initial; i++) addShrimp(undefined, undefined, undefined, { sex: i % 2 ? 'm' : 'f' });
  for (let i = 0; i < CONFIG.snail.initial; i++) addSnail();
  for (const [id, n] of CONFIG.critter.initial) for (let i = 0; i < n; i++) addCritter(undefined, undefined, critterIndex(id), undefined, undefined, { sex: i % 2 ? 'm' : 'f' });
  for (let i = 0; i < CONFIG.axolotl.initial; i++) addAxolotl(undefined, undefined, undefined, { sex: i % 2 ? 'm' : 'f' });
  for (const [id, n] of CONFIG.fish.initial) addFishGroupAt(rand(250, W - 250), rand(200, 600), id, randomDepth(), n);
}

const ZOOM_MIN = 0.35, ZOOM_MAX = 1.4;
const isTankEmpty = () => state.items.length === 0 && allAnimals().length === 0 && state.foods.length === 0;
function applyZoom(f) {
  f = clamp(Math.round(f * 20) / 20, ZOOM_MIN, ZOOM_MAX);
  state.zoom = f;
  W = Math.round(CONFIG.tank.width / f);
  H = Math.round(CONFIG.tank.height / f);
  undoStack.length = 0;
  buildFxGradients();
  fitTank();
  refreshZoomUI();
}
function setZoom(f) {
  if (!isTankEmpty()) { say('Lo zoom si cambia solo con l\'acquario vuoto'); refreshZoomUI(); return; }
  applyZoom(f);
}
function refreshZoomUI() {
  const empty = isTankEmpty();
  for (const id of ['zoom', 'zoomIn', 'zoomOut']) $('#' + id).disabled = !empty;
  $('#zoom').value = state.zoom;
  $('#zoomVal').textContent = state.zoom.toFixed(2).replace(/0$/, '') + 'x';
  $('#zoomInfo').textContent = empty
    ? 'Zoom indietro = vasca più larga e oggetti più piccoli.'
    : 'Disponibile solo ad acquario vuoto: usa "Svuota arredo" e "Svuota animali".';
}

function readyTank() {
  pushUndo(true);
  randomScape();
  clearAnimals();
  populateDefault();
  say('Acquario pronto: arredo, piante e animali (Annulla riporta il precedente)');
}

function decorMix() {
  pushUndo();
  const before = state.items.length;
  const tx = rand(300, W - 300);
  addItem('rock', 'mid', tx, rand(1.0, 1.5));
  addItem('ledge', 'mid', tx + rand(-30, 30), rand(1, 1.25), undefined, groundY('mid', tx) - rand(170, 220));
  addItem('cave', 'mid', rand(220, W - 220), rand(0.95, 1.25));
  for (let i = 0; i < 3; i++) addItem('rock', pick(['mid', 'back']), rand(100, W - 100), rand(0.7, 1.5));
  if (Math.random() < 0.7) addItem('wood', 'mid', rand(300, W - 300), rand(0.9, 1.3));
  for (const o of state.items.slice(before)) seedPatches(o);
  say('Aggiunto nuovo arredo');
}

function plantMix() {
  pushUndo();
  const plan = {
    back:  [['ribbon', 3], ['stem', 2], ['fern', 2]],
    mid:   [['stem', 2], ['fern', 1], ['ribbon', 2], ['moss', 1]],
    front: [['grass', 4], ['marimo', 2], ['fern', 1]],
  };
  let n = 0;
  for (const [layer, list] of Object.entries(plan)) {
    for (const [kind, count] of list) for (let i = 0; i < count; i++) { addItem(kind, layer, rand(70, W - 70), rand(0.75, 1.3)); n++; }
  }
  say(`Aggiunte ${n} piante di ogni tipo`);
}

function growAllRocks() {
  const hosts = state.items.filter(o => o.grows);
  if (!hosts.length) { say('Non ci sono rocce: aggiungi prima una roccia o una grotta'); return; }
  pushUndo();
  let m = 0, a = 0;
  for (const o of hosts) {
    const moss = o.patches.filter(p => p.kind === 'moss').length, alg = o.patches.length - moss;
    for (let i = 0; i < 2 && moss + i < CONFIG.moss.maxPerItem; i++) if (addPatch(o, 'moss', null, rand(0.25, 0.6))) m++;
    for (let i = 0; i < 2 && alg + i < CONFIG.algae.maxPerItem; i++) if (addPatch(o, 'algae', null, rand(0.2, 0.5))) a++;
  }
  say(`Muschio (${m}) e alghe (${a}) su ${hosts.length} rocce: da qui crescono da soli`);
}

function fishMix() {
  pushUndo(true);
  let added = 0;
  const sizes = { neon: 5, rasbora: 4, barbo: 4, guppy: 3, corydoras: 3, platy: 3, oto: 2, scalare: 2 };
  for (const P of CONFIG.fish.species) {
    const id = P.id, n = sizes[id] || 1;
    const before = countOf('fish');
    addFishGroupAt(rand(200, W - 200), rand(180, 600), id, randomDepth(), n);
    added += countOf('fish') - before;
  }
  say(added ? `Aggiunti ${added} pesci` : 'Limite di pesci raggiunto: alzalo in Vasca, alla voce Popolazione');
}

function invertMix() {
  pushUndo(true);
  let s = 0, l = 0;
  for (let i = 0; i < 4; i++) if (hasRoom('shrimp')) { addShrimp(rand(120, W - 120), 40, undefined, { depth: randomDepth(), sex: i % 2 ? 'm' : 'f' }); s++; }
  for (let i = 0; i < 2; i++) if (hasRoom('snail')) { addSnail(rand(120, W - 120), undefined, 40, randomDepth()); l++; }
  let c = 0;
  CONFIG.critter.species.forEach((P, sp) => {
    for (let i = 0; i < (P.id === 'vampiro' ? 2 : 1); i++) if (hasRoom('critter')) { addCritter(rand(120, W - 120), 40, sp, randomDepth()); c++; }
  });
  say(s + l + c ? `Aggiunti ${s} gamberi, ${l} lumache e ${c} altri invertebrati` : 'Limite raggiunto: alzalo in Vasca, alla voce Popolazione');
}

function amphibianMix() {
  if (canAdd('axolotl')) { pushUndo(true); addAxolotl(rand(200, W - 200), 60, undefined, { depth: randomDepth() }); say('Aggiunto un axolotl'); }
}

const BESTIARY = [
  { id: 'fish:neon', group: 'Pesci', name: 'Neon', latin: 'Paracheirodon innesi', type: 'fish', sp: 'neon', scale: 4.3,
    facts: [['Origine', 'Amazzonia'], ['Taglia', '3-4 cm'], ['Dieta', 'plancton e mangime'], ['Vita', '3-5 anni']],
    real: 'La striscia azzurra iridescente e il ventre rosso lo rendono riconoscibile nelle acque scure dei fiumi. Sta bene solo in branco, da sei esemplari in su.',
    game: 'Nuota in branco e attraversa tutti e tre i livelli. Corre a prendere il cibo, ovunque cada. Le femmine gravide hanno la pancia gonfia e fanno 3-8 avannotti.' },
  { id: 'fish:rasbora', group: 'Pesci', name: 'Rasbora arlecchino', latin: 'Trigonostigma heteromorpha', type: 'fish', sp: 'rasbora', scale: 4.3,
    facts: [['Origine', 'Sud-est asiatico'], ['Taglia', '4 cm'], ['Dieta', 'onnivora'], ['Vita', '4-5 anni']],
    real: 'Il triangolo nero sul fianco e\' il suo marchio. Pacifica e socievole, ama i branchi e le piante fitte.',
    game: 'Nuota in branco insieme ai neon senza mescolarsi con loro. Ogni rasbora puo\' nascere con colori e disegni diversi dai genitori.' },
  { id: 'fish:oto', group: 'Pesci', name: 'Otocinclo', latin: 'Otocinclus vittatus', type: 'fish', sp: 'oto', scale: 4.8,
    facts: [['Origine', 'Brasile'], ['Taglia', '3-4 cm'], ['Dieta', 'alghe e biofilm'], ['Vita', '3-5 anni']],
    real: 'Ha una bocca a ventosa con cui aderisce a vetri e foglie per brucare le alghe. E\' delicato e sta meglio in gruppo.',
    game: 'Va dritto alle alghe sulle rocce, in qualsiasi livello, e le bruca con il muso in giu\'. Mantiene pulite le rocce insieme a gamberi e lumache.' },
  { id: 'fish:scalare', group: 'Pesci', name: 'Scalare', latin: 'Pterophyllum scalare', type: 'fish', sp: 'scalare', scale: 1.6,
    facts: [['Origine', 'Amazzonia'], ['Taglia', 'fino a 15 cm'], ['Dieta', 'onnivoro'], ['Vita', '10 anni'], ['Acqua', '24-30 oC']],
    real: 'Il corpo a losanga e le pinne lunghe gli permettono di passare tra steli e radici. Da adulto puo\' mangiare i pesci molto piccoli, neon compresi.',
    game: 'Nuota lento a mezz\'acqua, di solito per conto suo. Le fasce nere sono il disegno classico.' },
  { id: 'fish:disco', group: 'Pesci', name: 'Disco', latin: 'Symphysodon aequifasciatus', type: 'fish', sp: 'disco', scale: 2,
    facts: [['Origine', 'Amazzonia'], ['Taglia', '15-20 cm'], ['Dieta', 'carnivoro, mangime'], ['Vita', '10-12 anni'], ['Acqua', '28-30 oC']],
    real: 'Il "re dell\'acquario": i genitori nutrono i piccoli con un muco prodotto dalla pelle. E\' esigente sulla qualita\' dell\'acqua.',
    game: 'Grande, tondo e tranquillo, percorre la parte centrale della vasca.' },
  { id: 'fish:guppy', group: 'Pesci', name: 'Guppy', latin: 'Poecilia reticulata', type: 'fish', sp: 'guppy', scale: 4.2,
    facts: [['Origine', 'Sud America e Caraibi'], ['Taglia', '3-5 cm'], ['Dieta', 'onnivoro'], ['Vita', '2-3 anni'], ['Acqua', '22-28 oC']],
    real: 'Partorisce piccoli gia\' formati. I maschi hanno code grandi e colorate, selezionate in moltissime varieta\'.',
    game: 'Vivace, in gruppo, sta nella parte alta.' },
  { id: 'fish:betta', group: 'Pesci', name: 'Betta', latin: 'Betta splendens', type: 'fish', sp: 'betta', scale: 2.4,
    facts: [['Origine', 'Thailandia'], ['Taglia', '6 cm'], ['Dieta', 'carnivoro'], ['Vita', '3 anni'], ['Acqua', '24-28 oC']],
    real: 'Respira anche aria in superficie. I maschi non si tollerano tra loro e vanno tenuti separati.',
    game: 'Nuota piano facendo ondeggiare i veli. Nel gioco non litiga.' },
  { id: 'fish:gurami', group: 'Pesci', name: 'Gurami perla', latin: 'Trichopodus leerii', type: 'fish', sp: 'gurami', scale: 2.4,
    facts: [['Origine', 'Sud-est asiatico'], ['Taglia', '10-12 cm'], ['Dieta', 'onnivoro'], ['Vita', '5-8 anni'], ['Acqua', '24-28 oC']],
    real: 'Le pinne ventrali sono diventate filamenti con cui "tasta" cio\' che lo circonda. Costruisce nidi di bolle.',
    game: 'Calmo, ama la parte alta. Ha il corpo puntinato di perle.' },
  { id: 'fish:ramirezi', group: 'Pesci', name: 'Ramirezi', latin: 'Mikrogeophagus ramirezi', type: 'fish', sp: 'ramirezi', scale: 3.6,
    facts: [['Origine', 'Venezuela e Colombia'], ['Taglia', '5 cm'], ['Dieta', 'onnivoro'], ['Vita', '2-3 anni'], ['Acqua', '26-30 oC']],
    real: 'Ciclide nano: la coppia sorveglia insieme le uova. Setaccia la sabbia in cerca di cibo.',
    game: 'Vive verso il fondo, con la mascherina sull\'occhio e la macchia sul fianco.' },
  { id: 'fish:platy', group: 'Pesci', name: 'Platy', latin: 'Xiphophorus maculatus', type: 'fish', sp: 'platy', scale: 3.9,
    facts: [['Origine', 'Messico e America centrale'], ['Taglia', '4-6 cm'], ['Dieta', 'onnivoro'], ['Vita', '3 anni'], ['Acqua', '20-26 oC']],
    real: 'Robusto e prolifico, partorisce piccoli vivi.',
    game: 'Nuota in gruppetto in quasi tutta la vasca.' },
  { id: 'fish:barbo', group: 'Pesci', name: 'Barbo tigre', latin: 'Puntigrus tetrazona', type: 'fish', sp: 'barbo', scale: 3.8,
    facts: [['Origine', 'Sumatra e Borneo'], ['Taglia', '6-7 cm'], ['Dieta', 'onnivoro'], ['Vita', '5-7 anni'], ['Acqua', '22-27 oC']],
    real: 'Molto attivo. In pochi mordicchia le pinne degli altri: va tenuto in branco numeroso.',
    game: 'Il piu\' veloce della vasca. Nel gioco non da\' fastidio a nessuno.' },
  { id: 'fish:corydoras', group: 'Pesci', name: 'Corydoras', latin: 'Corydoras paleatus', type: 'fish', sp: 'corydoras', scale: 3.8,
    facts: [['Origine', 'Sud America'], ['Taglia', '6 cm'], ['Dieta', 'resti e pastiglie'], ['Vita', '5-10 anni'], ['Acqua', '18-26 oC']],
    real: 'Un piccolo pesce gatto corazzato che rovista nel fondo con i barbigli. Ogni tanto scatta a prendere aria.',
    game: 'Sta sul fondo in gruppo e raccoglie il cibo caduto.' },
  { id: 'fish:ancistrus', group: 'Pesci', name: 'Ancistrus', latin: 'Ancistrus sp.', type: 'fish', sp: 'ancistrus', scale: 3.4,
    facts: [['Origine', 'Sud America'], ['Taglia', '10-15 cm'], ['Dieta', 'alghe e verdure'], ['Vita', '10 anni e oltre'], ['Acqua', '23-27 oC']],
    real: 'Pesce gatto con bocca a ventosa; i maschi portano escrescenze sul muso. Ama i legni e le grotte.',
    game: 'Bruca le alghe sulle rocce, come l\'otocinclo.' },
  { id: 'shrimp', group: 'Invertebrati', name: 'Gambero ciliegia', latin: 'Neocaridina davidi', type: 'shrimp', scale: 3.3,
    facts: [['Origine', 'Taiwan'], ['Taglia', '3-4 cm'], ['Dieta', 'biofilm, alghe, mangime'], ['Vita', '1-2 anni'], ['Acqua', '18-28 oC']],
    real: 'Le femmine, piu\' grandi e colorate, portano le uova sotto l\'addome per circa un mese: ne escono piccoli gia\' formati. Il rosso "ciliegia" e\' una selezione dell\'allevamento, in natura sono bruni.',
    game: 'Brucano alghe e biofilm, si nascondono nelle grotte e scattano con la coda. Colori e disegni sono genetici: un piccolo prende ogni tratto da uno dei due genitori, con qualche mutazione.' },
  { id: 'snail', group: 'Invertebrati', name: 'Lumaca nerita', latin: 'Neritina sp.', type: 'snail', scale: 6.2,
    facts: [['Origine', 'acque tropicali'], ['Taglia', '1-2,5 cm'], ['Dieta', 'alghe e biofilm'], ['Vita', '1-2 anni']],
    real: 'Bruca le alghe da vetri, rocce e piante senza rovinarle. Il guscio ha righe, zigzag o puntini. In acqua dolce depone uova bianche ma non si riproduce.',
    game: 'Per gioco e\' ermafrodita: due adulte si incrociano e una partorisce 1-3 piccole. Striscia lenta, anche in diagonale tra i livelli, e bruca alghe e cibo.' },
  { id: 'critter:vampiro', group: 'Invertebrati', name: 'Granchio vampiro', latin: 'Geosesarma dennerle', type: 'critter', sp: 'vampiro', scale: 4,
    facts: [['Origine', 'Indonesia (Giava)'], ['Taglia', '2 cm di corazza'], ['Dieta', 'onnivoro'], ['Vita', '2-3 anni']],
    real: 'Non e\' un vampiro: il nome viene dagli occhi gialli che risaltano sul corpo scuro. Dal vero e\' semiterrestre: gli serve un paludario con terra emersa, in una vasca tutta sommersa non puo\' vivere.',
    game: 'Qui fa eccezione e vive sott\'acqua: cammina di lato, sale sulle rocce e schiocca le chele. Le femmine portano le uova e fanno piccoli gia\' formati.' },
  { id: 'critter:amano', group: 'Invertebrati', name: 'Gambero Amano', latin: 'Caridina multidentata', type: 'critter', sp: 'amano', scale: 3,
    facts: [['Origine', 'Giappone e Taiwan'], ['Taglia', '4-5 cm'], ['Dieta', 'alghe e resti'], ['Vita', '2-3 anni']],
    real: 'Reso famoso dall\'acquariofilo Takashi Amano come mangiatore di alghe. Le sue larve crescono solo in acqua salmastra.',
    game: 'Grande e trasparente, bruca le alghe. In vasca non si riproduce.' },
  { id: 'critter:crystal', group: 'Invertebrati', name: 'Gambero crystal', latin: 'Caridina cf. cantonensis', type: 'critter', sp: 'crystal', scale: 3.6,
    facts: [['Origine', 'Cina, selezionato in Giappone'], ['Taglia', '2,5-3 cm'], ['Dieta', 'biofilm e mangime'], ['Vita', '1-2 anni']],
    real: 'Selezionato per le fasce bianche e rosse o nere. E\' piu\' delicato del ciliegia: vuole acqua tenera e fresca.',
    game: 'Si riproduce tra crystal. Non si incrocia con i gamberi ciliegia.' },
  { id: 'critter:filtratore', group: 'Invertebrati', name: 'Gambero filtratore', latin: 'Atyopsis moluccensis', type: 'critter', sp: 'filtratore', scale: 2.3,
    facts: [['Origine', 'Sud-est asiatico'], ['Taglia', '7-8 cm'], ['Dieta', 'particelle in sospensione'], ['Vita', '2-5 anni']],
    real: 'Al posto delle chele ha quattro ventagli con cui raccoglie il cibo dalla corrente.',
    game: 'Si ferma a lungo aprendo e chiudendo i ventagli. In vasca non si riproduce.' },
  { id: 'critter:cpo', group: 'Invertebrati', name: 'Gamberetto nano arancio', latin: 'Cambarellus patzcuarensis', type: 'critter', sp: 'cpo', scale: 3,
    facts: [['Origine', 'Messico'], ['Taglia', '4-5 cm'], ['Dieta', 'onnivoro'], ['Vita', '2 anni']],
    real: 'Un gambero di fiume in miniatura, abbastanza pacifico da convivere con molti pesci.',
    game: 'Cammina sul fondo agitando le chele.' },
  { id: 'critter:ampullaria', group: 'Invertebrati', name: 'Ampullaria', latin: 'Pomacea bridgesii', type: 'critter', sp: 'ampullaria', scale: 3.2,
    facts: [['Origine', 'Sud America'], ['Taglia', '4-5 cm'], ['Dieta', 'alghe e resti'], ['Vita', '1-3 anni']],
    real: 'Lumaca grande con un lungo sifone per respirare aria. Depone le uova sopra il pelo dell\'acqua.',
    game: 'Lenta e pacifica. Per gioco e\' ermafrodita come le altre lumache.' },
  { id: 'axolotl', group: 'Anfibi', name: 'Axolotl', latin: 'Ambystoma mexicanum', type: 'axolotl', scale: 2.7,
    facts: [['Origine', 'Messico'], ['Taglia', '20-25 cm'], ['Dieta', 'carnivoro'], ['Vita', '10-15 anni'], ['Acqua', '14-18 oC']],
    real: 'Resta larva per tutta la vita: tiene le branchie esterne e la pinna, e vive in acqua. Rigenera arti, cuore e parti del cervello. In natura e\' in grave pericolo.',
    game: 'Cammina lento sul fondo, nuota e ogni tanto sale a prendere aria. Nel gioco non mangia gamberi ne\' pesci; dal vero li mangerebbe e vuole acqua piu\' fredda.' },
  { id: 'plant:ribbon', group: 'Piante', name: 'Vallisneria', latin: 'Vallisneria spiralis', type: 'plant', kind: 'ribbon', scale: 0.3, ground: 0.95, multi: true,
    facts: [['Taglia', '30-80 cm'], ['Crescita', 'veloce'], ['Dove', 'sul fondo']],
    real: 'Foglie a nastro che partono da una rosetta. Si diffonde con stoloni che fanno nascere nuove piantine.',
    game: 'Ogni foglia ha una lunghezza diversa e ondeggia. Da\' profondita\' allo sfondo e nasconde i piccoli.' },
  { id: 'plant:grass', group: 'Piante', name: 'Eleocharis', latin: 'Eleocharis parvula', type: 'plant', kind: 'grass', scale: 2.2, ground: 0.92, size: 2, multi: true,
    facts: [['Taglia', '5-10 cm'], ['Crescita', 'media'], ['Dove', 'sul fondo']],
    real: 'Forma un prato fitto e basso di steli sottili, ideale in primo piano.',
    game: 'Si dipinge trascinando il mouse: e\' il prato davanti.' },
  { id: 'plant:fern', group: 'Piante', name: 'Felce di Giava', latin: 'Microsorum pteropus', type: 'plant', kind: 'fern', scale: 1.15, ground: 0.95, multi: true,
    facts: [['Taglia', '15-30 cm'], ['Crescita', 'lenta'], ['Dove', 'rocce e legni']],
    real: 'Non va interrata: il rizoma si fissa su rocce e legni. Molto robusta.',
    game: 'Foglie larghe e scure: un buon riparo per i gamberi.' },
  { id: 'plant:stem', group: 'Piante', name: 'Rotala', latin: 'Rotala rotundifolia', type: 'plant', kind: 'stem', scale: 0.58, ground: 0.95, multi: true,
    facts: [['Taglia', '20-50 cm'], ['Crescita', 'veloce'], ['Dove', 'sul fondo']],
    real: 'Pianta a stelo con foglie a coppie. Con molta luce le cime diventano rosa-arancio.',
    game: 'Ogni pianta ha una sfumatura diversa, dal verde al rosa.' },
  { id: 'plant:moss', group: 'Piante', name: 'Muschio di Giava', latin: 'Taxiphyllum barbieri', type: 'plant', kind: 'moss', scale: 3.4, ground: 0.8, size: 1.4,
    facts: [['Taglia', '3-10 cm'], ['Crescita', 'lenta'], ['Dove', 'rocce e legni']],
    real: 'Si ancora a rocce e legni senza vere radici. Offre rifugio e microrganismi da brucare ai gamberini.',
    game: 'Cresce da solo sulle rocce e si espande a macchie, anche con lo strumento Muschio.' },
  { id: 'plant:marimo', group: 'Piante', name: 'Marimo', latin: 'Aegagropila linnaei', type: 'plant', kind: 'marimo', scale: 4.4, ground: 0.8, size: 1.5,
    facts: [['Taglia', '3-10 cm'], ['Crescita', '~5 mm l\'anno'], ['Dove', 'sul fondo']],
    real: 'Un\'alga verde che forma una palla e puo\' vivere per decenni. Ai gamberi piace brucarci sopra.',
    game: 'Una pallina di alga ai piedi delle piante.' },
  { id: 'plant:algae', group: 'Piante', name: 'Alghe filamentose', latin: 'Cladophora e affini', type: 'plant', kind: 'algae', scale: 2.2, ground: 0.8, size: 1.1,
    facts: [['Taglia', 'ciuffi di 1-5 cm'], ['Crescita', 'con luce e nutrienti'], ['Dove', 'rocce e foglie']],
    real: 'Filamenti sottili che crescono su rocce e foglie. In piccole quantita\' sono cibo per gamberi, lumache e otocinclo.',
    game: 'Nascono da sole sulle rocce, crescono e vengono brucate: e\' la base dell\'ecosistema.' },
];
const BEST_GROUPS = ['Pesci', 'Invertebrati', 'Anfibi', 'Piante'];
const BEST_KEY = 'aquarium-bestiary-v1';
const bestiarySeen = { species: {}, patterns: {}, morphs: {} };
let bestDirty = false;

function loadBestiary() {
  try { const d = JSON.parse(localStorage.getItem(BEST_KEY) || 'null'); if (d) { bestiarySeen.species = d.species || {}; bestiarySeen.patterns = d.patterns || {}; bestiarySeen.morphs = d.morphs || {};
      if (!(d.v >= 2) && d.morphs?.shrimp) { bestiarySeen.morphs.shrimp = Object.fromEntries(Object.keys(d.morphs.shrimp).map(i => [fromOldMorph(+i), true])); bestDirty = true; }
      else if (d.v >= 3 && d.morphs?.shrimp) {
        const idx = id => CONFIG.shrimp.morphs.findIndex(m => m.id === id);
        bestiarySeen.morphs.shrimp = Object.fromEntries(Object.keys(d.morphs.shrimp).map(id => [idx(id), true]).filter(([i]) => i >= 0));
      }
    } } catch (e) {   }
}

const bestKey = a => a.type === 'critter' ? 'critter:' + CONFIG.critter.species[a.sp].id : a.type === 'fish' ? 'fish:' + CONFIG.fish.species[a.sp].id : a.type;

function seen(map, key, val) {
  const m = map[key] || (map[key] = {});
  if (!m[val]) { m[val] = true; bestDirty = true; }
}

function scanBestiary() {
  for (const a of allAnimals()) {
    const key = bestKey(a);
    if (!bestiarySeen.species[key]) { bestiarySeen.species[key] = true; bestDirty = true; }
    seen(bestiarySeen.patterns, key, a.genes.kind);
    if (a.type === 'shrimp' || a.type === 'axolotl' || a.type === 'critter') seen(bestiarySeen.morphs, key, a.genes.m1);
  }
  for (const o of state.items) {
    const key = 'plant:' + o.kind;
    if (BESTIARY.some(e => e.id === key) && !bestiarySeen.species[key]) { bestiarySeen.species[key] = true; bestDirty = true; }
    if (o.patches.length) {
      for (const p of o.patches) { const k = 'plant:' + p.kind; if (!bestiarySeen.species[k]) { bestiarySeen.species[k] = true; bestDirty = true; } }
    }
  }
  if (bestDirty) {
    bestDirty = false;
    try {
      const sh = bestiarySeen.morphs.shrimp || {}, M = CONFIG.shrimp.morphs;
      const byId = Object.fromEntries(Object.keys(sh).filter(i => M[i]).map(i => [M[i].id, true]));
      localStorage.setItem(BEST_KEY, JSON.stringify({ v: 3, ...bestiarySeen, morphs: { ...bestiarySeen.morphs, shrimp: byId } }));
    } catch (e) {   }
  }
}

function inTank(e) {
  if (e.type === 'plant') {
    if (e.kind === 'algae') return state.items.reduce((n, o) => n + o.patches.filter(p => p.kind === 'algae').length, 0);
    return state.items.filter(o => o.kind === e.kind).length + (e.kind === 'moss' ? state.items.reduce((n, o) => n + o.patches.filter(p => p.kind === 'moss').length, 0) : 0);
  }
  if (e.type === 'critter') return state.critters.filter(c => critterSpec(c).id === e.sp).length;
  if (e.type === 'fish') return state.fish.filter(f => CONFIG.fish.species[f.sp].id === e.sp).length;
  return countOf(e.type);
}

function variantsOf(e) {
  if (e.sea) return null;
  if (e.type === 'plant') return null;
  if (e.type === 'critter') return { pats: [], morphs: CONFIG.critter.species[critterIndex(e.sp)].morphs.map((m, i) => ({ id: i, label: m.name })) };
  const src = e.type === 'fish' ? CONFIG.fish.species[fishIndex(e.sp)] : CONFIG[e.type];
  const pats = src.patterns.map(p => ({ id: p.kind, label: PATTERN_NAMES[p.kind] || p.kind }));
  let morphs = null;
  if (e.type === 'shrimp') morphs = CONFIG.shrimp.morphs.map((m, i) => ({ id: i, label: m.name }));
  else if (e.type === 'axolotl') morphs = CONFIG.axolotl.bodies.map((m, i) => ({ id: i, label: m.name }));
  return { pats, morphs };
}

function addEntryToTank(e) {
  const tool = e.type === 'fish' ? 'fish-' + e.sp : e.type === 'critter' ? 'crit-' + e.sp + (e.sp === 'vampiro' ? ':0' : '') : e.type === 'plant' ? e.kind : e.type;
  closeBook();
  pickForPlacing(tool);
}

const entrySpecies = e => !e.sp ? undefined : e.type === 'critter' ? critterIndex(e.sp) : fishIndex(e.sp);
let portrait = null;

function applyGenes(s, g) {
  s.genes = g; s.pat = buildPattern(g);
  if (s.type === 'shrimp') s.col = shrimpColors(g);
  else if (s.type === 'snail') s.col = snailColors(g);
  else if (s.type === 'fish') s.col = fishColors(g, CONFIG.fish.species[s.sp]);
  else if (s.type === 'critter') s.col = critterColors(g, critterSpec(s));
  else s.col = axolotlColors(g);
}

function makePortraitObject(e) {
  if (e.type === 'plant') {
    const rock = e.kind === 'algae', n = e.multi ? 3 : 1, list = [];
    for (let k = 0; k < n; k++) {
      const it = { kind: rock ? 'rock' : e.kind, layer: 'mid', x: 0, y: 0, size: (e.size || 1) * (k === 1 ? 1 : 0.85), seed: 424242 + k * 7919, patches: [], alive: true };
      KINDS[it.kind].init?.(it);
      if (rock) for (const [u, size] of [[-26, 0.95], [4, 0.75], [34, 0.85]]) it.patches.push({ u, size, kind: 'algae', seed: u * 977 });
      list.push({ it, dx: n === 1 ? 0 : (k - 1) * 0.27 });
    }
    return { plants: list };
  }
  const idx = entrySpecies(e);
  const wild = e.type === 'fish' ? CONFIG.fish.species[idx].wild : null;
  const genes = wild ? { ...wild, seed: 7, hue: 0, dl: 0 } : randomGenesOf(e.type, idx);
  let s;
  if (e.type === 'shrimp') s = addShrimp(0, undefined, genes, { age: 999, depth: 1, sex: 'f' });
  else if (e.type === 'snail') s = addSnail(0, genes, undefined, 1, { age: 999 });
  else if (e.type === 'fish') s = addFish(0, 0, idx, 1, genes, { age: 999, sex: 'f' });
  else if (e.type === 'critter') s = addCritter(0, undefined, idx, 1, genes, { age: 999, sex: 'f' });
  else s = addAxolotl(0, undefined, genes, { age: 999, depth: 1, sex: 'f' });
  ANIMALS[e.type].list().pop();
  Object.assign(s, { x: 0, y: 0, dir: 1, flip: 1, tilt: 0, state: 'idle', depth: 1, dTarget: 1, ref: null, cave: null, gravid: 0, ground: 1 });
  return { s };
}

function paintPortraitBg(g, w, h, ground) {
  const Wt = waterLook(), S = sandLook();
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, Wt.top); gr.addColorStop(0.6, Wt.mid); gr.addColorStop(1, Wt.bottom);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = `rgba(${Wt.ray},0.09)`;
  for (let i = 0; i < 4; i++) { const x = w * (0.1 + i * 0.26); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40, 0); g.lineTo(x - 50, h); g.lineTo(x - 90, h); g.closePath(); g.fill(); }
  if (ground !== null) {
    const sg = g.createLinearGradient(0, ground, 0, h);
    sg.addColorStop(0, S.base); sg.addColorStop(1, S.dark);
    g.fillStyle = sg; g.fillRect(0, ground, w, h - ground);
    const r = rng(5);
    for (let i = 0; i < 160; i++) { g.fillStyle = r() < 0.5 ? S.grain : S.dark; g.globalAlpha = 0.4; g.fillRect(r() * w, ground + r() * (h - ground), 1.6, 1.2); }
    g.globalAlpha = 1;
  }
}

function setupPortrait(e, canvas, caption) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), w = canvas.clientWidth || 420, h = canvas.clientHeight || 190;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  portrait = { e, o: makePortraitObject(e), canvas, g: canvas.getContext('2d'), w, h, dpr, last: performance.now(), cycleAt: 0, caption };
  if (!portrait.running) { portrait.running = true; requestAnimationFrame(bookFrame); }
}

function bookFrame(now) {
  const P = portrait;
  if (!P || $('#book').hidden || $('#bestiaryView').hidden) { if (P) P.running = false; return; }
  const dt = Math.min(0.05, (now - P.last) / 1000);
  P.last = now;
  const { e, o, g, w, h } = P;
  g.setTransform(P.dpr, 0, 0, P.dpr, 0, 0);
  g.clearRect(0, 0, w, h);

  if (o.plants) {
    const gy = h * (e.ground ?? 0.9);
    paintPortraitBg(g, w, h, e.kind === 'float' ? null : gy);
    for (const { it, dx } of o.plants) {
      g.save(); g.translate(w / 2 + dx * w, gy); g.scale(e.scale, e.scale);
      KINDS[it.kind].draw(g, it, now);
      g.restore();
    }
  } else {
    const s = o.s;
    if (now > P.cycleAt) {
      applyGenes(s, randomGenesOf(e.type, entrySpecies(e)));
      P.cycleAt = now + 3500;
      if (P.caption) P.caption.textContent = e.sea ? '' : e.type === 'critter' ? 'Esempio: ' + critterSpec(s).morphs[s.genes.m1].name : 'Esempio: disegno "' + (PATTERN_NAMES[s.genes.kind] || s.genes.kind) + '"';
    }
    s.t += dt;
    if (e.type === 'shrimp') { s.walk += dt * 9; s.dip = 0.5 + 0.5 * Math.sin(s.t * 1.6); }
    else if (e.type === 'snail') { s.moveAmt = 1; }
    else if (e.type === 'critter') { s.state = 'walk'; s.walk += dt * 7; s.dip = 0.5 + 0.5 * Math.sin(s.t * 2); }
    else if (e.type === 'fish') { s.phase += dt * 7; s.vx = 55; s.vy = 0; }
    else { s.phase += dt * 3.2; s.undul = 0.3; s.walk += dt * 3.2; }
    const ground = e.type === 'fish' ? null : h * 0.8;
    paintPortraitBg(g, w, h, ground);
    g.save(); g.translate(w / 2, ground ?? h / 2); g.scale(e.scale, e.scale);
    ANIMALS[e.type].draw(g, s, now);
    g.restore();
  }
  requestAnimationFrame(bookFrame);
}

let currentEntry = null;

function bookSay(msg) {
  const el = $('#bookMsg');
  el.textContent = msg;
  clearTimeout(bookSay.t);
  bookSay.t = setTimeout(() => { el.textContent = ''; }, 2600);
}

function renderBestiaryNav() {
  const nav = $('#bestNav');
  nav.innerHTML = '';
  const found = BESTIARY.filter(e => bestiarySeen.species[e.id]).length;
  const head = document.createElement('p');
  head.className = 'bestprog';
  head.textContent = `Scoperte: ${found} su ${BESTIARY.length}`;
  nav.appendChild(head);
  for (const group of BEST_GROUPS) {
    const h = document.createElement('h4');
    h.textContent = group;
    nav.appendChild(h);
    for (const e of BESTIARY.filter(x => x.group === group)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.id = e.id;
      b.innerHTML = `<span>${e.name}</span><i class="${bestiarySeen.species[e.id] ? 'ok' : ''}" title="${bestiarySeen.species[e.id] ? 'Visto nella tua vasca' : 'Non ancora visto'}"></i>`;
      b.addEventListener('click', () => showEntry(e.id));
      nav.appendChild(b);
    }
  }
  nav.querySelectorAll('button').forEach(b => b.setAttribute('aria-current', String(currentEntry && b.dataset.id === currentEntry.id)));
}

function showEntry(id) {
  const e = BESTIARY.find(x => x.id === id) || BESTIARY[0];
  currentEntry = e;
  $('#bestNav').querySelectorAll('button').forEach(b => b.setAttribute('aria-current', String(b.dataset.id === e.id)));
  const d = $('#bestDetail');
  d.innerHTML = `
    <div class="portrait"><canvas id="portrait" aria-label="Ritratto: ${e.name}"></canvas><small id="portraitCaption"></small></div>
    <h3>${e.name} <small>${e.latin}</small></h3>
    <dl class="facts">${e.facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
    <p><b>Dal vero.</b> ${e.real}</p>
    <p><b>Nel gioco.</b> ${e.game}</p>
    <div id="bdDyn"></div>
    <div class="bdactions"><button type="button" class="btn primary" id="bdAdd">Metti nella vasca</button><span id="bookMsg" role="status" aria-live="polite"></span></div>`;
  $('#bdAdd').addEventListener('click', () => addEntryToTank(e));
  renderEntryDynamic();
  setupPortrait(e, $('#portrait'), $('#portraitCaption'));
}

function renderEntryDynamic() {
  const e = currentEntry, box = $('#bdDyn');
  if (!e || !box) return;
  const n = inTank(e), seenIt = bestiarySeen.species[e.id];
  let html = `<p class="seenline ${seenIt ? 'ok' : ''}">${seenIt ? 'Visto nella tua vasca' : 'Non ancora visto'}${n ? ` - ora in vasca: <b>${n}</b>` : ''}</p>`;
  const V = variantsOf(e);
  if (V) {
    const key = e.id, sp = bestiarySeen.patterns[key] || {}, sm = bestiarySeen.morphs[key] || {};
    const chips = (list, got) => list.map(v => got[v.id] ? `<span class="vchip got">${v.label}</span>` : '<span class="vchip">???</span>').join('');
    const cnt = (list, got) => list.filter(v => got[v.id]).length;
    html += '<div class="variants">';
    if (V.pats.length) html += `<b>Disegni osservati ${cnt(V.pats, sp)}/${V.pats.length}</b><div class="vchips">${chips(V.pats, sp)}</div>`;
    if (V.morphs) html += `<b>Colori osservati ${cnt(V.morphs, sm)}/${V.morphs.length}</b><div class="vchips">${chips(V.morphs, sm)}</div>`;
    html += '</div>';
  }
  box.innerHTML = html;
}

function openBook(view, entryId) {
  scanBestiary();
  $('#book').hidden = false;
  setBookView(view || 'bestiary');
  if ((view || 'bestiary') === 'bestiary') { renderBestiaryNav(); showEntry(entryId || (currentEntry && currentEntry.id) || BESTIARY[0].id); }
  $('#bookClose').focus();
}
function closeBook() { $('#book').hidden = true; if (portrait) portrait.running = false; $('#btnBook').focus(); }
function setBookView(view) {
  document.querySelectorAll('.booktabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.book === view)));
  $('#bestiaryView').hidden = view !== 'bestiary';
  $('#guideView').hidden = view !== 'guide';
  if (view === 'bestiary' && !$('#book').hidden) { renderBestiaryNav(); showEntry((currentEntry && currentEntry.id) || BESTIARY[0].id); }
}

function buildBook() {
  loadBestiary();
  $('#btnBook').addEventListener('click', () => openBook('bestiary'));
  $('#btnGuide').addEventListener('click', () => openBook('guide'));
  $('#bookClose').addEventListener('click', closeBook);
  $('#book').addEventListener('click', e => { if (e.target.id === 'book') closeBook(); });
  document.querySelectorAll('.booktabs button').forEach(b => b.addEventListener('click', () => setBookView(b.dataset.book)));
  window.addEventListener('keydown', e => {
    if ($('#book').hidden) return;
    if (e.key === 'Escape') { closeBook(); return; }
    if (e.key !== 'Tab') return;
    const f = [...$('#book').querySelectorAll('button, input, [tabindex]:not([tabindex="-1"])')].filter(x => !x.disabled && !x.closest('[hidden]'));
    if (!f.length) return;
    const first = f[0], lastEl = f[f.length - 1];
    if (!$('#book').contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
  });
  scanBestiary();
}

let lastFound = -1;
function refreshBook() {
  scanBestiary();
  if ($('#book').hidden || $('#bestiaryView').hidden) return;
  const found = BESTIARY.filter(e => bestiarySeen.species[e.id]).length;
  if (found !== lastFound) { lastFound = found; renderBestiaryNav(); }
  renderEntryDynamic();
}

let waterKey = '', waterGrad = null;
function drawWater(now) {
  const g = ctxs.water, Wt = waterLook();
  g.setTransform(RS, 0, 0, RS, 0, 0);
  const key = waterSig() + '|' + H;
  if (key !== waterKey) {
    waterKey = key;
    waterGrad = g.createLinearGradient(0, 0, 0, H);
    waterGrad.addColorStop(0, Wt.top); waterGrad.addColorStop(0.5, Wt.mid); waterGrad.addColorStop(1, Wt.bottom);
  }
  g.fillStyle = waterGrad;
  g.fillRect(0, 0, W, H);
  if (backdropCache) g.drawImage(backdropCache, 0, 0, W, H);
  drawLights();
}

let lightKey = '';
function drawLights() {
  const L = state.lights, key = [L.on, L.color, L.power, L.count, L.width, W, H].join();
  if (key === lightKey) return;
  lightKey = key;
  const c = document.getElementById('layer-light'), g = c.getContext('2d');
  c.width = Math.round(W / 2); c.height = Math.round(H / 2);
  g.setTransform(0.5, 0, 0, 0.5, 0, 0);
  document.getElementById('tank').classList.toggle('dark', !L.on);
  document.getElementById('lamps').replaceChildren(...Array.from({ length: L.count }, (_, i) => {
    const lamp = document.createElement('i');
    lamp.style.left = (i + 0.5) / L.count * 100 + '%';
    lamp.style.borderBottomColor = L.on ? L.color : '#59666c';
    return lamp;
  }));
  const step = W / L.count, rgb = [1, 3, 5].map(i => parseInt(L.color.slice(i, i + 2), 16)).join();
  const col = a => `rgba(${rgb},${Math.min(1, a)})`;
  for (let i = 0; i < L.count; i++) {
    const x = step * (i + 0.5), spread = Math.min(step, 520) * 0.6 * L.width;
    if (L.on) {
      const beam = g.createLinearGradient(0, 0, 0, H);
      beam.addColorStop(0, col(0.1 * L.power)); beam.addColorStop(1, col(0.008 * L.power));
      g.fillStyle = beam;
      for (const k of [1, 0.75, 0.5, 0.28]) {
        g.beginPath(); g.moveTo(x - 46, 0); g.lineTo(x + 46, 0);
        g.lineTo(x + spread * k, H); g.lineTo(x - spread * k, H); g.fill();
      }
      for (const [y, r, sy, a] of [[0, 110, 0.7, 0.7], [H * 0.88, spread, 0.28, 0.28]]) {
        g.save(); g.translate(x, y); g.scale(1, sy);
        const glow = g.createRadialGradient(0, 0, 0, 0, 0, r);
        glow.addColorStop(0, col(a * L.power)); glow.addColorStop(1, col(0));
        g.fillStyle = glow; g.fillRect(-r, -r, r * 2, r * 2);
        g.restore();
      }
    }
  }
}

function setLight(key, value) {
  state.lights[key] = value;
  syncLightUI();
}
function syncLightUI() {
  const L = state.lights, btn = document.getElementById('btnLight');
  for (const [id, key] of LIGHT_INPUTS) document.getElementById(id).value = L[key];
  btn.textContent = L.on ? 'Luci accese' : 'Luci spente';
  btn.setAttribute('aria-pressed', String(L.on));
}
const LIGHT_INPUTS = [['lightHex', 'color'], ['lightPower', 'power'], ['lightCount', 'count'], ['lightWidth', 'width']];
for (const [id, key] of LIGHT_INPUTS) {
  document.getElementById(id).addEventListener('input', e => setLight(key, key === 'color' ? e.target.value : +e.target.value));
}
document.getElementById('btnLight').addEventListener('click', () => setLight('on', !state.lights.on));

function updateFx(dt) {
  const B = CONFIG.bubbles;
  if (B.enabled && !REDUCED && Math.random() < B.rate * dt) {
    state.bubbles.push({ x: B.x + rand(-4, 4), y: groundY('front', B.x) - 6, r: rand(1.6, 4.6), ph: rand(0, 6), vy: rand(70, 130) });
  }
  for (let i = state.bubbles.length - 1; i >= 0; i--) {
    const b = state.bubbles[i];
    b.y -= b.vy * dt;
    b.x += Math.sin(b.ph + b.y * 0.03) * 14 * dt;
    b.r += dt * 0.25;
    if (b.y < 16) state.bubbles.splice(i, 1);
  }
  for (let i = state.crumbs.length - 1; i >= 0; i--) {
    const c = state.crumbs[i];
    c.age += dt;
    if (c.age >= c.life) { state.crumbs.splice(i, 1); continue; }
    c.vx *= 1 - Math.min(1, dt * 1.2); c.vy += 28 * dt;
    c.x += c.vx * dt; c.y += c.vy * dt;
  }
  for (const m of REDUCED ? [] : state.motes) {
    m.x += m.vx * dt; m.y += m.vy * dt;
    if (m.x < -5) m.x = W + 5; if (m.x > W + 5) m.x = -5;
    if (m.y < -5) m.y = H + 5; if (m.y > H + 5) m.y = -5;
  }
}

function initMotes() {
  state.motes = [];
  for (let i = 0; i < CONFIG.motes.count; i++) {
    state.motes.push({ x: rand(0, W), y: rand(0, H), r: rand(0.6, 1.8), vx: rand(-6, 6), vy: rand(-3, 3), a: rand(0.12, 0.4) });
  }
}

const fxG = ctxs.fx;
let vignette, glare;
function buildFxGradients() {
  vignette = fxG.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, W * 0.72);
  vignette.addColorStop(0, 'rgba(0,10,20,0)');
  vignette.addColorStop(1, 'rgba(0,10,20,0.38)');
  glare = fxG.createLinearGradient(0, 0, W * 0.3, 0);
  glare.addColorStop(0, 'rgba(255,255,255,0)');
  glare.addColorStop(0.5, 'rgba(255,255,255,0.07)');
  glare.addColorStop(1, 'rgba(255,255,255,0)');
}
buildFxGradients();

function renderFx(now) {
  const g = fxG;
  g.setTransform(RS, 0, 0, RS, 0, 0);
  g.clearRect(0, 0, W, H);

  for (const m of state.motes) {
    g.fillStyle = `rgba(255,255,255,${m.a})`;
    g.beginPath(); g.arc(m.x, m.y, m.r, 0, TAU); g.fill();
  }

  if (CONFIG.bubbles.enabled) {
    const bx = CONFIG.bubbles.x, by = groundY('front', bx) - 2;
    g.fillStyle = '#6d7680';
    g.beginPath(); g.ellipse(bx, by, 9, 4, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.25)';
    g.beginPath(); g.ellipse(bx - 2, by - 1.4, 4, 1.4, 0, 0, TAU); g.fill();
  }
  for (const b of state.bubbles) {
    g.fillStyle = 'rgba(255,255,255,0.10)';
    g.strokeStyle = 'rgba(255,255,255,0.55)';
    g.lineWidth = 1;
    g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.7)';
    g.beginPath(); g.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, Math.max(0.6, b.r * 0.2), 0, TAU); g.fill();
  }

  for (const c of state.crumbs) {
    g.globalAlpha = Math.min(1, (1 - c.age / c.life) * 1.6) * 0.9;
    g.fillStyle = c.c;
    g.beginPath(); g.arc(c.x, c.y, c.r, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;

  g.fillStyle = 'rgba(255,255,255,0.2)';
  g.beginPath();
  g.moveTo(0, 0);
  for (let x = 0; x <= W; x += 20) g.lineTo(x, 9 + Math.sin(x * 0.03 + now * 0.002) * 2.5);
  g.lineTo(W, 0);
  g.closePath();
  g.fill();

  g.fillStyle = glare;
  g.beginPath(); g.moveTo(70, 0); g.lineTo(70 + W * 0.3, 0); g.lineTo(W * 0.3 - 180, H); g.lineTo(-180, H); g.closePath(); g.fill();
  g.fillStyle = vignette;
  g.fillRect(0, 0, W, H);

  const sel = state.selected;
  if (sel && sel.type) {
    const k = sel.size * dScale(sel);
    g.strokeStyle = 'rgba(255,255,255,0.9)';
    g.lineWidth = 1.5;
    g.setLineDash([5, 4]);
    g.beginPath();
    if (sel.type === 'fish') g.ellipse(sel.x, sel.y, 32 * k, 18 * k, 0, 0, TAU);
    else if (sel.type === 'axolotl') g.ellipse(sel.x, sel.y - 12 * k, 66 * k, 26 * k, 0, 0, TAU);
    else g.ellipse(sel.x, sel.y - 10 * k, 34 * k, 22 * k, 0, 0, TAU);
    g.stroke();
    g.setLineDash([]);
  } else if (sel && !sel.toy) {
    const x = sel.x - sel.hw - 5, y = sel.y - sel.bh - 5, w = sel.hw * 2 + 10, h = sel.bh + sel.bb + 10;
    g.strokeStyle = 'rgba(255,255,255,0.9)';
    g.lineWidth = 1.5;
    g.setLineDash([6, 4]);
    g.strokeRect(x, y, w, h);
    g.setLineDash([]);
  }

  if (kb.on) {
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.setLineDash([]);
    g.beginPath(); g.arc(kb.x, kb.y, 14, 0, TAU); g.moveTo(kb.x - 22, kb.y); g.lineTo(kb.x + 22, kb.y); g.moveTo(kb.x, kb.y - 22); g.lineTo(kb.x, kb.y + 22); g.stroke();
  }
  const hv = state.hover;
  const spot = hv && !state.drag && (KINDS[state.tool] || state.tool === 'algae') && previewSpot(state.tool, hv.x, hv.y);
  if (hv && !state.drag && state.tool.startsWith('toy-')) window.toyScene.preview(g, state.tool.slice(4), hv.x, hv.y, state.size, now);
  if (spot) {
    const i = layerIndex(spot.layer), k = depthK(i);
    g.strokeStyle = spot.full ? '#ff6a5a' : 'rgba(255,255,255,0.85)';
    g.lineWidth = 1.5;
    g.setLineDash([4, 3]);
    g.beginPath(); g.ellipse(spot.x, spot.y, 18 * k, 5 * k, 0, 0, TAU); g.stroke();
    g.setLineDash([]);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.font = '13px sans-serif';
    g.fillText(layerLabel(spot.layer, i), spot.x + 24 * k, spot.y + 4);
  }
}

const $ = sel => document.querySelector(sel);

const TOOLS = [
  { id: 'move',   label: 'Sposta',     sub: 'trascina', cat: 'basic' },
  { id: 'erase',  label: 'Gomma',      sub: 'toglie',   cat: 'basic' },
  { id: 'food',   label: 'Cibo',       sub: 'pastiglie', cat: 'basic' },

  { id: 'rock',   label: 'Roccia',     sub: 'si impila',        cat: 'decor' },
  { id: 'pebble', label: 'Ciottolo',   sub: 'sasso di fiume',   cat: 'decor' },
  { id: 'ledge',  label: 'Lastra',     sub: 'ardesia in quota', cat: 'decor' },
  { id: 'cave',   label: 'Grotta',     sub: 'rifugio',          cat: 'decor' },
  { id: 'wood',   label: 'Legno',      sub: 'bonsai, spider, tronco', cat: 'decor' },

  { id: 'ribbon', label: 'Alga lunga', sub: 'Vallisneria', cat: 'plants', group: 'Sul fondo' },
  { id: 'grass',  label: 'Prato',      sub: 'Eleocharis',  cat: 'plants', group: 'Sul fondo' },
  { id: 'fern',   label: 'Felce',      sub: 'Microsorum',  cat: 'plants', group: 'Sul fondo' },
  { id: 'stem',   label: 'Stelo',      sub: 'Rotala',      cat: 'plants', group: 'Sul fondo' },
  { id: 'marimo', label: 'Marimo',     sub: 'Aegagropila', cat: 'plants', group: 'Sul fondo' },
  { id: 'moss',   label: 'Muschio',    sub: 'Taxiphyllum', cat: 'plants', group: 'Crescono da sole sulle rocce' },
  { id: 'algae',  label: 'Alghe',      sub: 'filamentose', cat: 'plants', group: 'Crescono da sole sulle rocce' },

  { id: 'fish-neon',    label: 'Neon',      sub: 'branco',    cat: 'fish' },
  { id: 'fish-rasbora', label: 'Rasbora',   sub: 'branco',    cat: 'fish' },
  { id: 'fish-oto',     label: 'Otocinclo', sub: 'brucaalghe', cat: 'fish' },
  { id: 'fish-scalare', label: 'Scalare', sub: 'elegante', cat: 'fish' },
  { id: 'fish-disco', label: 'Disco', sub: 'colorato', cat: 'fish' },
  { id: 'fish-guppy', label: 'Guppy', sub: 'branco', cat: 'fish' },
  { id: 'fish-betta', label: 'Betta', sub: 'a veli', cat: 'fish' },
  { id: 'fish-gurami', label: 'Gurami', sub: 'perlato', cat: 'fish' },
  { id: 'fish-ramirezi', label: 'Ramirezi', sub: 'ciclide nano', cat: 'fish' },
  { id: 'fish-platy', label: 'Platy', sub: 'branco', cat: 'fish' },
  { id: 'fish-barbo', label: 'Barbo', sub: 'tigre, branco', cat: 'fish' },
  { id: 'fish-corydoras', label: 'Corydoras', sub: 'sul fondo', cat: 'fish' },
  { id: 'fish-ancistrus', label: 'Ancistrus', sub: 'brucaalghe', cat: 'fish' },

  { id: 'shrimp',          label: 'Ciliegia',   sub: 'Neocaridina',      cat: 'shrimps' },
  { id: 'crit-amano',      label: 'Amano',      sub: 'mangia alghe',     cat: 'shrimps' },
  { id: 'crit-crystal',    label: 'Crystal',    sub: 'a fasce',          cat: 'shrimps' },
  { id: 'crit-filtratore', label: 'Filtratore', sub: 'a ventagli',       cat: 'shrimps' },
  { id: 'crit-cpo',        label: 'Arancio',    sub: 'gamberetto nano',  cat: 'shrimps' },

  { id: 'crit-vampiro:0',  label: 'Viola',      sub: 'granchio vampiro', cat: 'crabs' },
  { id: 'crit-vampiro:1',  label: 'Red devil',  sub: 'granchio vampiro', cat: 'crabs' },
  { id: 'crit-vampiro:2',  label: 'Blu',        sub: 'granchio vampiro', cat: 'crabs' },
  { id: 'crit-vampiro:3',  label: 'Arancio',    sub: 'granchio vampiro', cat: 'crabs' },

  { id: 'snail',           label: 'Neritina',   sub: 'lumaca',           cat: 'snails' },
  { id: 'crit-ampullaria', label: 'Ampullaria', sub: 'lumaca grande',    cat: 'snails' },

  { id: 'axolotl', label: 'Axolotl',   sub: 'Ambystoma',   cat: 'amphibians' },

  { id: 'toy-sub',     label: 'Sottomarino', sub: 'si immerge',  cat: 'toys' },
  { id: 'toy-chest',   label: 'Forziere',    sub: 'sul fondo',   cat: 'toys' },
  { id: 'toy-hoop',    label: 'Cerchio',     sub: 'per i pesci', cat: 'toys' },
  { id: 'toy-shell',   label: 'Ostrica',     sub: 'con perla',   cat: 'toys' },
  { id: 'toy-bait',    label: 'Sardine',     sub: 'banco che gira', cat: 'toys' },
  { id: 'toy-volcano', label: 'Vulcano',     sub: 'sul fondo',   cat: 'toys' },
  { id: 'toy-kaiju',   label: 'Kaiju',       sub: 'sul fondo',   cat: 'toys' },
];
const CATEGORIES = [
  { id: 'decor', label: 'Arredo', quick: [{ label: 'Arreda per me', fn: () => decorMix() }] },
  { id: 'plants', label: 'Piante', quick: [
    { label: 'Tutte le piante (mix)', fn: () => plantMix() },
    { label: 'Muschio e alghe su tutte le rocce', fn: () => growAllRocks() },
  ] },
  { id: 'fish', label: 'Pesci', quick: [{ label: 'Un branco di ogni specie', fn: () => fishMix() }] },
  { id: 'shrimps', label: 'Gamberi', quick: [{ label: 'Gruppo misto di invertebrati', fn: () => invertMix() }] },
  { id: 'crabs', label: 'Granchi', quick: [] },
  { id: 'snails', label: 'Lumache', quick: [] },
  { id: 'amphibians', label: 'Anfibi', quick: [] },
  { id: 'toys', label: 'Giochi', quick: [] },
];
const HINTS = {
  move:   'Trascina rocce, piante, gamberi e lumache. Clicca un elemento per selezionarlo: trascinandolo in alto va dietro, in basso viene avanti, Canc lo elimina. Lastre: dalle colonne si spostano, dal piano in alto si regola l\'altezza.',
  erase:  'Clicca un elemento, un gambero o una lumaca per toglierlo.',
  food:   'Cade nel livello scelto: gli animali la cercano anche negli altri livelli, su rocce e lastre.',
  rock:   'Clicca sopra a una roccia o a una lastra per impilare.',
  pebble: 'Trascina per spargere ciottoli.',
  ledge:  'Clicca o trascina a qualsiasi altezza: la lastra resta nel livello scelto (pulsanti in alto a sinistra o tasti 1-7). I sostegni arrivano da soli fino al fondo. Con Sposta: trascina le colonne per spostarla (su va dietro, giù viene avanti), il piano in alto per l\'altezza.',
  cave:   'Dall\'apertura i gamberi entrano e spariscono dietro la roccia. Sulla cupola cresce il muschio.',
  wood:   'Legno rigido: ad arco (bonsai), spiderwood ramificato o tronco con radici. Il modello esce a caso.',
  float:  'Si posa sempre in superficie; le radici pendono nell\'acqua.',
  ribbon: 'Ogni foglia ha una lunghezza diversa.',
  grass:  'Trascina per dipingere un prato.',
  fern:   'Felce a foglie larghe.',
  stem:   'Steli con foglie a coppie, di colori diversi.',
  moss:   'Clicca su una roccia, grotta o lastra: il muschio cresce e si espande. Altrove forma un cuscino.',
  algae:  'Clicca su una roccia. Gamberi e lumache la brucano.',
  marimo: 'Palla di alga, adorata dai gamberi.',
  shrimp: 'Il livello segue l\'altezza del clic; cade sulla superficie sotto. Poi si sposta tra i livelli da solo.',
  axolotl: 'Cade e atterra sulla superficie sotto. Cammina sul fondo, nuota e ogni tanto sale a prendere aria. Ogni axolotl ha colori, branchie e disegno diversi.',
  'fish-neon':    'Un neon per clic. Mettine diversi: nuotano in branco.',
  'fish-rasbora': 'Una rasbora per clic. Mettine diverse: nuotano in branco.',
  'fish-oto':     'L\'otocinclo bruca le alghe sulle rocce, in qualsiasi livello.',
  'fish-scalare': 'Scalare: alto e lento, nuota a mezz\'acqua.',
  'fish-disco': 'Il disco: tondo, grande e tranquillo.',
  'fish-guppy': 'Guppy: piccolo, vivace, coda a ventaglio.',
  'fish-betta': 'Il betta nuota piano, con pinne a velo.',
  'fish-gurami': 'Gurami perla: punteggiato, con lunghi filamenti.',
  'fish-ramirezi': 'Ramirezi: un piccolo ciclide che vive verso il fondo.',
  'fish-platy': 'Platy: robusto e socievole.',
  'fish-barbo': 'Barbo tigre: veloce, nuota in branco.',
  'fish-corydoras': 'Corydoras: resta sul fondo.',
  'fish-ancistrus': 'L\'ancistrus bruca le alghe sulle rocce.',
  'crit-vampiro:0': 'Granchio vampiro: ogni clic ne mette uno. Cammina di lato e sale sulle rocce basse.',
  'crit-vampiro:1': 'Granchio vampiro: ogni clic ne mette uno. Cammina di lato e sale sulle rocce basse.',
  'crit-vampiro:2': 'Granchio vampiro: ogni clic ne mette uno. Cammina di lato e sale sulle rocce basse.',
  'crit-vampiro:3': 'Granchio vampiro: ogni clic ne mette uno. Cammina di lato e sale sulle rocce basse.',
  'crit-amano': 'Gambero Amano: grande, trasparente, gran mangiatore di alghe.',
  'crit-crystal': 'Crystal: piccolo, a fasce bianche.',
  'crit-filtratore': 'Gambero filtratore: apre i ventagli e cattura il cibo dall\'acqua.',
  'crit-cpo': 'Gamberetto di fiume nano: arancione, con le chele.',
  'crit-ampullaria': 'Ampullaria: una lumaca grande con i tentacoli lunghi.',
  snail:  'Il livello segue l\'altezza del clic, mangia alghe e cibo e striscia lentamente in diagonale verso gli altri livelli.',
};
const ITEM_NAMES = { rock: 'Roccia', pebble: 'Ciottolo', cave: 'Grotta', ledge: 'Lastra', wood: 'Legno', float: 'Pistia', ribbon: 'Alga lunga', grass: 'Prato', fern: 'Felce', stem: 'Stelo', moss: 'Muschio', marimo: 'Marimo' };
const PAINT_SPACING = { grass: 12, moss: 22, pebble: 20, algae: 26 };

function markTools() {
  document.querySelectorAll('.tool').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tool === state.tool)));
}
function selectTool(id) {
  state.tool = id;
  const t = TOOLS.find(x => x.id === id);
  if (t && t.cat !== 'basic' && state.cat !== t.cat) { state.cat = t.cat; renderCategory(); }
  markTools();
  fxCanvas.classList.toggle('grab', id === 'move');
  if (id !== 'move') { state.selected = null; refreshSelUI(); }
  sizeVisibility();
}

function toolButton(t) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'tool';
  b.dataset.tool = t.id;
  b.title = t.label + ' - ' + t.sub;
  b.innerHTML = `<span class="name">${t.label}</span><span class="sub">${t.sub}</span>`;
  b.addEventListener('click', () => selectTool(t.id));
  if (t.cat !== 'basic') miniatura(b, t.id);
  return b;
}

const miniature = {};
function miniatura(button, id) {
  const c = document.createElement('canvas');
  c.width = 144; c.height = 84; c.setAttribute('aria-hidden', 'true');
  button.prepend(c);
  requestAnimationFrame(() => {
    if (!miniature[id]) {
      const m = id.match(/^(fish|crit)-([^:]+)/), type = m ? (m[1] === 'fish' ? 'fish' : 'critter') : id;
      const big = document.createElement('canvas'); big.width = big.height = 480;
      const g = big.getContext('2d', { willReadFrequently: true });
      if (m || ANIMALS[type]) {
        const { s } = makePortraitObject({ type, sp: m?.[2] });
        g.translate(240, 240); g.scale(3 / Math.max(1, s.size || 1), 3 / Math.max(1, s.size || 1));
        ANIMALS[type].draw(g, s, performance.now());
      } else if (id.startsWith('toy-')) {
        g.translate(240, 320); g.scale(1.4, 1.4);
        window.toyScene.thumb(g, id.slice(4));
      } else {
        const algae = id === 'algae', kind = algae ? 'rock' : id;
        const it = makeItem(kind, 'mid', W / 2, 1, 424242);
        it.y = groundY('mid', it.x) - (kind === 'ledge' ? 60 : 0);
        if (algae) for (const u of [-26, 4, 34]) it.patches.push({ u, size: 0.9, kind: 'algae', seed: u * 977 });
        const z = 180 / Math.max(it.hw * 1.3, it.bh, 40);
        g.translate(240, KINDS[kind].floating ? 100 : 340); g.scale(z, z);
        KINDS[kind].drawBack?.(g, it, 0);
        KINDS[kind].draw(g, it, 0);
      }
      const d = g.getImageData(0, 0, 480, 480).data;
      let x0 = 480, y0 = 480, x1 = 0, y1 = 0;
      for (let y = 0; y < 480; y++) for (let x = 0; x < 480; x++) if (d[(y * 480 + x) * 4 + 3] > 60) {
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      if (x1 <= x0) return;
      miniature[id] = { big, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    }
    const { big, x0, y0, w, h } = miniature[id], k = Math.min(136 / w, 78 / h);
    c.getContext('2d').drawImage(big, x0, y0, w, h, (144 - w * k) / 2, (84 - h * k) / 2, w * k, h * k);
  });
}

function buildToolPalette() {
  const basic = $('#basicTools');
  basic.innerHTML = '';
  for (const t of TOOLS.filter(x => x.cat === 'basic')) basic.appendChild(toolButton(t));
  renderCategory();
}

const GROUPS = [
  { id: 'pesci', label: 'Pesci', cats: ['fish', 'squali', 'veloci', 'altri'] },
  { id: 'piante', label: 'Piante', cats: ['plants', 'reef'] },
  { id: 'arredo', label: 'Arredo', cats: ['decor'] },
  { id: 'altro', label: 'Altro', cats: null },
];
const groupOf = cat => (GROUPS.find(x => x.cats?.includes(cat)) || GROUPS[3]).id;
const groupCats = id => CATEGORIES.filter(c => groupOf(c.id) === id);
const groupTools = () => groupCats(groupOf(state.cat)).flatMap(c => TOOLS.filter(t => t.cat === c.id));

function renderCategory() {
  const active = groupOf(state.cat), tabs = $('#catTabs'), body = $('#catBody');
  const query = $('#cerca').value.trim().toLowerCase();
  tabs.innerHTML = ''; body.innerHTML = '';
  for (const gr of GROUPS) {
    const cats = groupCats(gr.id);
    if (!cats.length) continue;
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = gr.id === 'piante' && cats[0].id === 'reef' ? 'Reef' : gr.label;
    b.setAttribute('aria-pressed', String(!query && gr.id === active));
    b.addEventListener('click', () => { $('#cerca').value = ''; state.cat = cats[0].id; renderCategory(); });
    tabs.appendChild(b);
  }
  $('.panel').dataset.group = query ? '' : active;
  const cats = query ? CATEGORIES : groupCats(active);
  for (const c of cats) {
    const tools = TOOLS.filter(t => t.cat === c.id && (!query || (t.label + ' ' + t.sub + ' ' + c.label).toLowerCase().includes(query)));
    if (!tools.length) continue;
    if (cats.length > 1) { const h = document.createElement('div'); h.className = 'grouphead'; h.textContent = c.label; body.appendChild(h); }
    const grid = document.createElement('div');
    grid.className = 'tools';
    for (const t of tools) { const b = toolButton(t); b.classList.add('card'); grid.appendChild(b); }
    body.appendChild(grid);
  }
  if (!body.children.length) body.innerHTML = '<p class="vuoto">Nessun risultato in questo acquario.</p>';
  $('#btnTutti').hidden = !!query;
  $('#btnTutti').textContent = active === 'pesci' || active === 'piante' ? '+ Uno per specie' : '+ Uno per tipo';
  markTools();
}

function makeChips(sel, entries, isOn, onPick) {
  const el = $(sel);
  el.innerHTML = '';
  for (const e of entries) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (e.swatch ? '' : ' plain');
    b.innerHTML = (e.swatch ? `<i style="background:${e.swatch}"></i>` : '') + e.label;
    b.addEventListener('click', () => { onPick(e.id); refreshChips(); });
    b.dataset.id = e.id;
    b._on = () => isOn(e.id);
    el.appendChild(b);
  }
}
function refreshChips() {
  document.querySelectorAll('.chip').forEach(b => { if (b._on) b.setAttribute('aria-pressed', String(b._on())); });
}

function buildUI() {
  $('#cerca').addEventListener('input', renderCategory);
  buildToolPalette();

  const mainTabs = [...document.querySelectorAll('.tabs [role="tab"]')];
  const selectMainTab = tab => {
    mainTabs.forEach(x => { const on = x === tab; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; });
    document.querySelectorAll('.tabpanel').forEach(p => { p.hidden = p.id !== 'tab-' + tab.dataset.tab; });
    document.querySelector('.panel').dataset.tab = tab.dataset.tab;
  };
  mainTabs.forEach(tab => {
    const panel = $('#tab-' + tab.dataset.tab);
    tab.id = 'tabbtn-' + tab.dataset.tab;
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', () => selectMainTab(tab));
    tab.addEventListener('keydown', e => {
      const i = mainTabs.indexOf(tab), n = mainTabs.length;
      const next = e.key === 'ArrowRight' ? mainTabs[(i + 1) % n] : e.key === 'ArrowLeft' ? mainTabs[(i + n - 1) % n]
        : e.key === 'Home' ? mainTabs[0] : e.key === 'End' ? mainTabs[n - 1] : null;
      if (next) { e.preventDefault(); selectMainTab(next); next.focus(); }
    });
  });
  selectMainTab(mainTabs.find(t => t.getAttribute('aria-selected') === 'true') || mainTabs[0]);

  const sandEntries = Object.entries(CONFIG.sand.presets).map(([id, p]) => ({ id, label: p.label, swatch: p.base }));
  const waterEntries = Object.entries(CONFIG.water.presets).map(([id, p]) => ({ id, label: p.label, swatch: `linear-gradient(${p.top}, ${p.bottom})` }));
  sandEntries.push({ id: 'custom', label: 'Personalizzata', swatch: 'conic-gradient(#e6d6ac, #8a5a3c, #444, #e6d6ac)' });
  waterEntries.push({ id: 'custom', label: 'Personalizzata', swatch: 'conic-gradient(#2b8a96, #2253a0, #8f7c3d, #2b8a96)' });
  let lookFrame = 0;
  const redraw = () => { if (!lookFrame) lookFrame = requestAnimationFrame(() => { lookFrame = 0; tintCache.clear(); rebuildSand(); }); };
  for (const [id, key, chip] of [['waterInt', 'waterInt'], ['sandLight', 'sandLight'], ['waterHex', 'waterHex', 'water'], ['sandHex', 'sandHex', 'sand']]) {
    $('#' + id).addEventListener('input', e => {
      state[key] = chip ? e.target.value : +e.target.value;
      if (chip) { state[chip] = 'custom'; refreshChips(); }
      redraw();
    });
  }
  syncLookUI();
  makeChips('#sandChips', sandEntries, id => state.sand === id, id => { state.sand = id; rebuildSand(); });
  makeChips('#waterChips', waterEntries, id => state.water === id, id => { state.water = id; tintCache.clear(); rebuildSand(); });
  const backEntries = Object.entries(CONFIG.backdrop.presets).map(([id, p]) => ({ id, label: p.label, swatch: p.swatch }));
  makeChips('#backdropChips', backEntries, id => state.backdrop === id, id => { state.backdrop = id; rebuildBackdrop(); });
  makeChips('#speedChips', [1, 3, 8].map(n => ({ id: n, label: 'x' + n })), id => state.speed === id, id => { state.speed = id; });
  makeChips('#breedChips', [{ id: 'on', label: 'Attiva' }, { id: 'off', label: 'In pausa' }], id => (id === 'on') === state.breeding, id => { state.breeding = id === 'on'; });
  refreshChips();

  buildLimits();
  buildLayerUI();
  $('#layerCount').addEventListener('input', e => { applyLayerCount(+e.target.value); say('Livelli: ' + state.layerCount, 1500); });
  $('#size').addEventListener('pointerdown', () => { if (state.selected && !state.selected.type) pushUndo(); });
  $('#size').addEventListener('input', e => {
    state.size = parseFloat(e.target.value);
    $('#sizeOut').textContent = state.size.toFixed(1) + 'x';
    if (state.selected?.toy) window.toyScene.setSize(state.selected.toy, state.size);
    else if (state.selected && !state.selected.type && state.tool === 'move') editSelected((snap, all) => { markFree(all, state.selected); snap.size = state.size; });
  });

  $('#btnReady').addEventListener('click', readyTank);
  $('#zoom').addEventListener('input', e => setZoom(parseFloat(e.target.value)));
  $('#zoomIn').addEventListener('click', () => setZoom(state.zoom + 0.1));
  $('#zoomOut').addEventListener('click', () => setZoom(state.zoom - 0.1));
  refreshZoomUI();
  $('#btnClearAnimals').addEventListener('click', () => { pushUndo(true); clearAnimals(); say('Animali rimossi (Annulla li riporta)'); });
  $('#btnPause').addEventListener('click', togglePause);
  $('#btnRandom').addEventListener('click', () => { pushUndo(); randomScape(); });
  $('#btnUndo').addEventListener('click', undo);
  $('#btnClear').addEventListener('click', () => { pushUndo(); restoreItems([]); state.selected = null; refreshSelUI(); });
  $('#btnDelete').addEventListener('click', deleteSelected);
  $('#btnFeed').addEventListener('click', () => { for (let i = 0; i < 8; i++) dropFood(W / 2 + rand(-340, 340), randomDepth()); });
  document.querySelectorAll('[data-pick]').forEach(btn => btn.addEventListener('click', () => {
    pickForPlacing(TOOLS.find(t => t.cat === btn.dataset.pick).id);
  }));

  window.addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { if (typing) return; e.preventDefault(); undo(); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && state.selected && !typing && $('#book').hidden) { e.preventDefault(); deleteSelected(); }
    else if ((e.key === 'p' || e.key === 'P') && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) togglePause();
    else if (e.key === 'Escape') { state.selected = null; refreshSelUI(); }
  });
  selectTool(state.tool);
}

function togglePause() {
  state.paused = !state.paused;
  $('#btnPause').setAttribute('aria-pressed', String(state.paused));
  $('#btnPause').textContent = state.paused ? 'Riprendi' : 'Pausa';
  say(state.paused ? 'In pausa (P per riprendere)' : 'Si riparte', 1500);
}

function sizeVisibility() {
  const s = state.selected;
  $('.sizerow').hidden = s ? !!s.type : !(KINDS[state.tool] || state.tool.startsWith('toy-'));
}
function refreshSelUI() {
  const s = state.selected;
  sizeVisibility();
  if (s?.toy) {
    $('#selRow').hidden = false; $('#size').disabled = false;
    $('#selName').textContent = TOOLS.find(t => t.id === 'toy-' + s.toy.type).label;
    $('#selInfo').textContent = '';
    $('#size').value = s.toy.s || 1; $('#sizeOut').textContent = (s.toy.s || 1).toFixed(1) + 'x';
    return;
  }
  $('#selRow').hidden = !s;
  $('#size').disabled = !!(s && s.type);
  if (s) {
    const layer = s.type ? animalLayer(s) : s.layer;
    $('#selName').textContent = s.type ? animalName(s) : (ITEM_NAMES[s.kind] || s.kind);
    $('#selInfo').textContent = s.type ? describeAnimal(s) : '';
    syncLayerUI(layer);
    if (!s.type) { $('#size').value = s.size; $('#sizeOut').textContent = s.size.toFixed(1) + 'x'; }
  } else {
    syncLayerUI(state.layer);
    $('#size').value = state.size;
    $('#sizeOut').textContent = state.size.toFixed(1) + 'x';
  }
}

const POP_ROWS = [
  { type: 'shrimp', label: 'Gamberi' }, { type: 'fish', label: 'Pesci' },
  { type: 'snail', label: 'Lumache' }, { type: 'axolotl', label: 'Axolotl' },
  { type: 'critter', label: 'Altri' },
];
function buildLimits() {
  const el = $('#limits');
  el.innerHTML = '';
  for (const r of POP_ROWS) {
    const row = document.createElement('div');
    row.className = 'lim';
    row.dataset.type = r.type;
    row.innerHTML = `<span class="n">${r.label}</span><div class="bar"><i></i></div><span class="c">0</span>` +
      `<label class="max">max <input type="number" min="0" max="999" step="1" aria-label="Limite ${r.label}"></label>`;
    const inp = row.querySelector('input');
    inp.addEventListener('change', () => {
      const v = clamp(parseInt(inp.value, 10) || 0, 0, 999);
      inp.value = v;
      CONFIG[r.type].max = v;
      refreshStats();
    });
    el.appendChild(row);
  }
  refreshLimitInputs();
}
function refreshLimitInputs() {
  document.querySelectorAll('.lim').forEach(row => { row.querySelector('input').value = maxOf(row.dataset.type); });
}
function pickForPlacing(toolId) {
  document.querySelector('.tabs [data-tab="build"]').click();
  state.selected = null;
  refreshSelUI();
  selectTool(toolId);
  const t = TOOLS.find(x => x.id === toolId);
  say(`${t.cat === 'crabs' ? 'Granchio ' : ''}${t.label}: clicca nella vasca, uno per clic`, 3500);
}
function canAdd(type) {
  if (hasRoom(type)) return true;
  const label = POP_ROWS.find(r => r.type === type).label;
  if (countOf(type) < maxOf(type)) { say(`Troppi animali in vasca (massimo ${CONFIG.limits.totalAnimals} in totale).`); return false; }
  say(`Limite raggiunto: ${label} ${maxOf(type)}. Puoi alzarlo nella scheda Vita.`);
  return false;
}

let statTimer = 0;
function refreshStats() {
  const all = allAnimals();
  let adults = 0, gravid = 0, algae = 0, moss = 0;
  const perLayer = new Array(LAYERS.length).fill(0);
  for (const a of all) { if (isAdult(a)) adults++; if (a.gravid > 0) gravid++; perLayer[Math.round(clamp(a.depth, 0, TOP))]++; }
  for (const o of state.items) for (const p of o.patches) if (p.kind === 'algae') algae++; else moss++;
  $('#count').textContent = `${all.length} animali`;

  for (const r of POP_ROWS) {
    const n = countOf(r.type), m = maxOf(r.type), row = document.querySelector(`.lim[data-type="${r.type}"]`);
    if (!row) continue;
    row.classList.toggle('full', n >= m);
    row.querySelector('.bar i').style.width = (m > 0 ? Math.min(100, n / m * 100) : 100) + '%';
    row.querySelector('.c').textContent = n;
  }
  $('#stats').innerHTML =
    `<span>Adulti / piccoli</span><b>${adults} / ${all.length - adults}</b>` +
    `<span>Gravide o con uova</span><b>${gravid}</b>` +
    `<span>Alghe / muschio sulle rocce</span><b>${algae} / ${moss}</b>` +
    `<span>Per livello (dietro -> davanti)</span><b>${perLayer.join(' / ')}</b>`;
  if (state.selected && state.selected.type) $('#selInfo').textContent = describeAnimal(state.selected);
  refreshBook();
}

let statusTimer;
function say(msg, ms = 2400) {
  $('#status').textContent = msg;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { $('#status').textContent = ''; }, ms);
}

const undoStack = [];
const snapshot = () => state.items.map(i => ({
  kind: i.kind, layer: i.layer, x: i.x, y: i.y, size: i.size, seed: i.seed,
  patches: i.patches.map(p => ({ ...p })),
}));
function restoreItems(list) {
  list = list.filter(d => KINDS[d.kind]);
  const old = state.items.slice(), pool = new Map();
  for (const o of old) { const k = o.kind + '|' + o.seed + '|' + o.layer; if (!pool.has(k)) pool.set(k, []); pool.get(k).push(o); }
  state.items.length = 0;
  const remap = new Map();
  bulkItems = true;
  try {
    for (const d of list) {
      const it = addItem(d.kind, d.layer, d.x, d.size, d.seed, d.y, d.patches);
      const o = it && (pool.get(d.kind + '|' + d.seed + '|' + d.layer) || []).shift();
      if (!o) continue;
      remap.set(o, it);
      if (o.size === it.size) for (const k of Object.keys(o)) if (k[0] === '_') it[k] = o[k];
    }
  } finally { bulkItems = false; }
  const built = state.items.slice();
  state.items.length = 0;
  built.forEach((it, i) => {
    if (list[i].free) return;
    if (!KINDS[it.kind].floating) it.y = list[i].y;
    state.items.push(it);
  });
  built.map((it, i) => i).filter(i => list[i].free).sort((a, b) => list[b].y - list[a].y).forEach(i => {
    const it = built[i];
    it.y = placeY(it.kind, it.layer, it.x, list[i].y - (KINDS[it.kind].freeY ? 0 : 2), it);
    state.items.push(it);
  });
  state.items.length = 0;
  state.items.push(...built);
  const to = o => remap.get(o) || o;
  for (const s of allAnimals()) {
    if (s.ref && remap.has(s.ref)) s.ref = to(s.ref);
    if (s.cave && remap.has(s.cave)) s.cave = to(s.cave);
    if (s.hide && remap.has(s.hide)) s.hide = to(s.hide);
    if (s.algae && remap.has(s.algae.o)) s.algae.o = to(s.algae.o);
  }
  for (const f of state.foods) if (f.ref && remap.has(f.ref)) f.ref = to(f.ref);
  if (state.selected && !state.selected.type && remap.has(state.selected)) state.selected = to(state.selected);
  for (const o of old) o.alive = false;
  for (const it of remap.values()) it.alive = true;
}
const animalData = a => {
  const data = { type: a.type, x: a.x, y: a.y, sp: a.sp, depth: a.depth, genes: a.genes, sex: a.sex, age: a.age, gravid: a.gravid, sire: a.sire };
  if (a.type === 'fish') data.spId = CONFIG.fish.species[a.sp].id;
  if (a.type === 'critter') data.spId = CONFIG.critter.species[a.sp].id;
  if (a.type === 'shrimp') {
    const M = CONFIG.shrimp.morphs, withIds = g => g && { ...g, m1Id: M[g.m1]?.id, m2Id: M[g.m2]?.id };
    data.genes = withIds(a.genes); data.sire = withIds(a.sire);
  }
  return data;
};
const animalSnapshot = () => JSON.parse(JSON.stringify(allAnimals().map(animalData)));
function restoreAnimals(list, legacy) {
  for (const A of Object.values(ANIMALS)) A.list().length = 0;
  state.foods.length = 0;
  const idx = id => CONFIG.shrimp.morphs.findIndex(m => m.id === id);
  const fixIds = g => { if (!g) return g; const r = { ...g }; if (r.m1Id !== undefined && idx(r.m1Id) >= 0) r.m1 = idx(r.m1Id); if (r.m2Id !== undefined && idx(r.m2Id) >= 0) r.m2 = idx(r.m2Id); return r; };
  for (let a of list || []) {
    if (a.spId !== undefined) a = { ...a, sp: a.type === 'fish' ? fishIndex(a.spId) : critterIndex(a.spId) };
    if (!ANIMALS[a.type] || (a.type === 'fish' && !CONFIG.fish.species[a.sp]) || (a.type === 'critter' && !CONFIG.critter.species[a.sp])) continue;
    const old = a.type === 'shrimp' && legacy;
    const data = a.type === 'shrimp' ? { ...a, genes: old ? upgradeGenes(a.genes) : fixIds(a.genes) } : a;
    const n = ANIMALS[a.type].restore(data);
    n.gravid = a.gravid || 0; n.sire = (old ? upgradeGenes(a.sire) : a.type === 'shrimp' ? fixIds(a.sire) : a.sire) || null;
  }
}
function pushUndo(withAnimals = false) {
  undoStack.push({ items: snapshot(), animals: withAnimals ? animalSnapshot() : null, toys: window.toyScene?.snapshot() });
  if (undoStack.length > 40) undoStack.shift();
}
function undo() {
  const e = undoStack.pop();
  if (!e) { say('Niente da annullare'); return; }
  if (e.aggiunti) {
    for (const a of e.aggiunti) { const list = ANIMALS[a.type].list(), i = list.indexOf(a); if (i >= 0) list.splice(i, 1); }
    state.selected = null;
    refreshSelUI();
    return;
  }
  restoreItems(e.items);
  if (e.toys) window.toyScene.restore(e.toys);
  if (e.animals) restoreAnimals(e.animals, false);
  state.selected = null;
  refreshSelUI();
}
function markFree(snap, root) {
  for (const o of [root, ...collectPassengers(root).items]) snap[state.items.indexOf(o)].free = true;
}
function editSelected(fn) {
  const idx = state.items.indexOf(state.selected);
  if (idx < 0) return;
  const snap = snapshot();
  fn(snap[idx], snap);
  restoreItems(snap);
  state.selected = state.items[idx];
}
function deleteSelected() {
  const sel = state.selected;
  if (sel?.toy) { pushUndo(); window.toyScene.remove(sel.toy); state.selected = null; refreshSelUI(); return; }
  if (sel && sel.type) {
    pushUndo(true);
    const list = ANIMALS[sel.type].list();
    list.splice(list.indexOf(sel), 1);
    state.selected = null;
    refreshSelUI();
    return;
  }
  const idx = state.items.indexOf(state.selected);
  if (idx < 0) return;
  pushUndo();
  const snap = snapshot();
  markFree(snap, sel);
  snap.splice(idx, 1);
  restoreItems(snap);
  state.selected = null;
  refreshSelUI();
}

const SAVE_KEY = 'aquarium-shrimp-v3';
const OLD_MORPHS = ['redCherry', 'orangeSakura', 'yellow', 'blueDream', 'greenJade', 'blackRose'];
const fromOldMorph = i => Math.max(0, CONFIG.shrimp.morphs.findIndex(m => m.id === OLD_MORPHS[i]));
function upgradeGenes(g) { return g && { ...g, m1: fromOldMorph(g.m1), m2: fromOldMorph(g.m2) }; }
let saveLocked = false;
function save() {
  if (saveLocked) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      v: 3, layerCount: state.layerCount, waterInt: state.waterInt, sandLight: state.sandLight, waterHex: state.waterHex, sandHex: state.sandHex, sand: state.sand, lights: state.lights, water: state.water, backdrop: state.backdrop, items: snapshot(),
      breeding: state.breeding, zoom: state.zoom,
      limits: Object.fromEntries(POP_ROWS.map(r => [r.type, maxOf(r.type)])),
      animals: allAnimals().map(animalData),
    }));
    const now = new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
    $('#saveInfo').textContent = `Salvataggio automatico: ultimo alle ${now}.`;
  } catch (e) { $('#saveInfo').textContent = 'Salvataggio automatico non disponibile in questo browser.'; }
}
function startAutosave() {
  setInterval(save, Math.max(0.25, CONFIG.autosave.everyMinutes) * 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') save(); });
  window.addEventListener('pagehide', save);
  window.addEventListener('storage', e => {
    if (e.key !== SAVE_KEY || e.newValue === null || saveLocked) return;
    saveLocked = true;
    $('#saveInfo').textContent = 'Acquario modificato in un\'altra scheda: qui il salvataggio è sospeso. Ricarica per riprendere.';
    say('Questo acquario e\' stato salvato da un\'altra scheda: qui il salvataggio è sospeso. Ricarica la pagina.', 9000);
  });
}
// SALVA e ESCI: salva e chiede a wallpaper_html.py di spegnere l'acquario
$('#btnEsci').addEventListener('click', async () => {
  save();
  try {
    const r = await fetch('/quit', { method: 'POST', headers: { 'X-Gazparium': 'quit' } });
    if (!r.ok) throw new Error(r.status);
  } catch (e) { say('Acquario salvato. Per uscire chiudi la finestra.', 6000); }
});
function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const d = JSON.parse(raw);
    if (typeof d.zoom === 'number') applyZoom(d.zoom);
    if (d.layerCount) applyLayerCount(d.layerCount);
    if (CONFIG.sand.presets[d.sand] || d.sand === 'custom') state.sand = d.sand;
    if (CONFIG.water.presets[d.water] || d.water === 'custom') state.water = d.water;
    for (const k of ['waterInt', 'sandLight', 'waterHex', 'sandHex']) if (d[k] !== undefined) state[k] = d[k];
    syncLookUI();
    Object.assign(state.lights, d.lights);
    syncLightUI();
    if (CONFIG.backdrop.presets[d.backdrop]) state.backdrop = d.backdrop;
    tintCache.clear();
    rebuildSand();
    if (typeof d.breeding === 'boolean') state.breeding = d.breeding;
    refreshChips();
    restoreItems(d.items || []);
    state.selected = null;
    for (const [type, v] of Object.entries(d.limits || {})) if (CONFIG[type] && Number.isFinite(v)) CONFIG[type].max = clamp(v, 0, 999);
    refreshLimitInputs();
    restoreAnimals(d.animals, !(d.v >= 2));
    refreshSelUI();
    return true;
  } catch (e) {
    console.warn('Salvataggio non leggibile', e);
    try { if (raw) localStorage.setItem(SAVE_KEY + '-backup', raw); } catch (_) {   }
    for (const A of Object.values(ANIMALS)) A.list().length = 0;
    return false;
  }
}

function seedPatches(o) {
  if (!o.grows) return;
  for (let i = 0, n = 1 + Math.floor(Math.random() * 3); i < n; i++) addPatch(o, 'moss', null, rand(0.3, 1));
  for (let i = 0, n = Math.floor(Math.random() * 3); i < n; i++) addPatch(o, 'algae', null, rand(0.2, 0.7));
}

function randomScape() {
  for (const o of state.items) o.alive = false;
  state.items.length = 0;
  state.selected = null;
  refreshSelUI();
  const gm = x => groundY('mid', x);
  const S = W / CONFIG.tank.width;
  const rx = (lo, hi) => rand(lo * S, hi * S);

  const tx = rx(320, 1080);
  const dx = tx > W / 2;
  addItem('rock', 'mid', tx, rand(1.1, 1.5));
  addItem('ledge', 'mid', tx + rand(-30, 30), rand(1, 1.3), undefined, gm(tx) - rand(170, 220));
  addItem('ledge', 'mid', tx + rand(70, 140), rand(0.9, 1.2), undefined, gm(tx) - rand(330, 400));
  addItem('rock', 'mid', tx + rand(-50, 50), rand(0.6, 0.9), undefined, gm(tx) - 440);
  addItem('cave', 'mid', dx ? rx(140, tx / S - 250) : rx(tx / S + 280, 1260), rand(0.95, 1.25));
  if (Math.random() < 0.75) addItem('cave', 'mid', rand(150, W - 150), rand(0.9, 1.2));
  for (let i = 0, n = Math.round(3 * S); i < n; i++) addItem('rock', 'mid', rand(100, W - 100), rand(0.6, 1.3));
  for (let i = 0, n = Math.round(3 * S); i < n; i++) addItem('rock', bk(), rand(100, W - 100), rand(1.2, 2.2));
  if (Math.random() < 0.5) addItem('cave', bk(), rx(300, 1100), rand(1.5, 2));
  if (Math.random() < 0.6) addItem('wood', 'mid', rx(400, 1000), rand(0.9, 1.3));
  for (const o of state.items) seedPatches(o);

  const nCl = Math.max(3, Math.round(5 * S));
  for (const c of Array.from({ length: nCl }, (_, i) => (0.04 + 0.92 * (i + Math.random()) / nCl) * W)) {
    for (let i = 0, n = 3 + Math.floor(Math.random() * 3); i < n; i++)
      addItem(pick(['ribbon', 'stem', 'fern', 'ribbon', 'stem']), 'back', c + rand(-130, 130), rand(0.8, 1.4));
    for (let i = 0; i < 2; i++)
      addItem(pick(['stem', 'fern', 'ribbon', 'fern']), 'mid', c + rand(-120, 120), rand(0.7, 1.2));
    addItem('moss', 'mid', c + rand(-60, 60), rand(0.8, 1.3));
  }
  for (let x = rand(0, 40); x < W; x += rand(16, 30)) if (Math.random() < 0.5) addItem('grass', fr(), x, rand(0.6, 1.2));
  for (let i = 0, n = Math.round(10 * S); i < n; i++) addItem('pebble', fr(), rand(20, W - 20), rand(0.7, 1.4));
  for (let i = 0, n = Math.round(3 * S); i < n; i++) addItem('marimo', pick(['mid', 'front']), rand(60, W - 60), rand(0.8, 1.3));
  addItem('ribbon', fr(), rand(20, W - 20), rand(0.9, 1.2));
  addItem('ribbon', fr(), rand(20, W - 20), rand(0.9, 1.2));
}

const fxCanvas = document.getElementById('layer-fx');
function toTank(e) {
  const r = fxCanvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}

function hitCreature(x, y) {
  let best = null, bs = Infinity;
  for (const s of allAnimals()) {
    const k = s.size * dScale(s), d = Math.hypot(s.x - x, s.y - (s.type === 'fish' ? 0 : (s.type === 'axolotl' ? 13 : 9) * k) - y), lim = (s.type === 'axolotl' ? 50 : 22) * Math.max(k, 0.8);
    const score = d - s.depth * 6;
    if (d < lim && score < bs) { bs = score; best = s; }
  }
  return best;
}

function onPost(o, x, y) {
  return o.kind === 'ledge' && y > o.y + o.bb && [-0.3, 0.3].some(sx => {
    const cx = o.x + sx * o.w;
    return Math.abs(x - cx) <= 30 && y <= groundY(o.layer, cx) + 8;
  });
}

function hitItem(x, y) {
  for (const L of [...LAYERS].reverse()) {
    for (let i = state.items.length - 1; i >= 0; i--) {
      const o = state.items[i];
      if (o.layer !== L) continue;
      if (Math.abs(x - o.x) <= o.hw + 6 && y >= o.y - o.bh - 6 && y <= o.y + o.bb) return o;
    }
    const post = state.items.findLast(o => o.layer === L && onPost(o, x, y));
    if (post) return post;
  }
  return null;
}

function collectPassengers(root) {
  const items = [], seen = new Set([root]), queue = [root];
  while (queue.length) {
    const b = queue.shift();
    if (!b.p) continue;
    for (const o of state.items) {
      if (seen.has(o) || o.layer !== b.layer) continue;
      const t = topAt(b, o.x - b.x);
      if (t !== null && Math.abs(o.y - (b.y + t)) < 16) { seen.add(o); items.push(o); queue.push(o); }
    }
  }
  const creatures = [...state.shrimps, ...state.snails, ...state.critters].filter(s => seen.has(s.ref));
  return { items, creatures };
}

function findHost(x, y, layer = state.layer) {
  for (const pass of [0, 1]) {
    for (let i = state.items.length - 1; i >= 0; i--) {
      const o = state.items[i];
      if (!o.grows || (pass === 0) !== (o.layer === layer)) continue;
      const t = topAt(o, x - o.x);
      if (t === null) continue;
      if (y >= o.y + t - 26 && y <= o.y + 8) return { o, u: x - o.x };
    }
  }
  return null;
}

function erase(x, y) {
  const c = hitCreature(x, y);
  if (c) {
    pushUndo(true);
    const list = ANIMALS[c.type].list();
    list.splice(list.indexOf(c), 1);
    return;
  }
  let it = null, bs = Infinity;
  for (const o of state.items) {
    if (y < o.y - o.bh - 10 || y > o.y + o.bb + 8) continue;
    const d = Math.abs(o.x - x) - o.hw;
    if (d > 14) continue;
    const score = d + (o.layer === state.layer ? 0 : 60);
    if (score < bs) { bs = score; it = o; }
  }
  if (it) { state.selected = it; deleteSelected(); }
}

function applyTool(x, y, forced) {
  const prima = new Set(allAnimals());
  usaStrumento(x, y, forced);
  if (state.tool === 'erase') return;
  const nuovi = allAnimals().filter(a => !prima.has(a));
  if (nuovi.length) { undoStack.push({ aggiunti: nuovi }); if (undoStack.length > 40) undoStack.shift(); }
}

function usaStrumento(x, y, forced) {
  const tool = state.tool;
  if (tool.startsWith('toy-')) { pushUndo(); window.toyScene.add(tool.slice(4), x, y, state.size); return; }
  if (forced) setAutoLayer(forced);
  else if (tool !== 'erase' && tool !== 'float') {
    const s = surfaceLayer(x, y, !SAND_ONLY.has(tool));
    const swims = tool.startsWith('fish-'), animal = swims || tool.startsWith('crit-') || ['shrimp', 'snail', 'axolotl', 'food'].includes(tool);
    if (animal) setAutoLayer((!swims && s) || LAYERS[randomDepth()]);
    else setAutoLayer(itemLayer(tool, x, y));
  }
  if (tool === 'shrimp') { if (canAdd('shrimp')) addShrimp(x, Math.max(40, y), undefined, { depth: layerIndex(state.layer) }); }
  else if (tool === 'snail') { if (canAdd('snail')) addSnail(x, undefined, y, layerIndex(state.layer)); }
  else if (tool === 'axolotl') { if (canAdd('axolotl')) addAxolotl(x, Math.max(40, y), undefined, { depth: layerIndex(state.layer) }); }
  else if (tool.startsWith('crit-')) {
    if (!canAdd('critter')) return;
    const [id, color] = tool.slice(5).split(':'), sp = critterIndex(id);
    addCritter(x, Math.max(40, y), sp, layerIndex(state.layer), color === undefined ? undefined : { ...randomCritterGenes(sp), m1: +color });
  }
  else if (tool.startsWith('fish-')) { if (canAdd('fish')) addFish(x, y, fishIndex(tool.slice(5)), layerIndex(state.layer)); }
  else if (tool === 'food') dropFood(x, layerIndex(state.layer));
  else if (tool === 'erase') erase(x, y);
  else if (tool === 'moss' || tool === 'algae') {
    const host = findHost(x, y);
    if (host) addPatch(host.o, tool, host.u, 0.2);
    else if (tool === 'moss') addItem('moss', state.layer, x, state.size * rand(0.9, 1.1), undefined, y);
    else say('Clicca su una roccia, una grotta o una lastra');
  } else if (addItem(tool, state.layer, x, state.size * nextShape.k, nextShape.seed, y)) nextShape = newShape();
}

let pressed = false, lastPaint = null, activePointer = null;

function releaseHeld(c) {
  if (c.type === 'snail') { c.state = 'rest'; c.timer = 1; landCreature(c); }
  else if (c.type === 'critter') { c.state = 'drop'; c.vy = 0; }
  else if (c.type === 'fish') { c.vx = 0; c.vy = 0; c.vz = 0; pickFishTarget(c); }
  else { c.state = 'sink'; c.vx = 0; c.vy = 0; }
}
function selectAt(x, y) {
  const c = hitCreature(x, y);
  const toy = !c && window.toyScene.hit(x, y);
  state.selected = c || (toy ? { toy } : hitItem(x, y));
  refreshSelUI();
}

fxCanvas.addEventListener('contextmenu', e => e.preventDefault());
fxCanvas.addEventListener('pointerdown', e => {
  if (activePointer !== null) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  activePointer = e.pointerId;
  fxCanvas.setPointerCapture?.(e.pointerId);
  const p = toTank(e);
  pressed = true;
  lastPaint = p;

  if (state.tool === 'move') {
    const c = hitCreature(p.x, p.y);
    if (c) {
      c.state = 'held'; c.ref = null; c.cave = null; c.hide = null; c.target = null; c.algae = null;
      if (c.type !== 'fish') { c.depth = Math.round(clamp(c.depth, 0, TOP)); c.dTarget = c.depth; }
      state.selected = c;
      refreshSelUI();
      state.drag = { type: 'creature', obj: c, ox: c.x - p.x, oy: c.y - p.y };
      fxCanvas.classList.add('grabbing');
      return;
    }
    const o = hitItem(p.x, p.y);
    state.selected = o;
    refreshSelUI();
    if (o) {
      const { items, creatures } = collectPassengers(o);
      o.dragging = true;
      for (const q of items) q.dragging = true;
      const part = o.kind !== 'ledge' ? null : onPost(o, p.x, p.y) ? 'post' : 'top';
      const ground = groundY(o.layer, o.x);
      state.drag = { type: 'item', obj: o, ox: o.x - p.x, oy: o.y - p.y, start: p, moved: false, items, creatures,
        part, foot: ground, height: ground - o.y };
      fxCanvas.classList.add('grabbing');
    }
    return;
  }
  if (KINDS[state.tool] || state.tool === 'algae') pushUndo();
  applyTool(p.x, p.y);
});

fxCanvas.addEventListener('pointermove', e => {
  if (activePointer !== null && e.pointerId !== activePointer) return;
  const p = toTank(e);
  state.hover = p;
  const d = state.drag;
  if (d) {
    if (d.type === 'creature') {
      d.obj.x = clamp(p.x + d.ox, 30, W - 30);
      d.obj.y = clamp(p.y + d.oy, 20, H - 10);
      const s = d.obj.type !== 'fish' && surfaceLayer(d.obj.x, d.obj.y, true);
      if (s) { d.obj.depth = d.obj.dTarget = layerIndex(s); setAutoLayer(s); }
    } else {
      if (!d.moved && Math.hypot(p.x - d.start.x, p.y - d.start.y) < 6) return;
      if (!d.moved) pushUndo();
      d.moved = true;
      const o = d.obj, nx = d.part === 'top' ? o.x : clamp(p.x + d.ox, 20, W - 20);
      const def = KINDS[o.kind];
      let base = p.y + d.oy;
      let s = !def.floating && !def.freeY && (surfaceLayer(nx, base, !SAND_ONLY.has(o.kind), o.layer) || 'back');
      if (d.part === 'post') {
        const foot = d.foot + p.y - d.start.y;
        const gap = l => Math.abs(groundY(l, nx) - foot);
        const best = LAYERS.reduce((a, b) => gap(b) < gap(a) ? b : a);
        s = gap(o.layer) <= gap(best) + 5 ? o.layer : best;
        base = groundY(s, nx) - d.height;
      }
      if (s && s !== o.layer) {
        o.layer = s;
        for (const q of d.items) q.layer = s;
        for (const c of d.creatures) c.depth = c.dTarget = layerIndex(s);
        setAutoLayer(s);
      }
      const x = freeSpot({ kind: o.kind, layer: o.layer, hw: o.hw, bh: o.bh, x: nx }) ?? o.x;
      const ny = placeY(o.kind, o.layer, x, base, o);
      const dx = x - o.x, dy = ny - o.y;
      o.x = x; o.y = ny;
      for (const q of d.items) { q.x += dx; q.y += dy; }
      for (const s of d.creatures) { s.x += dx; s.y += dy; }
    }
    return;
  }
  if (!pressed) return;
  const spacing = PAINT_SPACING[state.tool];
  if (!spacing) return;
  for (let guard = 0; guard < 40 && Math.abs(p.x - lastPaint.x) >= spacing; guard++) {
    const dir = Math.sign(p.x - lastPaint.x), nx = lastPaint.x + dir * spacing;
    const t = (nx - lastPaint.x) / (p.x - lastPaint.x);
    lastPaint = { x: nx, y: lastPaint.y + (p.y - lastPaint.y) * t };
    applyTool(lastPaint.x, lastPaint.y);
  }
});

function endPointer(e) {
  if (e && activePointer !== null && e.pointerId !== undefined && e.pointerId !== activePointer) return;
  activePointer = null;
  pressed = false;
  const d = state.drag;
  if (d) {
    if (d.type === 'creature') releaseHeld(d.obj);
    else {
      d.obj.dragging = false;
      for (const q of d.items) q.dragging = false;
    }
    state.drag = null;
    fxCanvas.classList.remove('grabbing');
  }
}
fxCanvas.addEventListener('pointerup', endPointer);
fxCanvas.addEventListener('pointercancel', endPointer);
fxCanvas.addEventListener('lostpointercapture', endPointer);
fxCanvas.addEventListener('pointerleave', () => { if (activePointer === null) state.hover = null; });

const kb = { x: 700, y: 500, on: false };
fxCanvas.addEventListener('focus', () => { kb.x = clamp(kb.x, 30, W - 30); kb.y = clamp(kb.y, 30, H - 30); state.hover = { x: kb.x, y: kb.y }; });
fxCanvas.addEventListener('blur', () => { kb.on = false; });
fxCanvas.addEventListener('pointermove', () => { kb.on = false; });
fxCanvas.addEventListener('pointerdown', () => { kb.on = false; });
fxCanvas.addEventListener('keydown', e => {
  if (e.key.startsWith('Arrow') || e.key === 'Enter') kb.on = true;
  const step = e.shiftKey ? 100 : 25, mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
  if (mv) {
    e.preventDefault();
    kb.x = clamp(kb.x + mv[0], 20, W - 20); kb.y = clamp(kb.y + mv[1], 20, H - 20);
    state.hover = { x: kb.x, y: kb.y };
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    if (state.tool === 'move') selectAt(kb.x, kb.y);
    else { if (KINDS[state.tool] || state.tool === 'algae') pushUndo(); applyTool(kb.x, kb.y); }
  }
});

function removeAnimal(s) {
  const list = ANIMALS[s.type].list(), i = list.indexOf(s);
  if (i >= 0) list.splice(i, 1);
  if (state.selected === s) { state.selected = null; refreshSelUI(); }
}
let mortTick = 0;
function updateMortality(dt) {
  mortTick += dt;
  if (mortTick < 2) return;
  mortTick = 0;
  for (const type of Object.keys(ANIMALS)) {
    const L = CONFIG.mortality.lifespan[type];
    if (!L) continue;
    for (const s of ANIMALS[type].list().slice()) {
      if (s.state === 'held') continue;
      if (s.life === undefined) s.life = Math.max(rand(L[0], L[1]), s.age + rand(60, 600));
      if (s.age > s.life) removeAnimal(s);
    }
  }
}

function simulate(dt) {
  for (const s of state.shrimps) updateShrimp(s, dt);
  for (const s of state.snails) updateSnail(s, dt);
  for (const s of state.critters) updateCritter(s, dt);
  for (const s of state.fish) updateFish(s, dt);
  for (const s of state.axolotls) updateAxolotl(s, dt);
  updateFoods(dt);
  updateEcology(dt);
  if (CONFIG.mortality.enabled) updateMortality(dt);
  for (const s of allAnimals()) if (s.state === 'held' && !(state.drag && state.drag.obj === s)) releaseHeld(s);
}

let last = performance.now(), errorCount = 0;
let fpsBox, fpsFrames = 0, fpsSince = 0;
function countFps(now) {
  if (!fpsBox) {
    fpsBox = document.body.appendChild(document.createElement('div'));
    fpsBox.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99;padding:2px 8px;background:#000a;color:#fff;font:13px monospace';
    fpsSince = now;
  }
  fpsFrames++;
  if (now - fpsSince < 1000) return;
  fpsBox.textContent = Math.round(fpsFrames * 1000 / (now - fpsSince)) + ' FPS';
  fpsFrames = 0; fpsSince = now;
}
function frame(now) {
  requestAnimationFrame(frame);
  const raw = now - last;
  const dt = clamp(raw / 1000, 0, 0.05);
  last = now;
  try {
    if (!state.paused) {
      for (let i = 0; i < state.speed; i++) simulate(dt);
      updateFx(dt);
    }
    statTimer += dt;
    if (statTimer > 0.5) { statTimer = 0; refreshStats(); refreshZoomUI(); }

    drawWater(now);
    for (const L of LAYERS) renderLayer(L, now);
    renderFx(now);
  } catch (e) {
    console.error('Errore nel frame', e);
    if (++errorCount === 3) say('Errore interno: se la vasca si comporta in modo strano ricarica la pagina (il salvataggio e\' al sicuro).', 8000);
  }
  if (CONFIG.render.showFps) countFps(now);
}

window.marineRegister?.();
buildUI();
buildBook();
fitTank();
initMotes();
if (!load()) { randomScape(); populateDefault(); }
startAutosave();
window.marineStart?.();
refreshStats();
try {
  if (!localStorage.getItem('aquarium-welcomed')) {
    localStorage.setItem('aquarium-welcomed', '1');
    
  }
} catch (e) {   }
requestAnimationFrame(frame);
function syncLookUI() {
  for (const id of ['waterInt', 'sandLight', 'waterHex', 'sandHex']) document.getElementById(id).value = state[id];
}
// ---- pulsanti dell'interfaccia ----
(() => {
const q = s => document.querySelector(s), panel = q('.panel');
const dlg = q('dialog'), apri = dlg.showModal.bind(dlg);
const svuota = () => { for (const A of Object.values(ANIMALS)) A.list().length = 0; state.foods.length = 0; state.selected = null; restoreItems([]); window.toyScene.restore([]); refreshSelUI(); refreshStats(); };
dlg.querySelector('p').textContent = 'Scegli l’acqua.';
dlg.addEventListener('click', e => { if (e.target.dataset.t) { q('#cerca').value = ''; renderCategory(); undoStack.length = 0; save(); } });

// schermo intero: il browser lo concede solo dopo un clic o un tasto
let auto = true;
const intero = e => {
  if (e.target.closest?.('#btnFull')) { auto = !document.fullscreenElement; return; }
  if (auto && !document.fullscreenElement && e.key !== 'Escape') document.documentElement.requestFullscreen?.().catch(() => {});
};
document.addEventListener('click', intero, true);
document.addEventListener('keydown', intero, true);

const linguetta = q('#btnPannello'), SCHEDE = [['#btnAmbiente', 'env'], ['#btnVasca', 'vasca']];
const pannello = (chiuso, ricorda) => {
  panel.classList.toggle('chiuso', chiuso);
  linguetta.textContent = chiuso ? '‹' : '›';
  linguetta.title = chiuso ? 'Mostra il catalogo' : 'Nascondi il catalogo';
  linguetta.setAttribute('aria-label', linguetta.title);
  linguetta.setAttribute('aria-expanded', String(!chiuso));
  for (const [id, tab] of SCHEDE) q(id).setAttribute('aria-pressed', String(!chiuso && !q('#tab-' + tab).hidden));
  if (ricorda) try { localStorage.setItem('aquarium-panel', chiuso ? 'chiuso' : 'aperto'); } catch (e) {}
};
const vista = tab => { q(`.tabs [data-tab="${tab}"]`).click(); pannello(false, true); };
for (const [id, tab] of SCHEDE) q(id).onclick = () => vista(q('#tab-' + tab).hidden || panel.classList.contains('chiuso') ? tab : 'build');
panel.querySelectorAll('[data-indietro]').forEach(b => b.onclick = () => vista('build'));
linguetta.onclick = () => pannello(!panel.classList.contains('chiuso'), true);
pannello((localStorage.getItem('aquarium-panel') || (innerWidth <= 900 ? 'chiuso' : 'aperto')) === 'chiuso');

// svuota e riparti: tutto dentro la pagina, senza popup del browser (serve anche sul desktop)
const annullaScelta = document.createElement('button');
annullaScelta.type = 'button'; annullaScelta.className = 'btn annulla'; annullaScelta.textContent = 'Annulla';
annullaScelta.hidden = true; dlg.appendChild(annullaScelta);
let riparti = false;
const chiudiScelta = () => { riparti = false; annullaScelta.hidden = true; dlg.querySelector('p').textContent = 'Scegli l’acqua.'; };
annullaScelta.onclick = () => { dlg.close(); chiudiScelta(); };
// in cattura: la vasca si svuota prima che marine.js imposti il nuovo acquario
dlg.addEventListener('click', e => { if (riparti && e.target.dataset.t) { svuota(); chiudiScelta(); } }, true);
q('#btnSvuota').onclick = () => {
  riparti = true; annullaScelta.hidden = false;
  dlg.querySelector('p').textContent = 'Il contenuto attuale andrà perso.';
  apri();
};

// a schermo intero (o sul desktop) mouse e comandi spariscono dopo 1,5 s di inattività
let attesa = 0, premuto = false, ultimo = '';
const immerso = () => document.fullscreenElement || document.body.classList.contains('desktop');
const nascondi = () => {
  if (!immerso()) return;
  if (premuto || document.querySelector('.barra:hover, .panel:hover, .linguetta:hover, .riparti:hover') || dlg.open || !q('#book').hidden || document.activeElement === q('#cerca')) return sveglia();
  document.body.classList.add('idle');
  state.hover = null; // via anche l'anteprima dello strumento
};
function sveglia() {
  clearTimeout(attesa);
  document.body.classList.remove('idle');
  if (immerso()) attesa = setTimeout(nascondi, 1500);
}
addEventListener('pointermove', e => { const p = e.clientX + ',' + e.clientY; if (p !== ultimo) { ultimo = p; sveglia(); } }, true);
addEventListener('pointerdown', () => { premuto = true; sveglia(); }, true);
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { premuto = false; sveglia(); }, true);
for (const t of ['keydown', 'wheel']) addEventListener(t, sveglia, true);
document.addEventListener('fullscreenchange', sveglia);
addEventListener('load', sveglia);

// sul desktop la rotellina non arriva alla pagina: le liste si scorrono trascinandole
let presa = null, trascinato = false;
addEventListener('pointerdown', e => {
  trascinato = false;
  const el = document.body.classList.contains('desktop') && e.target.closest('.catbody, #tab-env, #tab-vasca, .bestnav, .bestdetail, .guide');
  presa = el && !e.target.closest('input') ? { el, y: e.clientY, top: el.scrollTop } : null;
}, true);
addEventListener('pointermove', e => {
  if (!presa) return;
  if (Math.abs(e.clientY - presa.y) > 6) trascinato = true;
  if (trascinato) presa.el.scrollTop = presa.top - (e.clientY - presa.y);
}, true);
addEventListener('pointerup', () => { presa = null; }, true);
addEventListener('click', e => { if (trascinato) { trascinato = false; e.stopPropagation(); e.preventDefault(); } }, true);

q('#btnTutti').onclick = () => {
  const lista = groupTools(), prima = state.tool, livello = state.layer, cat = state.cat, annulla = window.pushUndo;
  annulla(true); window.pushUndo = () => {};
  const passi = undoStack.length;
  try {
    const ids = lista.map(t => t.id).sort(() => Math.random() - 0.5), da = Math.random() * LAYERS.length | 0;
    ids.sort((a, b) => (a === 'algae') - (b === 'algae')); // le alghe per ultime: servono rocce
    ids.forEach((id, i) => {
      // a turno su tutti i livelli di profondità
      const layer = LAYERS[(i + da) % LAYERS.length];
      const x = W * (0.06 + 0.88 * (i + Math.random()) / ids.length);
      let y = H * (0.35 + Math.random() * 0.45);
      if (id.startsWith('toy-')) { window.toyScene.add(id.slice(4), x, y, 1, layer); return; }
      if (id === 'algae') {
        const rocce = state.items.filter(o => !PLANTS.has(o.kind) && topAt(o, 0) !== null);
        if (rocce.length) addPatch(rocce[Math.random() * rocce.length | 0], 'algae', 0, 0.2);
        return;
      }
      if (KINDS[id] && id !== 'ledge' && !KINDS[id].floating) y = groundY(layer, x);
      state.tool = id; applyTool(x, y, layer);
    });
  } finally { undoStack.length = passi; window.pushUndo = annulla; setAutoLayer(livello); selectTool(prima); state.cat = cat; renderCategory(); }
};
})();