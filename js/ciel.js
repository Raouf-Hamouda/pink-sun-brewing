/* Les ciels : the opening and the four skies. Every shape comes from the labels: disc, reflection, sticks, fan, eclipse, constellation. */
(function (root) {
'use strict';
const S = root.Soleil, A = root.Anime, D = root.SOLEIL, { clamp, mix } = S, TAU = Math.PI * 2;
const C = { encre: '#2B2B2A', creme: '#FEF2FA', rose: '#F981CB', rosepale: '#FCC0E5', violet: '#7B54C6', lilas: '#C6B0EA', jaune: '#FFB017', soleil: '#FFC95E', bleu: '#4271E5', ciel: '#A0B8F2', vert: '#249255', menthe: '#9FD6B4', orange: '#FD6A03', peche: '#FEB481' };
const still = () => A.still(), smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, pop = u => u <= 0 ? 0 : 1 - Math.exp(-5.2 * u) * Math.cos(7.2 * u);

/* one clock for everything that lives on the page; it stops as soon as nothing asks for it */
const vivants = new Set(); let run = false, last = 0, gele = null, defile = -1e4;
/* `calme` = nothing but slow breathing: it is drawn thirty times a second and rests while the page scrolls. Nobody sees it, the phone feels it */
function clock(now) { const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; vivants.forEach(f => { let d = dt; if (f.calme && f.calme()) { f.du = (f.du || 0) + dt; if (now - defile < 140 || f.du < .029) return; d = Math.min(.05, f.du); f.du = 0; } else if (f.du) { d = Math.min(.05, dt + f.du); f.du = 0; } if (f(d, now / 1000) === false) vivants.delete(f); }); if (vivants.size && !document.hidden) requestAnimationFrame(clock); else run = false; }
function vis(f) { if (gele && !f.libre) { gele.add(f); return; } vivants.add(f); if (!run && !document.hidden) { run = true; last = performance.now(); requestAnimationFrame(clock); } }
(root.DEFILE || root).addEventListener('scroll', () => { defile = performance.now(); }, { passive: true });
/* while a page leaves, only what is marked `libre` moves; `garde` = starts again afterwards */
const geler = () => { gele = gele || new Set(); vivants.forEach(f => { if (f.libre) return; vivants.delete(f); if (f.garde) gele.add(f); }); }, degeler = () => { const g = gele; gele = null; if (g) g.forEach(vis); };
document.addEventListener('visibilitychange', () => { if (!document.hidden && vivants.size && !run) { run = true; last = performance.now(); requestAnimationFrame(clock); } });

/* where the header ends; what can be read between the clock and the bar of the browser */
const tete = () => root.ECRAN ? root.ECRAN.haut : 72, svh = () => root.ECRAN ? root.ECRAN.libre : root.innerHeight;
/* a picture ready to be drawn at once. On line it is fetched and unpacked beside the page, which never waits for it; opened from the disk, one by one, when nothing moves. `vite` = the page that comes in is waiting for it */
const repos = () => new Promise(ok => { const f = () => root.Page && root.Page.passe ? setTimeout(f, 120) : ok(); root.requestIdleCallback ? requestIdleCallback(f, { timeout: 700 }) : setTimeout(f, 30); }), simple = src => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = src; }); let file = Promise.resolve();
const net = (src, vite) => !root.createImageBitmap ? simple(src) : location.protocol === 'file:' ? vite ? simple(src).then(i => createImageBitmap(i).catch(() => i)) : (file = file.catch(() => {}).then(() => simple(src)).then(i => repos().then(() => createImageBitmap(i)).catch(() => i))) : fetch(src).then(r => r.blob()).then(b => createImageBitmap(b)).catch(() => simple(src));
/* the outline of his crown, ten rays, used as a wave */
const P = 2 * D.n, RR = [], AA = []; for (let j = 0; j < 10; j++) { const q = j === 6 ? 7 : j, sh = j === 6 ? -TAU / 10 : 0; for (let m = 0; m < P; m += 2) { RR.push(D.crown.o[q][0][m]); AA.push(D.crown.o[q][1][m] + sh); } }
function onde(c, x, y, s, rot, k, col) { c.beginPath(); for (let i = 0; i < RR.length; i++) { const r = (545 + (RR[i] - 545) * k) * s, a = AA[i] + rot; c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } c.closePath(); c.fillStyle = col; c.fill(); }
function lens(c, x, y, w, h) { c.moveTo(x - w, y); c.quadraticCurveTo(x, y - h * 2, x + w, y); c.quadraticCurveTo(x, y + h * 2, x - w, y); }
function toile(cv, max = 3) { const r = cv.getBoundingClientRect(), d = Math.min(max, root.devicePixelRatio || 1, r.width > 1900 ? 1.5 : 3), w = Math.round(r.width * d), h = Math.round(r.height * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } return { W: r.width, H: r.height, d }; }

/* ------------------------------------------------------------------ the opening
   He is already there. Everything comes from behind his back: a bottle to the left, one to the right, again, then the sun. */
const T4 = [.80, 1.18, 1.56, 1.94], JOUR = 2.62;                          // Solstice, Green Ray, Mirage, Zodiac, then the sun
const TOUR = (() => {
  const { keys } = S, END = 4.7, DT = A.DT, n = Math.round(END / DT) + 1, F = [], flesh = new A.Flesh();
  const tilt = keys([[0, 0, 0], [.50, 0, 0], [.68, .075, 0], [.90, -.115, 0], [1.05, -.085, 0], [1.28, .115, 0], [1.43, .085, 0], [1.66, -.115, 0], [1.81, -.085, 0], [2.04, .115, 0], [2.36, -.01, 0], [2.62, .012, 0], [3.0, -.012, 0], [3.4, 0, 0], [END, 0, 0]]);
  const y = keys([[0, 0, 0], [.46, 0, 0], [.68, 44, 0], [.88, -8, 0], [1.06, 36, 0], [1.26, -8, 0], [1.44, 36, 0], [1.64, -8, 0], [1.82, 36, 0], [2.02, -8, 0], [2.22, 12, 0], [2.50, 62, 0], [2.78, -20, 0], [3.12, 4, 0], [3.4, 0, 0], [END, 0, 0]]);
  const gx = keys([[0, .52, 0], [.38, .52, 0], [.50, -1, 0], [.98, -1, 0], [1.07, 1, 0], [1.36, 1, 0], [1.45, -1, 0], [1.74, -1, 0], [1.83, 1, 0], [2.18, 1, 0], [2.30, .05, 0], [3.16, .05, 0], [3.34, .52, 0], [END, .52, 0]]), gy = keys([[0, -.46, 0], [.38, -.46, 0], [.50, .02, 0], [2.18, .10, 0], [2.32, -.92, 0], [3.16, -.92, 0], [3.34, -.46, 0], [END, -.46, 0]]);
  const brow = keys([[0, 0, 0], [.40, 0, 0], [.56, .7, 0], [.74, -.45, 0], [1.94, -.45, 0], [2.16, .2, 0], [2.36, .85, 0], [3.1, .85, 0], [3.5, 0, 0], [END, 0, 0]]), sq = keys([[0, 0, 0], [.6, 0, 0], [.74, .5, 0], [1.96, .5, 0], [2.16, 0, 0], [END, 0, 0]]);
  const mouth = keys([[0, 1, 0], [.44, 1, 0], [.62, .82, 0], [.88, 1.16, 0], [2.04, 1.16, 0], [2.42, .74, 0], [2.86, 1.30, 0], [3.3, 1.24, 0], [3.8, 1, 0], [END, 1, 0]]);
  const turn = t => t >= JOUR ? 9 + 10 * (1 - Math.pow(1 - clamp((t - JOUR) / 1.35, 0, 1), 3)) : t >= T4[3] - .05 ? 9 : t >= T4[2] - .05 ? 7 : t >= T4[1] - .05 ? 9 : t >= T4[0] - .05 ? 7 : 8, X = t => tilt(t) * 420;
  for (let i = 0; i < n; i++) { const t = i * DT, e = .012, ax = (X(t + e) - 2 * X(t) + X(Math.max(0, t - e))) / (e * e), ay = (y(t + e) - 2 * y(t) + y(Math.max(0, t - e))) / (e * e); flesh.go(turn(t), ax, ay); const bl = [[.16, .17], [2.30, .15], [3.52, .17]].reduce((m, [a, d]) => Math.max(m, Math.sin(Math.PI * clamp((t - a) / d, 0, 1))), 0);
    F.push({ p: flesh.put({ phase: 8, x: 0, bx: X(t), y: y(t), tilt: tilt(t), gx: gx(t), gy: gy(t), brow: [brow(t), brow(t)], browTilt: sq(t) * .25, squint: sq(t) * .6, mouth: mouth(t), smile: 0, yaw: gx(t) === .52 ? 0 : clamp((gx(t) - .52) * .09, -.13, .05), pitch: clamp((gy(t) + .46) * .10, -.06, .06), blink: [bl, bl] }), l: {}, b: null }); }
  const out = 70; for (let i = n - out; i < n; i++) { const w = 1 - (i - (n - out) + 1) / out, k = w * w * (3 - 2 * w), p = F[i].p; p.turn = 19 + (p.turn - 19) * k; p.bend = p.bend.map(v => v * k); p.fx *= k; p.fy *= k; p.sq *= k; }
  return { F, from: 0, dur: END };
})();
class Aube {
  constructor(sec) {
    this.sec = sec; this.back = sec.querySelector('.fond'); this.cx = this.back.getContext('2d'); this.b = [...sec.querySelectorAll('.b')]; this.right = sec.querySelector('.suite'); this.left = sec.querySelector('.debut'); this.t = 0;
    this.lui = new A.Logo(sec.querySelector('.devant'), { film: TOUR, letters: null, place: (l, r, d) => this.place(l, r, d), after: (l, f) => this.after(l, f) }); A.watch.push(this.lui);
    this.seen = true; this.loop = dt => { this.t += dt; this.draw(); return this.seen; }; this.loop.calme = () => this.jour > 3 && !this.lui.on; new IntersectionObserver(e => { this.seen = e[e.length - 1].isIntersecting; if (this.seen && !still()) vis(this.loop); }).observe(sec);
    this.lui.cv.style.pointerEvents = 'none'; const lui = sec.querySelector('.lui'); if (lui) { lui.addEventListener('click', () => this.lui.tour(10)); this.hot = lui; }
  }
  place(l, r, d) {
    const W = r.width, H = r.height, cote = A.couche(), ph = A.petit() && !cote, voir = this.sec.querySelector('.voir'), sol = ph && voir ? H - voir.offsetTop + 22 : 0; this.W = W; this.H = H; this.ph = ph; const h1 = this.sec.querySelector('h1');
    const ho = ph ? h1.offsetTop + h1.offsetHeight + 26 : 0, hm = ph ? Math.min(H * .46, W * .76, (H - sol - 14 - ho) / 1.16) : cote ? Math.min(H * .62, W * .30) : Math.min(H * .70, W * .39, (H * .955 - 26 - Math.max(...[this.left, this.right].map(e => e.offsetTop + e.offsetHeight))) / .88), k = hm / 1689, cx = cote ? W * .70 : W / 2, G = ph ? H - sol : H * .955; l.k = k * d; l.o.pad = [cx / k - 2352, G / k - 1682, 0, 0]; this.k = k; this.cxp = cx; this.G = G; this.cy = G - (1682 - 728.9) * k;
    const hb = ph ? hm * 1.16 : hm * .88; this.hb = hb; this.X = []; this.b.forEach((e, i) => { const im = e.firstElementChild, w = hb * (+im.getAttribute('width') / +im.getAttribute('height')); e.style.width = w + 'px'; e.style.height = hb + 'px'; const near = ph ? w * .74 : 528 * k + w / 2, step = ph ? w * .56 : w * 1.13, far = ph ? w * .80 : 582 * k + w / 2, s = [-near - step, -near, far, far + step][i], top = G - hb - (ph && (i === 0 || i === 3) ? 14 : 4); e.style.left = cx + s - w / 2 + 'px'; e.style.top = top + 'px'; this.X[i] = [s, top + hb / 2]; });
    if (this.hot) Object.assign(this.hot.style, { left: cx - 380 * k + 'px', top: this.cy - 380 * k + 'px', width: 760 * k + 'px', height: 760 * k + 'px' });
    this.mots = [this.left, this.right].map(e => { const o = e.style.transform; e.style.transform = ''; const q = e.getBoundingClientRect(), z = this.back.getBoundingClientRect(); e.style.transform = o; return [cx - (q.left - z.left + q.width / 2), this.cy - (q.top - z.top + q.height / 2)]; });
    this.g = toile(this.back); this.plein = false; this.draw();
  }
  after(l, f) {
    const t = l.t, fin = t >= TOUR.dur; this.jour = fin ? 9 : t - JOUR; this.p = f ? f.p : {}; this.ombre = [1, 1, 1, 1];
    [2, 0, 1, 3].forEach((ord, i) => {
      const e = this.b[i], u = clamp((t - T4[ord]) / .50, 0, 1), side = i < 2 ? -1 : 1; if (fin) { e.style.transform = ''; e.style.visibility = ''; return; } e.style.visibility = u <= 0 ? 'hidden' : ''; this.ombre[i] = u < .55 ? 0 : (u - .55) / .45; if (u <= 0) return;
      const [s, y1] = this.X[i], dx = -s * (1 - u), y0 = this.cy - this.k * 40 - y1, dy = y0 * (1 - u) - this.hb * .30 * 4 * u * (1 - u), tau = t - T4[ord] - .50, th = tau > 0 ? side * .115 * Math.exp(-4.2 * tau) * Math.sin(14.5 * tau) : 0, a = -side * 3.45 * (1 - u) * (1 - .25 * u) + th, sc = .38 + .62 * (1 - Math.pow(1 - Math.min(1, u * 1.25), 2)), q = this.hb / 2;
      e.style.transform = `translate3d(${(dx + (tau > 0 ? q * Math.sin(th) : 0)).toFixed(2)}px,${(dy + (tau > 0 ? q * (1 - Math.cos(th)) : 0)).toFixed(2)}px,0) rotate(${a.toFixed(4)}rad) scale(${sc.toFixed(4)})`;
    });
    [this.left, this.right].forEach((e, i) => { const v = t - T4[i] - .02; if (fin) { e.style.transform = ''; e.style.visibility = ''; return; } e.style.visibility = v <= 0 ? 'hidden' : ''; if (v <= 0) return; const q = 1 - Math.exp(-8 * v) * Math.cos(5 * v), [mx, my] = this.mots[i]; e.style.transform = `translate3d(${(mx * (1 - q)).toFixed(2)}px,${(my * (1 - Math.min(1, q))).toFixed(2)}px,0) scale(${Math.max(.05, .16 + .84 * q).toFixed(4)})`; });
    if (!this.seen || still()) this.draw();
  }
  draw() {
    if (!this.g) return; const c = this.cx, { W, H, d } = this.g, k = this.k, x = this.cxp, t = still() ? 0 : this.t, repos = this.jour > 8 && !!this.lui && !this.lui.on, bout = repos && this.plein; this.plein = repos; c.setTransform(d, 0, 0, d, 0, 0);
    const j = this.jour === undefined ? -1 : this.jour, u = pop(j * .92), hz = this.ph ? this.G - H * .062 : H * .80, R = this.ph ? W * .455 : Math.min(H * .485, W * .29), m = smooth(j / .9); if (bout) { const y = Math.ceil(hz * d) / d; c.save(); c.beginPath(); c.rect(0, y, W, H - y); c.clip(); }
    // their label, at the size of the window: the sun comes up behind him when he has taken his place, and the ground answers
    c.fillStyle = `rgb(${Math.round(mix(94, 123, m))},${Math.round(mix(60, 84, m))},${Math.round(mix(168, 198, m))})`; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.rect(0, 0, W, hz); c.clip(); c.beginPath(); c.arc(x, mix(hz + R * 1.08, hz - R * .06, u), R, 0, TAU); c.fillStyle = C.jaune; c.fill(); c.restore();
    c.fillStyle = '#5B39A6'; c.fillRect(0, hz, W, H - hz); const LB = [1.19, 1.09, .87, .65, .39], n = 5, dh = (H - hz) / (n + .25); c.beginPath(); for (let i = 0; i < n; i++) { const w = R * LB[i] * smooth(j * 1.25 - .12 - i * .11) * (1 + .022 * Math.sin(t * .9 + i * 1.8)); if (w > 1) { const y = hz + dh * (i + .62), lx = x + 7 * Math.sin(t * .55 + i * 2.1); c.moveTo(lx + w, y); c.ellipse(lx, y, w, dh * .355, 0, 0, TAU); } } c.fillStyle = C.jaune; c.fill();
    c.fillStyle = 'rgba(33,18,66,.55)'; this.b.forEach((e, i) => { const w = e.offsetWidth, o = this.ombre ? this.ombre[i] : 1; if (o <= 0) return; c.beginPath(); c.ellipse(e.offsetLeft + w / 2, e.offsetTop + e.offsetHeight - 3, w * .56 * o, w * .062 * o, 0, 0, TAU); c.fill(); });
    if (this.absent) { if (bout) c.restore(); return; }
    const p = this.p || {}, lx = x + ((p.x || 0) + (p.bx || 0) - 30) * k; c.beginPath(); c.ellipse(lx, this.G + 1, 320 * k, 24 * k, 0, 0, TAU); c.fill(); if (bout) c.restore();
  }
  play() { this.lui.play(0); }
  /* he comes from another page: the bottles and the words are there before him, only he is missing. Then he takes his place, and the bottles feel it */
  attend(o) { this.absent = o; this.lui.cv.style.visibility = o ? 'hidden' : ''; if (this.lui.t < TOUR.dur) { this.lui.t = TOUR.dur; this.lui.hold = false; } this.plein = false; this.after(this.lui, null); this.draw(); }
  prend(sens) {
    const l = this.lui, t0 = performance.now(); l.gx.set(-.05); l.gy.set(.04); l.o.mod = p => { const u = (performance.now() - t0) / 1000, e = Math.exp(-5.5 * u); if (u > 1.4) { l.o.mod = null; return p; } p.brow = [e, e]; p.mouth = (p.mouth || 1) + .36 * e; p.sq = (p.sq || 0) + .085 * Math.exp(-6 * u) * Math.sin(17 * u); return p; }; this.attend(false); l.wake(); l.tour(10);
    this.b.forEach((e, i) => { const c = i < 2 ? -1 : 1, d = Math.abs(this.X[i][0]) / this.W * 170, A = .115 * (c === sens ? 1 : .72); e.style.transformOrigin = `${c < 0 ? 12 : 88}% 99%`; const a = e.animate(Array.from({ length: 31 }, (_, j) => ({ rotate: (c * A * Math.exp(-4.4 * j / 30) * Math.abs(Math.sin(j / 30 * 13.2))).toFixed(4) + 'rad' })), { duration: 1000, delay: d, easing: 'linear' }); a.onfinish = a.oncancel = () => { e.style.transformOrigin = ''; }; });
  }
  dormir(o) { if (o === !!this.dodo) return; this.dodo = o; if (o) { this.back.width = this.back.height = 0; this.lui.cv.width = this.lui.cv.height = 0; this.g = null; } else this.lui.fit(), this.lui.draw(); }
}
root.Ciel = { net, svh, tete, geler, degeler, C, Aube, vis, toile, onde, lens, pop, smooth };
})(window);
/* ------------------------------------------------------------------ the four skies */
(function (root) {
'use strict';
const S = root.Soleil, A = root.Anime, K = root.Ciel, { C, vis, toile, lens, pop, smooth } = K, { clamp, mix } = S, TAU = Math.PI * 2, still = () => A.still();
const disc = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = col; c.fill(); };
const E = {                                                               // colours of each label: ring, oval, corners above and below, then the drawing
  mirage: { anneau: '#FFB017', champ: '#FFCC64', haut: '#A0B8F2', bas: '#1150AA', astre: '#A0B8F2', eau: '#1150AA' },
  solstice: { anneau: '#5E3CA8', champ: '#C6B0EA', haut: '#FCC0E5', bas: '#F981CB', astre: '#F981CB', eau: '#F9D9EC' },
  greenray: { anneau: '#0B7D40', champ: '#9FD6B4', haut: '#FFBE82', bas: '#FD6A03', astre: '#FFAC60', eau: '#FD6A03', rayon: '#CDE9CF' },
  zodiac: { anneau: '#FD6A03', champ: '#FFBB6E', haut: '#FFD86E', bas: '#FFB017', astre: '#FFF6E6', lune: '#FFDE93', eau: '#FFC52B' }
};
/* the frame of every label, measured on the unrolled bottles, in radii of its sun: the oval, its ring that opens into a band, the four corners, the two points */
/* the oval of this window: centre, inner radii, outer radii. On a computer the ring stays under the line of the menu */
function forme(g) { const { x, hz, R, ph, bas } = g; if (ph) { const t = hz - 1.86 * R, b = bas + 8, rx = Math.min(1.62 * R, g.W / 2 - 34), ry = (b - t) / 2; return [x, (t + b) / 2, rx, ry, rx + .22 * R, ry + .20 * R]; } const cy = hz + .40 * R, ay = Math.min(2.45 * R, cy - (g.haut === undefined ? 90 : g.haut)); return [x, cy, 1.50 * R, ay - .22 * R, 1.76 * R, ay]; }
function ovale(c, g) { const f = forme(g); c.beginPath(); c.ellipse(f[0], f[1], f[2], f[3], 0, 0, TAU); }
function cadre(c, g, e, a) {
  const { W, H, x, hz, R, ph } = g, [, oy, , , ax, ay] = forme(g); c.fillStyle = e.anneau; c.fillRect(0, 0, W, H);
  const q = smooth(a * 1.15), yk = -(ph ? .60 : .63) * ay, xk = ax * Math.sqrt(1 - (yk / ay) ** 2), y1 = oy + yk, h = ph ? y1 + .42 * R : hz - .54 * R, th = Math.asin(yk / ay), tx = yk / ay * -ax, ty = Math.sqrt(1 - (yk / ay) ** 2) * ay, tn = Math.hypot(tx, ty), bras = (h - y1) * .72;
  c.fillStyle = e.haut;
  for (const s of [-1, 1]) { const bord = s < 0 ? -2 : W + 2, large = (bord - x) * s, far = ph ? large : Math.min(large, 2.5 * R); c.save(); c.translate(0, (1 - q) * -h * 1.05); c.beginPath(); c.moveTo(bord, -H); c.lineTo(bord, h); if (large > far) c.lineTo(x + s * far, h); c.bezierCurveTo(x + s * mix(far, xk, ph ? .55 : .50), h, x + s * (xk + bras * tx / tn), y1 + bras * ty / tn, x + s * xk, y1); c.ellipse(x, oy, ax, ay, 0, s < 0 ? Math.PI - th : th, s < 0 ? Math.PI * 1.5 : -Math.PI / 2, s > 0); c.lineTo(x - s, oy - ay); c.lineTo(x - s, -H); c.closePath(); c.fill(); c.restore(); }
  if (!ph) { const yB = H - g.sol * q, m = Math.min(.97, (H - oy) / ay), xb = ax * Math.sqrt(1 - m * m); c.fillStyle = e.bas; for (const s of [-1, 1]) { const bord = s < 0 ? 0 : W, X1 = s < 0 ? Math.max(0, x - 2.5 * R) : x + 2.5 * R, X2 = x + s * xb, z = (X1 - X2) * .5; c.beginPath(); c.moveTo(bord, H + 2); c.lineTo(bord, yB); c.lineTo(X1, yB); c.bezierCurveTo(X1 - z, yB, X2 + z * .5, H - g.sol * .30, X2, H + 2); c.closePath(); c.fill(); } }
  ovale(c, g); c.fillStyle = e.champ; c.fill();
}
function points(c, g, a) { const { x, hz, R } = g, k = pop(clamp(a * 1.6 - .5, 0, 3)); for (const s of [-1, 1]) disc(c, x + s * 1.23 * R, hz - .30 * R, .15 * R * k, C.creme); }
const demi = (c, x, y, r, col) => { if (r <= 0) return; c.beginPath(); c.arc(x, y, r, Math.PI, TAU); c.closePath(); c.fillStyle = col; c.fill(); };
/* the water of Mirage: seven tongues, [height, half width, thickness above, thickness below]; the last four are read on the label, the first ones are behind the logo there */
const EAU = [[0, 1, 0, .47], [.55, 1, .27, .32], [.95, .93, .26, .30], [1.29, .82, .20, .24], [1.57, .70, .17, .17], [1.79, .58, .14, .12]], NE = 150, WE = new Float32Array(NE + 1), WF = new Float32Array(NE + 1);
const PEINDRE = {
  mirage(c, g, t, a) {
    const e = E.mirage, { x, hz, R } = g, f = 1 + .05 * g.fete; cadre(c, g, e, a); demi(c, x, hz + 1, R * smooth(a * 1.2) * f, e.astre);
    const top = 1.98, on = clamp(a * 1.5 - .25, 0, 1.2); if (on <= 0) return points(c, g, a);
    for (let i = 0; i <= NE; i++) { const y = i / NE * top; let w = 0; EAU.forEach(([cy, hw, u, v], n) => { const k = smooth(on * 2.2 - n * .17) * (1 + (n ? .030 + .05 * Math.abs(g.fete) : 0) * Math.sin(t * 1.25 + n * 1.9)), d = y < cy ? (u ? (cy - y) / u : 0) : (y - cy) / v; if (d < 1) w = Math.max(w, hw * k * Math.sqrt(1 - d * d)); }); WE[i] = w; }
    for (let q = 0; q < 3; q++) { WF.set(WE); for (let i = 1; i < NE; i++) WE[i] = WF[i] * .5 + (WF[i - 1] + WF[i + 1]) * .25; }
    WE[0] = smooth(on * 2.2) * f; const dx = i => Math.min(1, i / 16) * R * (.028 + .10 * Math.abs(g.fete)) * Math.sin(t * 1.05 + i * .062); c.beginPath(); for (let i = 0; i <= NE; i++) c.lineTo(x + dx(i) + WE[i] * R, hz + i / NE * top * R); for (let i = NE; i >= 0; i--) c.lineTo(x + dx(i) - WE[i] * R, hz + i / NE * top * R); c.closePath(); c.fillStyle = e.eau; c.fill(); points(c, g, a);
  },
  /* thirty sticks, one every twelve degrees: the sun above, its reflection below */
  solstice(c, g, t, a) {
    const e = E.solstice, { x, hz, R } = g; cadre(c, g, e, a); c.lineCap = 'round'; c.lineWidth = R * .092; const L = R * .95;
    for (let i = 0; i < 30; i++) { const an = -Math.PI / 2 + (i + .5) / 30 * TAU, up = Math.sin(an) < 0, y = hz + (up ? -.075 : .075) * R; let l = .045 * Math.sin(an * 3 - t * 1.25) + .16 * g.fete * Math.sin(i * 2.4); if (g.ang !== null) { const d = Math.abs(((an - g.ang + Math.PI * 3) % TAU) - Math.PI); l += .30 * Math.exp(-(d * d) / .09) * g.near; } const k = smooth(a * 2.1 - Math.abs(i + .5 - 15) / 15 * 1.05); if (k <= .01) continue; const r = L * (1 + l) * k; c.beginPath(); c.moveTo(x, y); c.lineTo(x + r * Math.cos(an), y + r * Math.sin(an)); c.strokeStyle = up ? e.astre : e.eau; c.stroke(); }
    points(c, g, a);
  },
  /* the sun goes down in a peach sky; when it touches the water the green ray runs along the horizon and the fan of the label opens */
  greenray(c, g, t, a) {
    const e = E.greenray, { W, H, x, hz, R } = g, T = still() ? 9 : g.age, down = smooth((T - .20) / 1.25), fl = T - 1.30; cadre(c, g, e, a);
    c.save(); ovale(c, g); c.clip(); c.fillStyle = e.haut; c.fillRect(0, 0, W, H);
    if (fl > 0) { const u = 1 - Math.pow(1 - clamp(fl / .55, 0, 1), 3), h = 3 + u * R * 2.9, v = clamp((fl - .14) / .5, 0, 1), h2 = v * v * R * 3; c.fillStyle = '#25B565'; c.fillRect(0, hz - h, W, h * 2); c.fillStyle = e.champ; c.fillRect(0, hz - h2, W, h2 * 2);
      const f = smooth((fl - .30) / .8); if (f > 0) { c.fillStyle = e.rayon; for (const i of [1, 3, 5]) { const an = -Math.PI + (i + .5) / 7 * Math.PI, w = Math.PI / 14 * f * (1 + .10 * g.fete * Math.sin(i + t * 9)) + .012 * Math.sin((g.te === undefined ? t : g.te) * .6 + i), r = 3.4 * R; c.beginPath(); c.moveTo(x, hz); c.lineTo(x + r * Math.cos(an - w), hz + r * Math.sin(an - w)); c.lineTo(x + r * Math.cos(an + w), hz + r * Math.sin(an + w)); c.closePath(); c.fill(); } } }
    c.beginPath(); c.rect(0, 0, W, hz); c.clip(); disc(c, x, mix(hz - R * 1.15, hz, down), R * (1 + .05 * g.fete), e.astre); c.restore();
    const B = [[.10, 1.22], [.27, 1.24], [.44, 1.25], [.61, 1.25], [.78, 1.24], [.96, 1.22], [1.13, 1.19], [1.30, 1.09], [1.47, .87], [1.64, .65], [1.81, .39]]; c.beginPath(); B.forEach(([y, w], i) => { const k = smooth((T - .45 - i * .06) / .5) * (.55 + .45 * down) * (1 + .022 * Math.sin(t * 1.15 + i * 1.1) + .06 * g.fete * Math.sin(i * 1.7)); if (k <= .01) return; const lx = x + R * .018 * Math.sin(t * .9 + i * .8), ly = hz + y * R; c.moveTo(lx + w * R * k, ly); c.ellipse(lx, ly, w * R * k, .064 * R, 0, 0, TAU); }); c.fillStyle = e.eau; c.fill(); points(c, g, a);
  },
  /* three discs, one inside the other: the eclipse; under them the four stars of the label and their lines */
  zodiac(c, g, t, a) {
    const e = E.zodiac, { x, hz, R } = g, T = still() ? 9 : g.age, q = smooth((T - .25) / 1.25), y = hz - R * .02, f = 1 + .05 * g.fete; cadre(c, g, e, a);
    c.save(); ovale(c, g); c.clip(); const r0 = R * .955 * smooth(a * 1.3) * f; disc(c, x - R * .058, y, r0, e.astre); c.beginPath(); c.arc(x - R * .058, y, r0, 0, TAU); c.clip(); disc(c, x + mix(R * 2.4, R * .082, q), y, R * .734, e.lune); disc(c, x + mix(R * 3.3, R * .247, q), y, R * .544, e.eau); c.restore();
    const o = (i, s) => R * .022 * Math.sin(t * .8 + i * 1.9 + s), P = [[-1.02, 1.12, .335], [1.0, 1.36, .30], [-.68, 1.66, .135], [.70, 1.84, .135]].map(([px, py, r], i) => [x + px * R + o(i, 0), hz + py * R + o(i, 1.57), r * R]);
    c.lineCap = 'butt'; c.lineWidth = R * .05; c.strokeStyle = e.lune; [[0, 1, .9], [2, 3, 1.15], [3, 1, 1.4]].forEach(([i, j, d]) => { const u = smooth((T - d) / .5); if (u <= 0) return; c.beginPath(); c.moveTo(P[i][0], P[i][1]); c.lineTo(mix(P[i][0], P[j][0], u), mix(P[i][1], P[j][1], u)); c.stroke(); });
    P.forEach(([px, py, r], i) => { const k = pop((T - .7 - i * .16) * 1.5) * (1 + .12 * g.fete); if (k <= 0) return; disc(c, px, py, r * k, [e.eau, e.astre, e.lune, e.eau][i]); disc(c, px, py, r * k * [.78, .76, .52, .60][i], [e.astre, e.lune, e.eau, e.astre][i]); }); points(c, g, a);
  }
};
K.E = E; K.PEINDRE = PEINDRE;
/* what still moves when everything is in place, in radii around the sun: only that part is painted again. The rest stays as it is, sharp */
const ZONE = { mirage: [-1.14, -.03, 1.14, 2.04], solstice: [-1.12, -1.18, 1.12, 1.18], greenray: [-1.34, .02, 1.34, 1.92], zodiac: [-1.44, .72, 1.38, 2.04] };

class Scene {
  constructor(sec, b) {
    this.sec = sec; this.b = b; this.cv = sec.querySelector('canvas'); this.c = this.cv.getContext('2d'); this.bt = sec.querySelector('.bouteille'); this.g = sec.querySelector('.g'); this.d = sec.querySelector('.d'); this.mot = sec.querySelector('.mot'); this.prof = root.PROFILS[b.id];
    this.up = new A.Spring(.95, .60, 1); this.fe = new A.Spring(2.1, .20, 0); this.op = new A.Spring(2.6, .45, 0); this.age = 0; this.t = 0; this.ang = null; this.near = 0; this.go = false; this.see = false; this.fit(); this.pose(0);
    new ResizeObserver(e => { const r = e[e.length - 1].borderBoxSize, w = r ? r[0].inlineSize : 0, h = r ? r[0].blockSize : 0; if (this.G && r && Math.abs(w - this.G.W) < .6 && Math.abs(h - this.G.H) < .6) return; requestAnimationFrame(() => { if (!sec.isConnected) return; this.fit(); this.pose(0); }); }).observe(sec);
    new IntersectionObserver(es => es.forEach(e => { this.see = e.isIntersecting; if (e.intersectionRatio > .38 || e.boundingClientRect.top < 0 && e.isIntersecting) this.go = true; if (!e.isIntersecting) { this.go = false; this.age = 0; this.up.set(1); this.op.set(0); } if (this.see) vis(this.loop); }), { threshold: [0, .1, .4, .7] }).observe(sec);
    this.loop = dt => { this.t += dt; const n = Math.max(1, Math.round(dt / A.DT)); if (this.go) this.age += dt; for (let i = 0; i < n; i++) { this.up.go(this.go ? 0 : 1); this.fe.go(0); } this.near += ((this.ang === null ? 0 : 1) - this.near) * Math.min(1, dt * 4); this.pose(n); return this.see; }; this.loop.calme = () => this.age > 5.5 && this.ang === null && this.near < .02 && this.up.quiet(0, .001) && this.fe.quiet(0, .004) && Math.abs(this.op.v) < .5;
    sec.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = this.cv.getBoundingClientRect(); this.ang = Math.atan2(e.clientY - r.top - this.G.hz, e.clientX - r.left - this.G.x); }); sec.addEventListener('pointerleave', () => { this.ang = null; });
  }
  fit(max, tour = 0) {
    const ph = A.petit(), sec = this.sec, p = this.prof, cote = A.couche(), sur = root.ECRAN ? root.ECRAN.heure : 0, y0 = ph ? cote ? sur + 70 : Math.round(K.svh() < 500 ? sur + 70 : K.tete() + 14) : 112; let place = 0; sec.classList.toggle('couche', cote);
    // on a phone the price and the button are always on the screen: the bottle takes what is left above them, and the text goes under the button when there is too little
    if (ph) { const S = K.svh(), pr = sec.querySelector('.prendre'), dire = sec.querySelector('.dire'); sec.classList.remove('court', 'mini'); if (cote) place = sur + S - (y0 - 12) - 12; else for (const [k, min] of [['court', S * .44], ['mini', S * .38], ['', 0]]) { place = (sec.classList.contains('mini') ? pr : dire).offsetTop - (y0 - 12) - 12; if (place >= min || !k) break; sec.classList.add(k); } }
    const { width: W, height: H } = sec.getBoundingClientRect(), st = getComputedStyle(sec), ml = cote ? 24 : parseFloat(st.paddingLeft), mr = cote ? 0 : parseFloat(st.paddingRight), W1 = cote ? W * .50 : W; this.ph = ph;
    // the word is as wide as the page once the neck stands in it
    this.mot.style.fontSize = '100px'; const wg = this.g.offsetWidth / 100, wd = this.d.offsetWidth / 100, hb = ph ? clamp(place, 110, W * 1.32) : Math.min(H * .868, 900), bt = ph ? y0 - 12 : H * .975 - hb; let fs = 100, o = 0;
    const half = (f, dy) => { const a = (y0 - bt - dy) / hb, b = (y0 + f * .73 - bt - dy) / hb; let m = -1; for (let i = 0; i < 80; i++) { const u = i / 79; if (u >= a && u <= b) m = Math.max(m, p[i] * hb); } return m < 0 ? 0 : m + (ph ? 7 : 16); };
    for (let i = 0; i < 6; i++) { o = half(fs, 0); fs = Math.min((W1 - ml - mr - 2 * o - 6) / (wg + wd), H * (ph ? .2 : .33), max || 1e9); } this.half = dy => half(fs, dy);
    this.mot.style.fontSize = fs + 'px'; this.mot.style.top = y0 + 'px'; const lim = W * .528; if (!ph && ml + wg * fs + o > lim) { fs = (lim - ml - o) / wg; this.mot.style.fontSize = fs + 'px'; } const tot = (wg + wd) * fs + 2 * o, x = (cote ? ml + (W1 - ml - tot) / 2 : ph || max ? (W - tot) / 2 : ml) + wg * fs + o; this.fs = fs;
    this.g.style.right = W - x + 'px'; this.d.style.left = x + 'px'; const bw = hb * (+this.bt.getAttribute('width') / +this.bt.getAttribute('height')); Object.assign(this.bt.style, { height: hb + 'px', width: bw + 'px', left: x - bw / 2 + 'px', top: bt + 'px' }); this.hb = hb;
    const R = ph ? Math.min(W1 * .30, hb * .245) : Math.min(H * .235, W * .125), hz = ph ? bt + hb * .50 : H * ({ solstice: .535, zodiac: .535 }[this.b.id] || .50); this.G = { W, H, x, hz, R, y0, ang: null, near: 0, fete: 0, bas: ph ? bt + hb + 6 : H, ph, sol: 78 }; this.sec.style.setProperty('--x', x + 'px'); this.sec.style.setProperty('--r', (ph ? 0 : R * 1.5) + 'px'); this.sec.style.setProperty('--bas', bt + hb + 'px'); this.sec.style.setProperty('--haut', y0 + fs * .73 + 'px');
    if (!ph) { const v = this.sec.querySelector('.prendre'), haut = Math.min(v.offsetTop, this.sec.querySelector('.dire').offsetTop) - y0 - 24; if (tour < 3 && fs * .80 > haut + 1 && haut > 60) return this.fit(haut / .80, tour + 1); this.G.sx = v.offsetLeft - 190; }
    // on a phone the label stops under the bottle: below it the page has one flat colour, so nothing is drawn there and the rest can have every point of the screen
    this.cv.style.height = ph && !cote ? Math.min(H, Math.ceil(bt + hb + 16)) + 'px' : ''; sec.style.backgroundColor = E[this.b.id].anneau; if (!this.dodo) this.z = toile(this.cv); this.plein = false;
  }
  /* far from the screen it gives its memory back */
  dormir(o) { if (o === !!this.dodo) return; this.dodo = o; if (o) this.cv.width = this.cv.height = 0; else { this.z = toile(this.cv); this.plein = false; this.pose(0); } }
  fete() { if (still()) return; this.fe.v += 13; if (this.b.id === 'greenray') this.age = 1.28; if (this.b.id === 'zodiac') this.age = .30; vis(this.loop); }
  pose(n) {
    const e = this.up.x, dy = e * this.hb * 1.06, need = this.half(dy), G = this.G; for (let i = 0; i < n; i++) { this.op.go(need); if (this.op.x < need) { this.op.v = Math.max(this.op.v, (need - this.op.x) / A.DT * .12); this.op.x = need; } } if (still()) { this.op.x = this.half(0); }
    const o = this.op.x, sk = clamp(this.op.v * .012, -7, 7); this.g.style.transform = `translate3d(${(-o).toFixed(2)}px,0,0) skewX(${sk.toFixed(2)}deg)`; this.d.style.transform = `translate3d(${o.toFixed(2)}px,0,0) skewX(${(-sk).toFixed(2)}deg)`; this.bt.style.transform = still() ? '' : `translate3d(0,${dy.toFixed(2)}px,0) rotate(${(clamp(-this.up.v * .5, -2.4, 2.4)).toFixed(2)}deg)`; if (this.ph) this.bt.style.clipPath = dy > .5 ? `inset(-20px -20px ${dy.toFixed(1)}px -20px)` : '';
    if (this.dodo) return; const { d } = this.z; G.ang = this.ang; G.near = this.near; G.age = this.age; G.fete = this.fe.x; const c = this.c, repos = !still() && n > 0 && !!this.loop && this.loop.calme(), bout = repos && this.plein; this.plein = repos; if (!repos) this.te = (this.te || 0) + n * A.DT; G.te = this.te || 0; c.setTransform(d, 0, 0, d, 0, 0);
    if (bout) { const z = ZONE[this.b.id], q = (v, f) => f(v * d) / d, x0 = q(G.x + z[0] * G.R, Math.floor), y0 = q(G.hz + z[1] * G.R, Math.floor); c.save(); c.beginPath(); c.rect(x0, y0, q(G.x + z[2] * G.R, Math.ceil) - x0, q(G.hz + z[3] * G.R, Math.ceil) - y0); c.clip(); } PEINDRE[this.b.id](c, G, still() ? 1 : this.t, still() ? 1 : clamp(1 - this.up.x, 0, 1.04), this.sec); if (bout) c.restore();
  }
}
K.Scene = Scene;
})(window);
