const SFONDI = {};
(() => {
const T = Math.PI * 2;
const sfuma = (g, x0, y0, x1, y1, stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
// curva morbida passante per i punti [x, y, x, y, ...]
const liscia = (g, d, chiusa = true) => {
  const n = d.length / 2, P = i => { const j = chiusa ? (i + n) % n : Math.max(0, Math.min(n - 1, i)); return [d[j * 2], d[j * 2 + 1]]; };
  g.beginPath(); g.moveTo(...P(0));
  for (let i = 0; i < (chiusa ? n : n - 1); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), e = P(i + 2);
    g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]); }
  if (chiusa) g.closePath();
};
const forma = (g, c, d) => { liscia(g, d); g.fillStyle = c; g.fill(); };
const tratto = (g, c, w, d) => { liscia(g, d, false); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); };
const punto = (g, c, x, y, a, b = a, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, rot, 0, T); g.fill(); };
const posa = (g, x, y, s, a, f) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); f(); g.restore(); };
const raggi = (g, r, rgb, n, a, W, H) => { for (let i = 0; i < n; i++) { const x = r() * W * 1.2, w = 15 + r() * 60;
  g.fillStyle = sfuma(g, 0, 0, 0, H * .8, [[0, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]]);
  g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w * 2.5 - 220, H * .8); g.lineTo(x - 250, H * .8); g.fill(); } };

const delfino = (g, dorso, ventre, luce) => {
  const corpo = [160,6, 130,-2, 112,-18, 80,-33, 35,-38, -30,-30, -90,-13, -132,-5, -134,6, -90,14, -30,30, 35,36, 90,27, 125,14];
  forma(g, dorso, [20,-35, -2,-66, -34,-78, -24,-58, -32,-32]);
  forma(g, dorso, [-126,-4, -152,-14, -180,-30, -168,-8, -158,1, -170,14, -182,32, -150,20, -126,7]);
  forma(g, sfuma(g, 0, -40, 0, 36, [[0, dorso], [.5, dorso], [.75, ventre], [1, ventre]]), corpo);
  forma(g, dorso, [58,18, 44,46, 14,66, 24,42, 30,24]);
  tratto(g, luce, 3, [128,-4, 80,-32, 30,-37, -40,-27, -100,-11]);
  tratto(g, 'rgba(15,10,30,.55)', 2, [158,7, 132,9, 110,13]);
  punto(g, '#0a0612', 104, 2, 4.5);
};

const megattera = (g, dorso, ventre, pinna, luce) => {
  forma(g, dorso, [-190,-6, -228,-20, -272,-58, -262,-30, -246,-4, -266,22, -282,52, -232,22, -190,10]);
  forma(g, sfuma(g, 0, -60, 0, 75, [[0, dorso], [.55, dorso], [.8, ventre], [1, ventre]]),
    [262,8, 232,-18, 170,-40, 70,-56, -20,-52, -70,-42, -84,-50, -100,-36, -160,-16, -215,-6, -215,10, -140,26, -50,56, 60,74, 160,62, 232,38]);
  g.save(); g.globalAlpha = .45;
  for (let i = 0; i < 9; i++) tratto(g, dorso, 2.2, [246 - i*5, 22 + i*4, 150 - i*6, 30 + i*5, 30 - i*4, 32 + i*5.2]);
  g.restore();
  tratto(g, 'rgba(0,8,20,.6)', 3, [260,10, 215,10, 170,18, 140,34]);
  for (let i = 0; i < 7; i++) punto(g, dorso, 248 - i*17, -7 - i*5.4 + (i*i)*.25, 5, 4);
  punto(g, '#01060e', 138, 22, 5); tratto(g, luce, 2, [130,17, 140,14, 149,18]);
  forma(g, pinna, [88,40, 52,74, 10,108, -52,138, -78,142, -62,128, -52,126, -36,112, -26,112, -8,94, 4,92, 24,70, 44,44]);
  tratto(g, luce, 3, [240,-10, 170,-39, 70,-55, -20,-51]);
};

const tartaruga = (g, r) => {
  const pelle = '#8a6a3c', scura = '#3c2814';
  const pinna = d => { forma(g, pelle, d); g.save(); liscia(g, d); g.clip();
    for (let i = 0; i < 260; i++) punto(g, i % 3 ? scura : '#b89458', -190 + r()*330, -190 + r()*380, 3 + r()*5, 2 + r()*4, r()*3); g.restore(); };
  for (const q of [1, -1]) {
    pinna([72,42*q, 92,88*q, 70,136*q, 20,172*q, -34,184*q, 0,152*q, 26,112*q, 36,60*q]);
    pinna([-70,48*q, -104,70*q, -142,80*q, -150,62*q, -118,44*q, -90,30*q]);
  }
  forma(g, pelle, [84,-24, 120,-33, 156,-27, 176,-11, 180,0, 176,11, 156,27, 120,33, 84,24]);
  const placca = (p, c) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i+1]); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = '#d8b878'; g.lineWidth = 2; g.stroke(); };
  for (const [x, y, a] of [[118,0,17],[144,-14,11],[144,14,11],[108,-21,11],[108,21,11],[164,0,9]]) punto(g, '#5c3a1c', x, y, a, a*.75);
  for (const q of [-1, 1]) { punto(g, '#e8d098', 150, 23*q, 7, 5); punto(g, '#140a04', 152, 23*q, 4.5, 3.5); }
  const guscio = [108,0, 96,-44, 56,-74, -4,-78, -62,-58, -108,-24, -122,0, -108,24, -62,58, -4,78, 56,74, 96,44];
  forma(g, '#4a2a12', guscio);
  g.save(); liscia(g, guscio); g.clip();
  for (const q of [-1, 1]) [[68,100],[36,68],[0,36],[-38,0],[-78,-38]].forEach(([a, b], i) =>   // 5 coppie di placche costali
    placca([a,22*q, b,22*q, b+5,44*q, (a+b)/2+4,66*q - (i === 4 ? 18*q : 0), a+4,44*q], i % 2 ? '#8c5420' : '#a0662a'));
  [-96,-60,-24,12,48].forEach((x, i) => placca([x,0, x+8,-22, x+30,-22, x+38,0, x+30,22, x+8,22], i % 2 ? '#a86c2c' : '#965c24'));
  g.restore();
  liscia(g, guscio); g.strokeStyle = '#c49450'; g.lineWidth = 7; g.stroke();
  for (let i = 0; i < 24; i++) { const a = i/24*T, x = Math.cos(a)*112 - 6, y = Math.sin(a)*76; tratto(g, '#4a2a12', 2.5, [x*.93,y*.93, x*1.04,y*1.04]); }
  g.fillStyle = sfuma(g, 0, -80, 0, 80, [[0, 'rgba(255,240,190,.3)'], [.5, 'rgba(255,240,190,0)'], [1, 'rgba(10,20,30,.35)']]);
  liscia(g, guscio); g.fill();
};

SFONDI.tramonto = (g, r, fill) => {
  fill('#f0a060', '#081440');
  g.fillStyle = sfuma(g, 0, 0, 0, H, [[0, '#f8b868'], [.2, '#b86c6c'], [.5, '#4c3c70'], [1, '#0a1038']]); g.fillRect(0, 0, W, H);
  const sole = g.createRadialGradient(W*.66, 0, 0, W*.66, 0, W*.36);
  sole.addColorStop(0, 'rgba(255,250,210,1)'); sole.addColorStop(.2, 'rgba(255,214,130,.8)'); sole.addColorStop(1, 'rgba(255,170,90,0)');
  g.fillStyle = sole; g.fillRect(0, 0, W, H);
  for (let y = H*.2; y > 0; y -= 4 + (H*.2 - y)*.09) for (let x = r()*80 - 80; x < W; ) {
    const v = 1 - y/(H*.2), l = 25 + r()*60 + v*90, d = Math.abs(x - W*.66)/(W*.5);
    tratto(g, r() < .6 ? `rgba(255,236,180,${Math.max(.08, .7 - d*.55)})` : 'rgba(90,30,70,.22)', 1.5 + v*7, [x,y, x+l*.3,y - 2 - v*7, x+l*.7,y + 2 + v*5, x+l,y]);
    x += l + 10 + r()*50; }
  raggi(g, r, '255,220,150', 9, .2, W, H);
  for (const [x, y, s, a] of [[.3,.38,1.5,-.3], [.47,.53,1.2,-.08], [.19,.62,.8,.14]])
    posa(g, W*x, H*y, s, a, () => delfino(g, '#2a1c4c', '#6c4c74', 'rgba(255,200,130,.75)'));
};

SFONDI.balene = (g, r, fill) => {
  fill('#4aa0d0', '#020e24'); raggi(g, r, '220,245,255', 12, .2, W, H);
  posa(g, W*.73, H*.2, .45, -.04, () => megattera(g, '#2c6088', '#4c84a8', '#5c94b4', 'rgba(190,230,250,.2)'));
  posa(g, W*.4, H*.45, 1.55, -.06, () => megattera(g, '#0c2a46', '#54809c', '#9cc0d4', 'rgba(170,220,250,.45)'));
  posa(g, W*.64, H*.66, .66, -.08, () => megattera(g, '#14395a', '#628ca8', '#a4c8da', 'rgba(170,220,250,.4)'));
  for (let i = 0; i < 160; i++) punto(g, 'rgba(210,240,255,.3)', r()*W, r()*H, .8 + r()*1.8);
  g.fillStyle = sfuma(g, 0, H*.75, 0, H, [[0, 'rgba(2,14,36,0)'], [1, '#020a1a']]); g.fillRect(0, H*.75, W, H*.25);
};

SFONDI.sargassi = (g, r, fill) => {
  const rnd = (a, b) => a + r()*(b - a);
  fill('#6cc0dc', '#032236'); raggi(g, r, '240,255,220', 8, .22, W, H);
  const ramo = (x, y, a, n, c) => { for (let i = 0; i < n; i++) {
    const nx = x + Math.cos(a)*13, ny = y + Math.sin(a)*13; tratto(g, '#7a5a14', 2.5, [x,y, nx,ny]);
    const q = i % 2 ? 1 : -1, l = rnd(17, 30);
    posa(g, nx, ny, 1, a + q*rnd(.7, 1.3), () => { g.fillStyle = c[Math.floor(r()*c.length)]; g.beginPath(); g.moveTo(0, 0);
      for (let t = 1; t <= 5; t++) g.lineTo(l*t/6, -(t % 2 ? 5 : 2.5)); g.lineTo(l, 0);
      for (let t = 5; t >= 1; t--) g.lineTo(l*t/6, t % 2 ? 5 : 2.5); g.fill(); });
    if (r() < .28) { const bx = nx + rnd(-10, 10), by = ny + rnd(-10, 10); tratto(g, '#7a5a14', 1.5, [nx,ny, bx,by]); punto(g, '#d8b040', bx, by, 4.5); punto(g, '#f8e488', bx - 1.5, by - 1.5, 1.6); }
    x = nx; y = ny; a += rnd(-.35, .35); } };
  const zolla = (x, y, R, c) => { for (let i = 0; i < R*.45; i++) { const a = rnd(0, T), d = Math.sqrt(r())*R; ramo(x + Math.cos(a)*d, y + Math.sin(a)*d*.35, rnd(0, T), 3 + Math.floor(r()*6), c); } };
  const C = ['#8a6814', '#b08820', '#d0a830', '#e4c24c'];
  for (let n = 0; n < 9; n++) { const x = (n + r())*W/9; zolla(x, rnd(5, 55), rnd(80, 140), C);
    for (let j = 0; j < 2; j++) ramo(x + rnd(-70, 70), rnd(50, 90), rnd(1.2, 1.9), 4 + Math.floor(r()*7), C); }
  zolla(W*.2, H*.34, 55, C); zolla(W*.88, H*.62, 40, ['#5c6434', '#7c7c34', '#94903c']);
  posa(g, W*.58, H*.5, 1.25, -.3, () => tartaruga(g, r));
};

SFONDI.notturna = (g, r, fill) => {
  fill('#0c1a44', '#01030a');
  const rnd = (a, b) => a + r()*(b - a), pick = l => l[Math.floor(r()*l.length)];
  const alone = (x, y, R, rgb, a) => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, R*2, R*2); };
  alone(W*.62, -60, W*.42, '120,170,255', .45); raggi(g, r, '150,190,255', 7, .1, W, H);
  const roccia = (x, y, rx, ry, c) => { const p = []; for (let i = 0; i < 34; i++) { const a = i/34*T, q = rnd(.82, 1.12) + Math.sin(a*5 + x)*.07; p.push(x + Math.cos(a)*rx*q, y + Math.sin(a)*ry*q); }
    forma(g, sfuma(g, 0, y - ry, 0, y + ry*.6, [[0, c], [1, '#03050e']]), p);
    for (let i = 0; i < rx*.5; i++) punto(g, pick(['rgba(120,150,230,.16)', 'rgba(0,0,0,.35)', 'rgba(150,70,170,.2)']), x + rnd(-.75, .75)*rx, y + rnd(-.75, .4)*ry, rnd(2, 8), rnd(2, 5)); };
  const rami = (x, y, a, l, w, c, punta, d) => { const ex = x + Math.cos(a)*l, ey = y + Math.sin(a)*l; tratto(g, c, w, [x,y, ex,ey]);
    if (d) for (const k of [-1, 0, 1]) { if (k || r() < .5) rami(ex, ey, a + k*rnd(.35, .7) + (-1.57 - a)*.2, l*rnd(.65, .85), w*.7, c, punta, d - 1); } else punto(g, punta, ex, ey, w*.75); };
  const cespuglio = (x, y, l, w, c, punta) => { for (let i = 0; i < 7; i++) rami(x + (i - 3)*w*.6, y, -1.57 + (i - 3)*.3 + rnd(-.1, .1), l*rnd(.55, .85), w*.8, c, punta, 2); punto(g, c, x, y, w*2.6, w); };
  const cervello = (x, y, R, c, riga) => { const d = [x - R*1.2,y, x - R,y - R*.7, x - R*.3,y - R, x + R*.5,y - R*.93, x + R*1.1,y - R*.55, x + R*1.2,y, x,y + R*.25];
    forma(g, c, d); g.save(); liscia(g, d); g.clip();
    for (let Y = y - R; Y < y + R*.3; Y += R*.2) { const p = []; for (let X = x - R*1.3; X < x + R*1.3; X += R*.16) p.push(X, Y + rnd(-R*.11, R*.11)); tratto(g, riga, R*.055, p); }
    g.fillStyle = sfuma(g, 0, y - R, 0, y + R*.25, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,10,.75)']]); g.fillRect(x - R*1.4, y - R*1.1, R*2.8, R*1.5); g.restore(); };
  const anemone = (x, y, s, c, punta) => { for (let i = 0; i < 34; i++) { const a = -1.57 + rnd(-1.5, 1.5), l = s*rnd(.55, 1), ex = x + Math.cos(a)*l, ey = y + Math.sin(a)*l;
      tratto(g, c, s*.075, [x + rnd(-s, s)*.25, y, (x + ex)/2 + rnd(-s, s)*.15, (y + ey)/2 - s*.12, ex, ey]); punto(g, punta, ex, ey, s*.055); }
    punto(g, '#1a0c2c', x, y + s*.08, s*.42, s*.2); };
  const tavolo = (x, y, s, c, punta) => { forma(g, '#2c1438', [x - s*.3,y, x - s*.1,y - s*.3, x - s*.18,y - s*.6, x + s*.18,y - s*.6, x + s*.1,y - s*.3, x + s*.3,y]);
    forma(g, c, [x - s,y - s*.7, x - s*.5,y - s*.82, x + s*.4,y - s*.84, x + s,y - s*.72, x + s*.5,y - s*.58, x,y - s*.52, x - s*.55,y - s*.6]);
    for (let i = 0; i < 90; i++) { const u = rnd(-.95, .95), X = x + u*s, Y = y - s*.7 + rnd(-.1, .08)*s*(1 - u*u*.5), h = rnd(.07, .17)*s; tratto(g, c, s*.035, [X,Y, X + u*s*.05,Y - h]); punto(g, punta, X + u*s*.05, Y - h, s*.016); } };
  g.save(); g.translate(0, -H*.18);
  roccia(W*.2, H*.84, 300, 150, '#152050'); roccia(W*.74, H*.82, 340, 170, '#152050'); roccia(W*.5, H*.93, 320, 100, '#121a42');
  cespuglio(W*.27, H*.71, 38, 8, '#283a7c', '#5c80d0', 3); cespuglio(W*.66, H*.66, 42, 9, '#283a7c', '#5c80d0', 3);
  roccia(W*.06, H*.95, 280, 170, '#1a2050'); roccia(W*.93, H*.96, 300, 210, '#1a2050'); roccia(W*.42, H, 260, 100, '#181c46'); roccia(W*.66, H*1.01, 250, 110, '#181c46');
  alone(W*.12, H*.73, 190, '40,255,190', .2); cespuglio(W*.11, H*.83, 66, 15, '#12a888', '#b8fff0', 3);
  alone(W*.87, H*.72, 210, '255,70,190', .2); tavolo(W*.88, H*.84, 150, '#8c2c78', '#ff90e0');
  cervello(W*.27, H*.93, 74, '#14503c', '#48e890');
  alone(W*.4, H*.87, 140, '150,110,255', .28); anemone(W*.4, H*.92, 140, '#6c50d8', '#d8c8ff');
  cespuglio(W*.56, H*.93, 44, 11, '#c85818', '#ffd080', 3);
  cervello(W*.71, H*.95, 62, '#3c1c54', '#c070f0');
  alone(W*.78, H*.86, 110, '40,255,190', .25); anemone(W*.79, H*.9, 72, '#149c80', '#c0fff0');
  anemone(W*.04, H*.93, 80, '#a82c7c', '#ffc0e8'); cespuglio(W*.96, H*.95, 46, 11, '#2858c0', '#a0d8ff', 3);
  g.restore();
  for (let i = 0; i < 260; i++) { const x = r()*W, y = r()*H; punto(g, `rgba(150,220,255,${rnd(.1, .5)})`, x, y, rnd(.7, 2)); }
};

const pesciolini = (g, r, c, x, y, n, s) => { for (let i = 0; i < n; i++) posa(g, x + (r() - .5) * 260, y + (r() - .5) * 90, s * (.6 + r() * .7), (r() - .5) * .2, () => { punto(g, c, 0, 0, 9, 3.4); forma(g, c, [-7,0, -15,-5, -13,0, -15,5]); }); };

SFONDI.blu = (g, r, fill) => {
  fill('#4fb0dc', '#021026'); raggi(g, r, '220,245,255', 11, .18, W, H);
  posa(g, W*.66, H*.4, 1.7, -.12, () => {
    forma(g, sfuma(g, 0, -90, 0, 90, [[0, '#0d3154'], [1, '#2a5f84']]), [110,0, 60,-22, 10,-40, -40,-110, -52,-40, -80,-12, -190,-2, -80,10, -52,38, -40,108, 10,42, 60,22]);
    forma(g, '#0d3154', [100,-14, 134,-22, 116,-4]); forma(g, '#0d3154', [100,14, 134,22, 116,4]);
    tratto(g, 'rgba(170,220,250,.45)', 2.5, [108,-2, 60,-22, 10,-40, -40,-108]);
  });
  posa(g, W*.2, H*.22, .6, .05, () => megattera(g, '#1f5078', '#3c749c', '#5488ac', 'rgba(190,230,250,.2)'));
  pesciolini(g, r, 'rgba(8,40,66,.75)', W*.28, H*.5, 60, 1.3); pesciolini(g, r, 'rgba(10,52,84,.55)', W*.82, H*.22, 45, .9);
  for (let i = 0; i < 160; i++) punto(g, 'rgba(210,240,255,.3)', r()*W, r()*H, .8 + r()*1.6);
};

SFONDI.scogliera = (g, r, fill) => {
  fill('#3a9cc8', '#08284a'); raggi(g, r, '220,245,255', 9, .16, W, H);
  const rnd = (a, b) => a + r() * (b - a), pick = l => l[Math.floor(r() * l.length)];
  const ramo = (x, y, a, l, w, c, d) => { const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l; tratto(g, c, w, [x, y, ex, ey]);
    if (d) for (const k of [-.55, .1, .6]) ramo(ex, ey, a + k + rnd(-.2, .2), l * .72, w * .68, c, d - 1); else punto(g, 'rgba(255,240,230,.55)', ex, ey, w * 1.1); };
  [[.56, '#2b6286', ['#3f7b9c', '#56789c'], .7], [.65, '#2a4c68', ['#a8607c', '#b08858', '#6c64a4', '#4c8c80'], .95], [.74, '#1c3048', ['#e0646c', '#e89c4c', '#9c68c8', '#3cb49c'], 1.2]].forEach(([alt, roccia, colori, s]) => {
    const cima = [-60, H]; for (let x = -60; x <= W + 60; x += W / 9) cima.push(x + rnd(-40, 40), H * alt + rnd(-70, 60) - (Math.abs(x - W / 2) > W * .3 ? 60 : 0));
    cima.push(W + 60, H); forma(g, roccia, cima);
    for (let i = 2; i < cima.length - 2; i += 2) { const x = cima[i] + rnd(-30, 30), y = cima[i + 1] + 16, c = pick(colori);
      if (r() < .6) ramo(x, y, -Math.PI / 2 + rnd(-.25, .25), 30 * s, 9 * s, c, 2);
      else for (let j = 0; j < 7; j++) punto(g, c, x + rnd(-40, 40) * s, y - rnd(0, 22) * s, rnd(14, 24) * s, rnd(11, 18) * s);
      punto(g, roccia, x, y + 14, 50 * s, 20 * s); }
  });
  pesciolini(g, r, 'rgba(255,214,110,.75)', W*.3, H*.3, 28, 1); pesciolini(g, r, 'rgba(10,48,76,.6)', W*.7, H*.2, 36, .9);
};

const rupi = (g, r, c, alt, amp) => { const p = [-60, H]; for (let x = -60; x <= W + 60; x += W / 10) p.push(x, H * alt + (r() - .5) * amp); p.push(W + 60, H); forma(g, c, p); };
const lumi = (g, r, rgb, n, y0, y1) => { for (let i = 0; i < n; i++) { const x = r() * W, y = H * (y0 + r() * (y1 - y0)), s = 2 + r() * 3; punto(g, `rgba(${rgb},.14)`, x, y, s * 4); punto(g, `rgba(${rgb},.9)`, x, y, s); } };

SFONDI.laguna = (g, r, fill) => {
  fill('#8ae8dc', '#146080'); raggi(g, r, '255,255,235', 12, .24, W, H);
  rupi(g, r, 'rgba(60,150,150,.55)', .52, 90); rupi(g, r, '#2c7480', .64, 70);
  pesciolini(g, r, 'rgba(255,225,120,.85)', W*.25, H*.3, 40, 1.2); pesciolini(g, r, 'rgba(20,90,110,.7)', W*.72, H*.42, 50, 1);
};

SFONDI.grotta = (g, r, fill) => {
  fill('#1d6a90', '#020b16'); raggi(g, r, '190,235,255', 4, .28, W, H);
  forma(g, '#07141f', [-60,-60, W*.45,-60, W*.3,H*.12, W*.17,H*.2, W*.13,H*.5, W*.2,H*.75, W*.1,H+60, -60,H+60]);
  forma(g, '#07141f', [W+60,-60, W*.6,-60, W*.72,H*.16, W*.86,H*.3, W*.83,H*.6, W*.92,H+60, W+60,H+60]);
  rupi(g, r, '#0a1c2a', .66, 120); lumi(g, r, '90,230,220', 45, .15, .65);
};

// ---- foresta: mangrovie, rovine, notte ----
// ramo che si assottiglia lungo una curva di Bezier (p = [x0,y0, x1,y1, x2,y2, x3,y3])
const ramo = (g, c, w0, w1, p) => {
  const at = (t, i) => { const u = 1 - t; return u*u*u*p[i] + 3*u*u*t*p[i+2] + 3*u*t*t*p[i+4] + t*t*t*p[i+6]; };
  g.strokeStyle = c; g.lineCap = 'round';
  for (let k = 0; k < 24; k++) { g.lineWidth = w0 + (w1 - w0) * k / 23; g.beginPath(); g.moveTo(at(k/24, 0), at(k/24, 1)); g.lineTo(at((k+1)/24, 0), at((k+1)/24, 1)); g.stroke(); }
};
const chioma = (g, r, x, y, rx, ry, n, colori) => { for (let i = 0; i < n; i++) { const a = r() * T, d = Math.sqrt(r()); punto(g, colori[i % colori.length], x + Math.cos(a)*d*rx, y + Math.sin(a)*d*ry, 9 + r()*9, 4 + r()*4, r()*3); } };
// una mangrovia: tronco storto che si divide in radici irregolari, ognuna con qualche biforcazione
const mangrovia = (g, r, x, nodo, s, colore, luce) => {
  const fondo = H * .94, radici = 6 + Math.floor(r() * 3), piega = (r() - .5) * 120 * s;
  ramo(g, colore, 52*s, 34*s, [x + piega, -30, x - piega*.6, nodo*.35, x + piega*.5, nodo*.7, x, nodo]);
  for (const d of [-1, 1]) ramo(g, colore, 18*s, 3*s, [x + piega*.2, nodo*(.3 + r()*.3), x + d*50*s, nodo*.2, x + d*110*s, nodo*.25, x + d*(140 + r()*110)*s, -20]);
  for (let i = 0; i < radici; i++) {
    const d = i % 2 ? 1 : -1, largo = d * (25 + r()*200) * s, y0 = nodo - r()*140*s;
    const mx = x + largo * (.5 + r()*.2), my = nodo + (20 + r()*190)*s, fx = x + largo + d*r()*50*s;
    const su = [x, y0, x + largo*.15, y0 + 20*s, mx - d*10*s, my - (60 + r()*70)*s, mx, my];
    const giu = [mx, my, mx + d*(10 + r()*25)*s, my + 60*s, fx - d*(r()*60)*s, fondo - 90, fx, fondo + r()*30];
    ramo(g, colore, (24 - i*1.5)*s, 12*s, su); ramo(g, colore, 12*s, 4*s, giu);
    if (r() < .7) ramo(g, colore, 7*s, 2*s, [mx, my, mx - d*30*s, my + 40*s, mx - d*(10 + r()*60)*s, fondo - 100, mx - d*(20 + r()*70)*s, fondo + 20]);
    if (luce && i < 4) ramo(g, luce, 3*s, 1, su.map((v, k) => v + (k % 2 ? -5*s : -3*s)));
  }
  punto(g, colore, x, nodo - 6*s, 19*s, 24*s);
};
SFONDI.mangrovie = (g, r, fill) => {
  fill('#8db27a', '#1d2a18'); raggi(g, r, '240,250,200', 7, .16, W, H);
  for (let i = 0; i < 6; i++) mangrovia(g, r, W*(i + r()*.6 + .2)/6, H*(.3 + r()*.1), .45, '#5f7c50');
  rupi(g, r, 'rgba(45,70,40,.55)', .72, 40);
  mangrovia(g, r, W*.14, H*.33, 1.05, '#3d2a1a', '#8a6a44');
  mangrovia(g, r, W*.58, H*.27, .75, '#54402a', '#8f7650');
  mangrovia(g, r, W*.9, H*.38, 1.2, '#2f2014', '#75573a');
  for (let i = 0; i < 9; i++) chioma(g, r, W*(i + r())/9, 5 + r()*35, 120, 55, 60, ['#1f4a24', '#2f6a30', '#4a8a3c']);
};

const rocchio = (g, x, y, w, h, c) => { g.fillStyle = sfuma(g, x - w/2, 0, x + w/2, 0, [[0, c[0]], [.35, c[1]], [1, c[2]]]); g.fillRect(x - w/2, y, w, h); };
const colonna = (g, r, x, base, alt, w, c, intera) => {
  const cima = base - alt;
  rocchio(g, x, base - 26, w*1.5, 26, c); rocchio(g, x, base - 44, w*1.22, 18, c);
  rocchio(g, x, cima, w, alt - 44, c);
  g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 3;
  for (const f of [-.28, 0, .28]) { g.beginPath(); g.moveTo(x + f*w, cima + 8); g.lineTo(x + f*w, base - 46); g.stroke(); }
  for (let y = base - 140; y > cima + 40; y -= 100) { g.beginPath(); g.moveTo(x - w/2, y); g.lineTo(x + w/2, y + (r()-.5)*5); g.stroke(); }
  if (intera) { rocchio(g, x, cima - 18, w*1.3, 18, c); rocchio(g, x, cima - 40, w*1.62, 22, c); }
  else forma(g, c[1], [x - w/2, cima + 6, x - w*.2, cima - 26, x + w*.05, cima - 4, x + w*.3, cima - 16, x + w/2, cima + 6]);
  chioma(g, r, x - w*.3, intera ? cima - 40 : cima, w*.6, 12, 22, ['#3f7a34', '#5a9440']);
  ramo(g, '#3f7a34', 5, 1, [x - w*.4, intera ? cima - 30 : cima, x - w, cima + 60, x - w*.2, cima + 120, x - w*.55, cima + 190]);
};
SFONDI.rovine = (g, r, fill) => {
  fill('#86a870', '#16261a'); raggi(g, r, '235,245,190', 8, .15, W, H);
  const lontano = ['#5d7a58', '#688562', '#4d6a4c'], vicino = ['#8b9478', '#a7ae8e', '#4f5a48'], base = H * .92;
  for (let i = 0; i < 6; i++) colonna(g, r, W*(i + .3 + r()*.4)/6, base - 40, 340 + r()*170, 34, lontano, r() < .4);
  rupi(g, r, 'rgba(40,62,40,.6)', .74, 35);
  // tempio: due colonne con architrave spezzato
  colonna(g, r, W*.17, base, H*.64, 74, vicino, true); colonna(g, r, W*.34, base, H*.64, 74, vicino, true);
  const tetto = base - H*.64 - 40;
  forma(g, '#9aa283', [W*.17-80,tetto-46, W*.26,tetto-50, W*.34+55,tetto-44, W*.34+80,tetto-22, W*.34+60,tetto, W*.26,tetto+2, W*.17-80,tetto]);
  chioma(g, r, W*.25, tetto - 46, 200, 14, 70, ['#3f7a34', '#5a9440', '#2f602a']);
  colonna(g, r, W*.72, base, H*.44, 70, vicino, false);
  colonna(g, r, W*.9, base, H*.58, 66, vicino, true);
};

SFONDI.notte = (g, r, fill) => {
  fill('#1d4a66', '#02080c');
  const luna = g.createRadialGradient(W*.62, 0, 10, W*.62, 0, H*.8);
  luna.addColorStop(0, 'rgba(200,225,255,.55)'); luna.addColorStop(1, 'rgba(200,225,255,0)'); g.fillStyle = luna; g.fillRect(0, 0, W, H);
  raggi(g, r, '170,200,255', 6, .1, W, H);
  for (let i = 0; i < 5; i++) mangrovia(g, r, W*(i + r()*.6 + .2)/5, H*(.3 + r()*.12), .5, '#143442');
  mangrovia(g, r, W*.12, H*.34, 1.1, '#050f10', '#2c5f6a');
  mangrovia(g, r, W*.86, H*.3, 1, '#061214', '#2c5f6a');
  for (let i = 0; i < 8; i++) chioma(g, r, W*(i + r())/8, 5 + r()*30, 130, 55, 55, ['#040d0d', '#0a1c1a']);
  rupi(g, r, '#050d0c', .72, 50); lumi(g, r, '110,255,190', 35, .5, .7); lumi(g, r, '150,190,255', 18, .15, .55);
};
})();