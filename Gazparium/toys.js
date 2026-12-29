(() => {
const KEY = 'aquarium-toys-v1', tank = document.getElementById('tank');
const DEF = { sub: { y: 0.3, r: 100 }, chest: { y: 0.93, r: 60 }, hoop: { y: 0.55, r: 80 }, volcano: { y: 0.92, r: 100 }, shell: { y: 0.93, r: 60 },
  bait: { y: 0.4, r: 90 }, kaiju: { y: 0.88, r: 100 } };
const GROUND = { chest: { layer: 'front', size: 1, half: 46 }, volcano: { layer: 'back', size: 3, half: 105 }, shell: { layer: 'front', size: 1, half: 46 }, kaiju: { layer: 'back', size: 2.6, half: 65 } };
const KAIJU_COOLDOWN = 180;
const DORSALI = [[34, -6, 11], [28, -26, 15], [17, -43, 17], [5, -58, 15], [-9, -73, 11]];
let toys = [], drag = null, last = 0, hoopWait = 3, clock = 0;
const glowLayer = document.createElement('canvas'), scratch = document.createElement('canvas');
glowLayer.id = 'layer-glow'; glowLayer.setAttribute('aria-hidden', 'true'); document.getElementById('shade').after(glowLayer);
try { toys = JSON.parse(localStorage.getItem(KEY) || '[]').filter(t => DEF[t.type]); } catch (e) {}
const layerOf = t => GROUND[t.type] ? mapLayerName(t.layer || GROUND[t.type].layer) : 'mid';
function place(t, layer = layerOf(t)) {
  const G = GROUND[t.type], k = G.size * (t.s || 1) * depthK(layerIndex(layer)), x = t.x * W;
  return { k, y: Math.max(...Array.from({ length: 13 }, (_, i) => groundY(layer, x + (i / 6 - 1) * G.half * 1.2 * k))) - k };
}
const pos = t => GROUND[t.type] ? { x: t.x * W, ...place(t) } : { x: t.x * W, y: t.y * H + (t.dy || 0), k: t.s || 1 };
const nextGap = () => 120 + Math.random() * 180;
let nextDive = nextGap();
const ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
function dive(t, dt) {
  if (!t.dive) {
    const depth = Math.min(0.25, 0.75 - t.y) * H;
    if (clock < nextDive || depth < 0.08 * H) return;
    t.dive = { s: 0, depth }; nextDive = clock + nextGap();
  }
  const d = t.dive; d.s += dt;
  t.dy = d.depth * (ease(d.s / 7) - ease((d.s - 17) / 10));
  if (d.s < 6) for (let i = 0; i < 3; i++) if (Math.random() < dt * 14)
    bubble(t.x * W + Math.random() * 130 - 70, t.y * H + t.dy - 28, 2 + Math.random() * 5);
  if (d.s > 27) { delete t.dive; t.dy = 0; }
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(window.toyScene.snapshot())); } catch (e) {} };
const bubble = (x, y, r) => (r > 6 || Math.random() < 0.4) && state.bubbles.push({ x, y, r, ph: Math.random() * 6, vy: 60 + Math.random() * 60 });

function shape(g, color, pts) {
  g.fillStyle = color; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
}
function oval(g, color, x, y, rx, ry) { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); }
function arc(g, a, b) {
  for (const [color, w] of [['#8a4a12', 14], ['#f0a62e', 8]]) {
    g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, 48, 76, 0, a, b); g.stroke();
  }
}

const LAVA = [
  [13, 8, [[-7, -114], [-17, -96], [-13, -79], [-28, -60], [-34, -40], [-52, -22], [-70, 4]]],
  [11, 7, [[10, -113], [19, -94], [15, -72], [29, -54], [37, -30], [58, 3]]],
  [6, 4, [[-13, -79], [-1, -60], [-6, -38], [5, -18], [1, 5]]],
  [5, 3, [[29, -54], [50, -44], [61, -24], [86, -9]]],
];
function curve(g, pts) {
  g.beginPath(); g.moveTo(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  g.lineTo(...pts.at(-1));
}
function flows(g, color, scale) {
  g.strokeStyle = color; g.lineCap = g.lineJoin = 'round';
  for (const [w0, w1, pts] of LAVA) {
    g.lineWidth = w1 * scale; curve(g, pts); g.stroke();
    g.lineWidth = w0 * scale; curve(g, pts.slice(0, 3)); g.stroke();
    oval(g, color, ...pts.at(-1), w1 * scale, w1 * scale * 0.45);
  }
}
const DRAW = {
  sub(g, t) {
    g.scale(t.dir || 1, 1);
    for (let i = 0; i < 7; i++) {
      const a = clock * 9 + i * Math.PI * 2 / 7;
      oval(g, '#a8823c', -120, Math.sin(a) * 10, 3 + Math.abs(Math.cos(a)) * 2, 6);
    }
    shape(g, '#1d2429', [[-102, -3], [-108, -36], [-93, -36], [-75, -9]]);
    shape(g, '#1d2429', [[-102, 3], [-108, 30], [-93, 30], [-75, 9]]);
    const hull = () => {
      g.beginPath(); g.moveTo(-117, 0);
      g.bezierCurveTo(-80, -10, -55, -22, -10, -22); g.lineTo(82, -22);
      g.bezierCurveTo(128, -22, 128, 22, 82, 22); g.lineTo(-10, 22);
      g.bezierCurveTo(-55, 22, -80, 10, -117, 0); g.closePath();
    };
    g.fillStyle = '#2b343a'; hull(); g.fill();
    g.save(); hull(); g.clip();
    g.fillStyle = '#6e2a26'; g.fillRect(-120, 8, 250, 20);
    g.fillStyle = '#5a6a73'; g.fillRect(-120, -19, 250, 4);
    g.restore();
    g.strokeStyle = '#8fa2ac'; g.lineWidth = 1.2; hull(); g.stroke();
    shape(g, '#353f46', [[-58, -18], [-44, -30], [24, -30], [30, -21]]);
    for (let x = -38; x <= 16; x += 11) oval(g, '#6b7b84', x, -30, 4, 1.6);
    g.fillStyle = '#7d8c94'; g.fillRect(48, -79, 2.5, 24); g.fillRect(48, -79, 9, 3); g.fillRect(58, -70, 2, 15);
    shape(g, '#313b42', [[30, -21], [36, -57], [66, -57], [70, -21]]);
    shape(g, '#1d2429', [[22, -43], [80, -43], [76, -38], [28, -38]]);
    g.fillStyle = '#8fa2ac'; g.fillRect(36, -57, 30, 2);
    g.fillStyle = '#141a1e';
    for (const y of [-6, 3]) g.fillRect(96, y, 9, 3);
    for (let x = -30; x < 70; x += 14) g.fillRect(x, 4, 7, 2);
    g.fillStyle = '#dfe6e9';
    for (const y of [9, 13, 17]) { g.fillRect(84, y, 4, 1.5); g.fillRect(-62, y - 2, 4, 1.5); }
    oval(g, '#8fa2ac', 115, 6, 4, 5); oval(g, '#e8e2c0', 116.5, 6, 2.2, 3.2);
  },
  chest(g, t) {
    const p = t.open || 0, a = p * 1.85;
    const edge = -36 - Math.sin(a) * 46, top = edge - Math.cos(a) * 28;
    const panel = (color, y0, y1) => shape(g, color, [[-46, y0], [-46, (y0 + y1 * 2) / 3], [-36, y1], [36, y1], [46, (y0 + y1 * 2) / 3], [46, y0]]);
    if (p) {
      panel('#3c220f', -36, Math.min(edge, top));
      g.fillStyle = '#9c7726'; g.fillRect(-32, edge, 8, -36 - edge); g.fillRect(24, edge, 8, -36 - edge);
      shape(g, '#e8b530', [[-42, -34], [-28, -34 - 12 * p], [-8, -34 - 8 * p], [8, -34 - 17 * p], [30, -34 - 9 * p], [42, -34]]);
      for (const [x, y] of [[-26, 9], [-12, 5], [6, 13], [18, 8], [31, 4]]) oval(g, '#ffe27a', x, -34 - y * p, 5, 3);
      oval(g, '#e84a6a', -2, -35 - 9 * p, 4, 4);
    }
    g.fillStyle = '#70431f'; g.fillRect(-46, -36, 92, 40);
    g.fillStyle = '#5a3418'; for (const y of [-24, -11]) g.fillRect(-46, y, 92, 1.5);
    g.fillStyle = '#d4a332'; g.fillRect(-32, -36, 8, 40); g.fillRect(24, -36, 8, 40); g.fillRect(-46, -37, 92, 4);
    if (Math.cos(a) > 0) {
      panel('#8a5428', edge, top);
      g.fillStyle = '#d4a332'; g.fillRect(-32, top, 8, edge - top); g.fillRect(24, top, 8, edge - top);
    }
    g.fillStyle = '#d4a332'; g.fillRect(-46, edge - 2, 92, 4); g.fillRect(-4, edge - 1, 8, 8 * Math.max(0, Math.cos(a)));
    g.fillRect(-9, -33, 18, 17); oval(g, '#3c220f', 0, -26, 3, 3); g.fillStyle = '#3c220f'; g.fillRect(-1.5, -26, 3, 7);
  },
  shell(g, t) {
    const p = t.open || 0;
    const valve = (dy, h, c, line) => {
      g.beginPath(); g.moveTo(-48, dy);
      for (let i = 0; i < 6; i++) g.quadraticCurveTo(-40 + i * 16, dy + h * (i > 0 && i < 5 ? 1.25 : 1), -32 + i * 16, dy + h * Math.sin(Math.PI * (i + 1) / 6));
      g.fillStyle = c; g.fill(); g.strokeStyle = line; g.lineWidth = 1.5; g.stroke();
      for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, dy); g.lineTo(-48 + i * 16, dy + h * 0.85); g.stroke(); }
    };
    valve(-18 - p * 6, -20 - p * 30, p > 0.3 ? '#e8c8d8' : '#b08aa0', '#80607a');
    if (p) { oval(g, '#6a3a78', 0, -16, 38, 6 * p); oval(g, '#e8e4f0', 0, -19, 9, 9 * p); oval(g, '#ffffff', -3, -22, 3, 3 * p); }
    valve(-16, 19, '#a07c94', '#6a4a66');
  },
  volcano(g) {
    rockArt = rockArt || paintRock();
    g.drawImage(rockArt, -132, -140, 264, 156);
    flows(g, '#5a4034', 1.15); mouth(g, '#5a4034', '#5a4034');
    flows(g, '#2a1a14', 0.85); mouth(g, '#2a1a14');
    g.save(); g.translate(-2, -1);
    g.strokeStyle = 'rgba(170,125,100,0.35)'; g.lineWidth = 1.3; g.setLineDash([11, 7, 3, 15]);
    for (const [, , pts] of LAVA) { curve(g, pts); g.stroke(); }
    g.restore();
    oval(g, 'rgba(170,125,100,0.3)', -8, -122, 11, 1.8);
  },
  kaiju(g, t) {
    g.save();
    g.scale(t.dir || 1, 1);
    const path = (color, d) => { g.fillStyle = color; g.fill(new Path2D(d)); };
    DORSALI.forEach(([x, y, r]) => shape(g, '#4a3a30', [[x - 7, y - 5], [x + r, y - r * 1.3], [x + r * 0.6, y - r * 0.4], [x + r * 1.3, y - r * 0.2], [x + 3, y + 8]]));
    path('#242b27', 'M10 4 C40 -4 52 16 92 8 C74 30 40 30 12 22 Z');
    path('#5a1f1a', 'M-48 -96 L-24 -72 L-24 -108 Z');
    path('#2f3833', 'M-34 20 C-40 -4 -28 -24 -28 -44 C-28 -56 -32 -64 -38 -72 L-54 -96 L-45 -98 L-24 -72 L-25 -114 C-10 -106 0 -90 0 -76 C2 -70 4 -64 6 -60 C22 -46 38 -22 36 0 C35 10 32 16 30 20 L6 20 C8 12 4 8 -4 8 L-10 20 Z');
    path('#4a544a', 'M-26 14 C-30 -6 -20 -26 -16 -42 C-6 -26 2 -8 -4 8 Z');
    path('#242b27', 'M-24 -28 C-36 -26 -46 -16 -48 -6 L-40 -10 L-38 -4 L-33 -11 C-28 -14 -20 -16 -16 -18 Z');
    oval(g, '#ffb020', -12, -88, 2.8, 4); oval(g, '#1a0c04', -12, -89, 2.2, 1.3);
    g.fillStyle = '#eee6d0';
    [[-49, -92, 1], [-43, -87, 1], [-37, -82, 1], [-25, -105, -1], [-24.5, -97, -1], [-24.3, -89, -1]].forEach(([x, y, d]) => {
      g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x + 5 * d, y - 1); g.lineTo(x + (d > 0 ? 3 : 0), y + 3); g.fill();
    });
    const cycle = t.cycle || 0;
    const activePlates = Math.min(5, Math.floor(cycle / 0.6));
    if (cycle > 0 && cycle < 9) {
      for (let i = 0; i < activePlates; i++) {
        const [px, py, dorsalSize] = DORSALI[i];
        const intensity = Math.min(1, (cycle - i * 0.6) * 2);
        g.save();
        g.shadowColor = '#ff6600';
        g.shadowBlur = 12 * intensity;
        const d = dorsalSize, punta = [[px - 7, py - 5], [px + d, py - d * 1.3], [px + d * 0.6, py - d * 0.4], [px + d * 1.3, py - d * 0.2], [px + 3, py + 8]];
        shape(g, `rgba(255, 110, 0, ${0.9 * intensity})`, punta);
        shape(g, `rgba(255, 230, 90, ${0.9 * intensity})`, punta.map(([x, y]) => [px + (x - px) * 0.55, py + (y - py) * 0.55]));
        g.restore();
      }
    }
    if (cycle >= 3.0 && cycle < 9.0) {
      const beamT = (cycle - 3.0) / 6.0;
      const beamDurationLeft = 1.0 - beamT;
      const maxRadius = 45 * beamDurationLeft;
      const length = 180 + beamDurationLeft * 80;
      g.save();
      g.translate(-33, -93);
      g.rotate(-Math.PI * 0.6);
      const beamGrad = g.createLinearGradient(0, 0, length, 0);
      beamGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      beamGrad.addColorStop(0.15, 'rgba(255, 210, 50, 0.9)');
      beamGrad.addColorStop(0.5, `rgba(255, 100, 0, ${0.65 * beamDurationLeft})`);
      beamGrad.addColorStop(1, 'rgba(255, 50, 0, 0)');
      g.beginPath(); g.moveTo(0, 0); g.lineTo(length, -maxRadius); g.lineTo(length, maxRadius); g.closePath();
      g.fillStyle = beamGrad; g.fill();
      const coreGrad = g.createLinearGradient(0, 0, length * 0.7, 0);
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.4, 'rgba(255, 240, 150, 0.8)');
      coreGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.beginPath(); g.moveTo(0, 0); g.lineTo(length * 0.7, -maxRadius * 0.35); g.lineTo(length * 0.7, maxRadius * 0.35); g.closePath();
      g.fillStyle = coreGrad; g.fill();
      g.restore();
      oval(g, 'rgba(255, 255, 200, 0.9)', -33, -93, 10, 10);
    }
    g.restore();
  },
};

function mouth(g, color, edge) {
  g.beginPath(); g.moveTo(-27, -119);
  g.bezierCurveTo(-24, -129, 24, -129, 27, -119);
  g.bezierCurveTo(28, -112, 18, -114, 15, -108);
  g.bezierCurveTo(13, -96, 4, -97, 4, -108);
  g.bezierCurveTo(2, -115, -1, -114, -2, -111);
  g.bezierCurveTo(-4, -102, -14, -103, -14, -110);
  g.bezierCurveTo(-18, -116, -28, -110, -27, -119);
  if (edge) { g.strokeStyle = edge; g.lineWidth = 2.5; g.stroke(); }
  g.fillStyle = color; g.fill();
}

let rockArt = null;
function paintRock() {
  const c = document.createElement('canvas'), S = 3;
  c.width = 264 * S; c.height = 156 * S;
  const g = c.getContext('2d');
  g.scale(S, S); g.translate(132, 140);
  let n = 7;
  const rnd = (a, b) => a + (n = (n * 16807) % 2147483647) / 2147483647 * (b - a);
  const blob = (color, x, y, r, flat = 0.75) => shape(g, color, Array.from({ length: 8 }, (_, i) => {
    const q = i * Math.PI / 4, d = r * rnd(0.65, 1.3);
    return [x + Math.cos(q) * d, y + Math.sin(q) * d * flat];
  }));
  const side = [[28, -119], [36, -108], [47, -88], [56, -66], [70, -47], [82, -34], [96, -18], [112, -8], [122, 7]];
  const edge = [...side.map(([x, y]) => [-x, y]).reverse(), [-20, -125], [-7, -127], [8, -127], [20, -125],
    ...side.map(([x, y]) => y > -70 ? [x + rnd(-4, 4), y + rnd(-3, 3)] : [x, y])];
  shape(g, '#2a2324', edge);
  for (const [x, y] of edge) if (y < 0 && y > -70) blob('#2a2324', x, y + 2, rnd(4, 8));
  g.save(); g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 520; i++) {
    const x = rnd(-128, 128), y = rnd(-130, 10), r = rnd(2, 7);
    blob('#141012', x + 1, y + 1.5, r);
    blob(['#332b2b', '#3e3433', '#2b2527', '#473b38'][i % 4], x, y, r * 0.85);
    if (i % 3 === 0) blob('#5d4e49', x - r * 0.25, y - r * 0.3, r * 0.35);
  }
  for (let i = 0; i < 230; i++) {
    const t = rnd(0, 1) ** 1.8, y = -126 + t * 105, w = 30 + t * 62, x = rnd(-w, w);
    blob(['#7a2f1a', '#a5461f', '#c4602a', '#5c261a'][i % 4], x, y, rnd(1.5, 7) * (1 - t * 0.5));
  }
  for (let i = 0; i < 70; i++) blob('#0c090a', rnd(-110, 110), rnd(-105, 2), rnd(0.8, 2.4));
  const plane = (color, pts) => shape(g, color, pts);
  plane('rgba(160,125,115,0.35)', [[-28, -118], [-38, -96], [-52, -76], [-60, -52], [-82, -34], [-96, -13], [-122, 7], [-64, 7], [-50, -32], [-24, -72], [-10, -112]]);
  plane('rgba(110,80,85,0.2)', [[-10, -112], [-24, -72], [-50, -32], [-64, 7], [46, 7], [34, -36], [18, -74], [10, -112]]);
  plane('rgba(12,6,12,0.4)', [[10, -112], [18, -74], [34, -36], [46, 7], [122, 7], [82, -30], [52, -72], [28, -118]]);
  const v = g.createLinearGradient(-110, 0, 110, 0);
  v.addColorStop(0, 'rgba(255,215,180,0.14)'); v.addColorStop(0.45, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.5)');
  g.fillStyle = v; g.fillRect(-132, -140, 264, 156);
  g.restore();
  for (const [x, w, h] of [[-108, 17, 15], [-84, 24, 22], [-46, 13, 11], [34, 15, 13], [78, 22, 21], [104, 14, 12]]) {
    shape(g, '#332a2e', [[x - w, 8], [x - w * 0.5, 8 - h * 0.8], [x + 2, 8 - h], [x + w * 0.8, 8 - h * 0.45], [x + w, 8]]);
    shape(g, '#5f4f4c', [[x - w, 8], [x - w * 0.5, 8 - h * 0.8], [x + 2, 8 - h], [x - 3, 8 - h * 0.35]]);
  }
  return c;
}

const GLOW = {
  sub(g, t) {
    g.scale(t.dir || 1, 1);
    if (clock % 1.6 < 0.8) oval(g, '#ff4d4d', 49, -80, 2.5, 2.5);
    oval(g, '#8dffb0', 66, -48, 2, 2);
    const beam = g.createLinearGradient(118, 0, 215, 0);
    beam.addColorStop(0, 'rgba(255,240,180,0.5)'); beam.addColorStop(1, 'rgba(255,240,180,0)');
    shape(g, beam, [[118, 3], [215, -20], [215, 40], [118, 9]]);
    const lamp = g.createRadialGradient(118, 6, 0, 118, 6, 16);
    lamp.addColorStop(0, 'rgba(255,248,205,0.95)'); lamp.addColorStop(1, 'rgba(255,230,150,0)');
    oval(g, lamp, 118, 6, 16, 16);
  },
  volcano(g) {
    const beat = 0.85 + Math.sin(clock * 2.2) * 0.15;
    const halo = g.createRadialGradient(0, -122, 4, 0, -122, 115);
    halo.addColorStop(0, `rgba(255,150,40,${0.55 * beat})`); halo.addColorStop(1, 'rgba(255,60,0,0)');
    g.fillStyle = halo; g.fillRect(-115, -237, 230, 230);
    g.shadowColor = '#ff5a00'; g.shadowBlur = 14 * RS;
    flows(g, '#ff7414', 0.85); mouth(g, '#ff7414'); g.shadowBlur = 0;
    g.setLineDash([9, 17]); g.lineDashOffset = -clock * 11;
    g.strokeStyle = `rgba(255,230,130,${beat})`; g.lineWidth = 3;
    for (const [, , pts] of LAVA) { curve(g, pts); g.stroke(); }
    g.setLineDash([]);
    for (let i = 0; i < 12; i++) {
      const k = (clock * 0.28 + i / 12) % 1;
      g.globalAlpha = 1 - k;
      oval(g, '#ffb03a', Math.sin(i * 7 + k * 5) * (6 + k * 30), -122 - k * 90, 2, 2);
    }
    g.globalAlpha = 1;
  },
  kaiju(g, t) {
    if (t.cycle === undefined) return;
    g.save();
    g.scale(t.dir || 1, 1);
    const cycle = t.cycle;
    const activePlates = Math.min(5, Math.floor(cycle / 0.6));
    for (let i = 0; i < activePlates; i++) {
      const [px, py] = DORSALI[i];
      const intensity = Math.min(1, (cycle - i * 0.6) * 2);
      const rad = g.createRadialGradient(px, py, 2, px, py, 30);
      rad.addColorStop(0, `rgba(255, 140, 0, ${0.8 * intensity})`);
      rad.addColorStop(1, 'rgba(255, 50, 0, 0)');
      oval(g, rad, px, py, 30, 30);
    }
    if (cycle >= 3.0 && cycle < 9.0) {
      const beamT = (cycle - 3.0) / 6.0;
      const intensity = 1.0 - beamT;
      const mouthGlow = g.createRadialGradient(-33, -93, 4, -33, -93, 90 * intensity);
      mouthGlow.addColorStop(0, `rgba(255, 220, 100, ${0.9 * intensity})`);
      mouthGlow.addColorStop(0.5, `rgba(255, 80, 0, ${0.5 * intensity})`);
      mouthGlow.addColorStop(1, 'rgba(255, 20, 0, 0)');
      oval(g, mouthGlow, -33, -93, 90 * intensity, 90 * intensity);
    }
    g.restore();
  },
};

Object.assign(DRAW, {
  bait(g) {
    for (let i = 0; i < 60; i++) {
      const a = clock * (0.7 + i % 5 * 0.12) + i * 2.4, R = 25 + i % 11 * 6;
      oval(g, i % 3 ? '#b8d0dc' : '#6a8ca0', Math.cos(a) * R, Math.sin(a) * R * 0.55 + (i % 7 - 3) * 9, 3 + 8 * Math.abs(Math.sin(a)), 3);
    }
  },
});
function lure(x, y) {
  const free = state.fish.filter(f => f.state === 'swim' && !f.hoop);
  const f = free[Math.floor(Math.random() * free.length)];
  if (f) { f.tz = MIDI * FISH_Z; f.tx = x + Math.random() * 120 - 60; f.ty = y + Math.random() * 80 - 40; f.timer = 4; }
}

function update(t, dt, now) {
  if (t.type === 'bait' && Math.random() < dt * 1.5) lure(t.x * W, t.y * H);
  if (t.type === 'sub' && t !== drag) {
    dive(t, dt);
    t.dir = t.dir || 1; t.x += t.dir * 28 * dt / W;
    if (t.x > 0.9) t.dir = -1; if (t.x < 0.1) t.dir = 1;
    if (Math.random() < dt * 2) bubble(t.x * W - t.dir * 128, t.y * H + (t.dy || 0), 2.5);
  }
  if (t.type === 'volcano') {
    const p = place(t), spout = (spread, r) => bubble(t.x * W + (Math.random() - 0.5) * spread * p.k, p.y - 122 * p.k, r);
    if (!state.lights.on) {
      if (Math.random() < dt * 14) spout(44, 2 + Math.random() * 5);
    } else {
      t.puff = (t.puff ?? 5) - dt;
      if (t.puff <= 0) {
        spout(14, 2 + Math.random());
        t.left = (t.left || 5) - 1;
        t.puff = t.left ? 0.3 : 118.8;
      }
    }
  }
  if (t.type === 'kaiju') {
    t.timer = (t.timer ?? KAIJU_COOLDOWN) - dt;
    if (t.timer <= 0) { t.cycle = 0; t.timer = KAIJU_COOLDOWN; }
    if (t.cycle !== undefined) {
      t.cycle += dt;
      if (t.cycle >= 3.0 && t.cycle < 9.0 && Math.random() < dt * 18) {
        const p = pos(t), dir = t.dir || 1;
        bubble(p.x - 33 * p.k * dir + (Math.random() - 0.5) * 20, p.y - 93 * p.k - Math.random() * 15, 2 + Math.random() * 4);
      }
      if (t.cycle >= 9.0) delete t.cycle;
    }
  }
  if (t.type === 'chest' || t.type === 'shell') {
    t.wait = (t.wait ?? 6) - dt;
    if (t.wait <= 0) { t.until = now + 4000; t.wait = 44 + Math.random() * 16; bubble(t.x * W, place(t).y - 45, 9); }
    const open = now < (t.until || 0);
    t.open = Math.max(0, Math.min(1, (t.open || 0) + (open ? dt : -dt) * 2));
    if (open && Math.random() < dt * 8) bubble(t.x * W + Math.random() * 50 - 25, place(t).y - 38, 2 + Math.random() * 3);
  }
}

function hoops(dt) {
  const rings = toys.filter(t => t.type === 'hoop');
  hoopWait -= dt;
  if (hoopWait <= 0 && rings.length) {
    hoopWait = 5;
    const free = state.fish.filter(f => f.state === 'swim' && !f.hoop);
    const f = free[Math.floor(Math.random() * free.length)], t = rings[Math.floor(Math.random() * rings.length)];
    if (f) f.hoop = { t, side: f.x < t.x * W ? -1 : 1, step: 0, left: 25 };
  }
  for (const f of state.fish) {
    const h = f.hoop;
    if (!h) continue;
    h.left -= dt;
    if (h.left < 0 || f.state !== 'swim' || !toys.includes(h.t)) { delete f.hoop; continue; }
    f.tz = MIDI * FISH_Z;
    f.tx = h.t.x * W + h.side * (h.step ? -130 : 100); f.ty = h.t.y * H; f.timer = 5;
    if (Math.hypot(f.tx - f.x, f.ty - f.y) < 40) { if (h.step) delete f.hoop; else h.step = 1; }
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!state.paused) { clock += dt; toys.forEach(t => update(t, dt, now)); hoops(dt); }
  syncSurfaces(now);
  paintGlow(now);
}

function drawToy(g, t, now, part, k = 1) {
  const p = pos(t), bob = t.type === 'sub' ? Math.sin(now / 900) * 6 : 0;
  g.save();
  g.setTransform(RS * p.k, 0, 0, RS * p.k, p.x * RS, (p.y + bob) * RS);
  if (t.dive) g.rotate((t.dir || 1) * 0.12 * (t.dive.s < 7 ? Math.sin(Math.PI * t.dive.s / 7) : t.dive.s > 17 ? -Math.sin(Math.PI * (t.dive.s - 17) / 10) : 0));
  if (part === 'glow') GLOW[t.type]?.(g, t);
  else if (t.type !== 'hoop') DRAW[t.type](g, t);
  else if (part === 'front') arc(g, -Math.PI / 2, Math.PI / 2);
  else arc(g, Math.PI / 2, Math.PI * 1.5);
  g.restore();
}
const size = c => {
  const w = Math.round(W * RS), h = Math.round(H * RS);
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h);
  return g;
};
function hidePlants(g, layer, now) {
  g.save(); g.globalCompositeOperation = 'destination-out'; g.setTransform(RS, 0, 0, RS, 0, 0);
  drawPlants(g, layer, now); g.restore();
}
function clipToDune(g, layer, x, base, hw) {
  const reach = hw * 2;
  g.beginPath(); g.moveTo(x - reach, -H); g.lineTo(x + reach, -H);
  for (let px = x + reach; px >= x - reach; px -= 6)
    g.lineTo(px, Math.min(base, groundY(layer, px) + 4 + 2 * Math.sin(px * 0.21)));
  g.closePath(); g.clip();
}
function duneShadow(g, layer, x, base, hw) {
  g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(25,16,8,0.11)';
  for (const w of [13, 8, 4]) {
    g.lineWidth = w; g.beginPath();
    for (let px = x - hw; px <= x + hw; px += 6)
      g.lineTo(px, Math.min(base, groundY(layer, px) + 4 + 2 * Math.sin(px * 0.21)) + 1);
    g.stroke();
  }
  g.restore();
}
const surfs = new Map();
const SHAPES = {
  volcano: [[-122,7],[-96,-18],[-70,-47],[-47,-88],[-28,-119],[-7,-126],[8,-126],[28,-119],[47,-88],[70,-47],[96,-18],[122,7]],
  sub: [[-117,0],[-60,-20],[-44,-30],[24,-30],[31,-22],[105,-19],[122,0]],
};
function syncSurfaces(now) {
  for (const t of toys) {
    if (!SHAPES[t.type]) continue;
    const at = pos(t), layer = layerOf(t), dir = t.type === 'sub' ? t.dir || 1 : 1;
    const y = at.y + (t.type === 'sub' ? Math.sin(now / 900) * 6 : 0);
    let o = surfs.get(t);
    if (!o) surfs.set(t, o = { walk: true, solid: t.type === 'volcano', patches: [], alive: true, x: at.x, y });
    const dx = at.x - o.x, dy = y - o.y, key = at.k + '|' + dir;
    if (o.key !== key) { o.key = key; o.p = profileFromPoly(SHAPES[t.type].map(([px, py]) => [px * dir * at.k, py * at.k])); }
    Object.assign(o, { x: at.x, y, layer });
    if (o.solid) for (const k of ['shrimps', 'snails', 'critters', 'axolotls']) for (const s of state[k]) {
      if (s.ref === o || s.cave || ['swim', 'sink', 'drop', 'held'].includes(s.state) || animalLayer(s) !== layer) continue;
      const top = topAt(o, s.x - o.x);
      if (top !== null && s.y > o.y + top + 2) s.ref = o;
    }
    for (const s of allAnimals()) if (s.ref === o) {
      if (LAYERS[Math.round(s.depth)] !== layer) {
        s.ref = null;
        if (s.type === 'critter') { s.state = 'drop'; s.vy = 0; } else if (s.type === 'snail') landCreature(s); else fall(s);
      } else { s.x += dx; s.y += dy; }
    }
  }
  for (const [t, o] of surfs) if (!toys.includes(t)) {
    surfs.delete(t);
    o.alive = false;
  }
}

window.toyScene = {
  surfaces: () => [...surfs.values()],
  under(g, layer, now) {
    for (const t of toys) {
      if (layerOf(t) !== layer) continue;
      const G = GROUND[t.type];
      if (!G) { drawToy(g, t, now, 'body'); continue; }
      const { k, y } = place(t), x = t.x * W, base = y + 4 * k, hw = G.half * k;
      g.save(); clipToDune(g, layer, x, base, hw);
      drawToy(g, t, now, 'body');
      g.restore();
      duneShadow(g, layer, x, base, hw);
    }
  },
  over(g, layer, now) {
    const rings = toys.filter(t => t.type === 'hoop' && layerOf(t) === layer);
    if (!rings.length) return;
    const s = size(scratch);
    for (const t of rings) drawToy(s, t, now, 'front');
    hidePlants(s, layer, now);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(scratch, 0, 0); g.restore();
  },
};
function paintGlow(now) {
  const g = size(glowLayer);
  if (state.lights.on) return;
  let lit = false;
  for (const layer of LAYERS) {
    if (lit) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out';
      g.drawImage(cvs[layer], 0, 0, glowLayer.width, glowLayer.height);
      g.globalCompositeOperation = 'source-over';
    }
    const here = toys.filter(t => layerOf(t) === layer && GLOW[t.type]);
    for (const t of here) {
      g.save();
      const G = GROUND[t.type];
      if (G) {
        const { k, y } = place(t);
        g.setTransform(RS, 0, 0, RS, 0, 0); clipToDune(g, layerOf(t), t.x * W, y + 4 * k, G.half * k);
      }
      drawToy(g, t, now, 'glow');
      g.restore();
    }
    if (here.length) { hidePlants(g, layer, now); lit = true; }
  }
}

const point = e => { const r = tank.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
const hit = ([x, y]) => [...toys].reverse().find(t => {
  const p = pos(t), dx = (x * W - p.x) / p.k, dy = (y * H - p.y) / p.k;
  if (t.type === 'chest' || t.type === 'shell') return Math.abs(dx) < 55 && dy > -80 && dy < 14;
  if (t.type === 'volcano') return (state.tool === 'move' || state.tool === 'erase') && dy > -130 && dy < 12 && Math.abs(dx) < 118 + dy * 0.6;
  return Math.hypot(dx, dy) < DEF[t.type].r;
});
let grab = 0, grabX = 0;
let presses = [];
tank.addEventListener('pointerdown', e => {
  const [x, y] = point(e);
  drag = state.tool === 'move' || state.tool === 'erase' ? hit([x, y]) : null;
  if (drag && state.tool === 'move') {
    const it = hitItem(x * W, y * H);
    if (hitCreature(x * W, y * H) || (it && PLANTS.has(it.kind) && layerIndex(it.layer) >= layerIndex(layerOf(drag)))) drag = null;
  }
  if (drag && state.tool === 'erase' && (hitCreature(x * W, y * H) || PLANTS.has(hitItem(x * W, y * H)?.kind))) drag = null;
  if (drag && state.tool === 'erase') { pushUndo(); toys.splice(toys.indexOf(drag), 1); drag = null; save(); e.stopPropagation(); return; }
  presses = [...presses.slice(-1), { x: e.clientX, y: e.clientY, moved: false }];
  if (!drag) return;
  state.selected = { toy: drag }; refreshSelUI();
  grab = pos(drag).y - y * H;
  grabX = pos(drag).x - x * W;
  delete drag.dive; if (drag.dy) { drag.y += drag.dy / H; drag.dy = 0; }
  e.stopPropagation(); e.preventDefault(); tank.setPointerCapture(e.pointerId);
}, true);
tank.addEventListener('pointermove', e => {
  if (!drag) return;
  e.stopPropagation();
  const p = presses.at(-1);
  if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 4) p.moved = true;
  if (!p.moved) return;
  if (!p.saved) { pushUndo(); p.saved = true; }
  const [x, y] = point(e).map(v => Math.max(0.03, Math.min(0.97, v)));
  const keep = v => Math.max(0.03, Math.min(0.97, v));
  drag.x = keep(x + grabX / W);
  if (!GROUND[drag.type]) { drag.y = keep(y + grab / H); return; }
  const gap = l => Math.abs(place(drag, l).y - (y * H + grab));
  drag.layer = LAYERS.reduce((a, b) => gap(b) < gap(a) ? b : a);
}, true);
for (const type of ['pointerup', 'pointercancel']) tank.addEventListener(type, () => { if (drag) save(); drag = null; }, true);
function make(type, x, y, s) {
  const t = { type, x: x / W, y: y / H, s };
  if (GROUND[type]) {
    const gap = l => Math.abs(place(t, l).y - y);
    t.layer = LAYERS.reduce((a, b) => gap(b) < gap(a) ? b : a);
  }
  return t;
}
Object.assign(window.toyScene, {
  thumb(g, type) {
    if (type === 'hoop') { arc(g, 0, Math.PI * 2); return; }
    DRAW[type](g, {});
  },
  add(type, x, y, s, layer) { const o = make(type, x, y, s); if (layer && GROUND[type]) o.layer = layer; toys.push(o); save(); },
  preview(g, type, x, y, s, now) {
    const t = make(type, x, y, s);
    g.save(); g.globalAlpha = 0.5; drawToy(g, t, now, 'body'); if (type === 'hoop') drawToy(g, t, now, 'front'); g.restore();
  },
  hit: (x, y) => hit([x / W, y / H]),
  remove(t) { toys = toys.filter(o => o !== t); save(); },
  clear() { toys = []; save(); },
  setSize(t, s) { t.s = s; save(); },
  setLayer(t, l) { if (GROUND[t.type]) { t.layer = l; save(); } },
  snapshot: () => toys.map(t => ({ type: t.type, x: t.x, y: t.y, s: t.s, layer: t.layer })),
  restore(list) { toys = list.map(t => ({ ...t })); save(); },
});
addEventListener('pagehide', save);
requestAnimationFrame(frame);
})();