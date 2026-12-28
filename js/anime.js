/* Le mouvement : le poids, les ressorts, le film du logo, la mascotte qui regarde.
   Everything is worked out from time alone, so the same second always gives the same picture. */
(function (root) {
'use strict';
const S = root.Soleil, { keys, mix, clamp, STEP, SLOT } = S, TAU = Math.PI * 2, DT = 1 / 120;
class Spring { constructor(hz, damp, x = 0) { this.w = hz * TAU; this.z = damp; this.x = x; this.v = 0; } go(target, push = 0) { this.v += (this.w * this.w * (target - this.x) - 2 * this.z * this.w * this.v + push) * DT; this.x += this.v * DT; return this.x; } quiet(t = 0, e = 1e-3) { return Math.abs(this.x - t) < e && Math.abs(this.v) < e * 12; } set(x) { this.x = x; this.v = 0; } }

/* what follows the body by itself: rays, face, belly */
class Flesh {
  constructor() { this.rays = Array.from({ length: 10 }, (_, j) => new Spring(2.7 + .22 * ((j * 7) % 5), .2)); this.fx = new Spring(3.4, .34); this.fy = new Spring(3.8, .32); this.sq = new Spring(3.2, .3); this.turn = new Spring(5.2, .52); this.lt = null; }
  /* turn = where the crown should be; ax, ay = how hard the body is pulled (drawing units / s2) */
  go(turn, ax, ay) {
    if (this.lt === null) { this.lt = turn; this.turn.set(turn); }
    const v0 = this.turn.v; this.turn.go(turn); const spin = (this.turn.v - v0) / DT * SLOT;
    this.rays.forEach((r, j) => { const a = -2.2 + (j + this.turn.x) * SLOT; r.go(0, clamp(-(-Math.sin(a) * ax + Math.cos(a) * ay) * .0052 - spin * .38, -90, 90)); });
    this.fx.go(0, -ax * .55); this.fy.go(0, -ay * .55); this.sq.go(0, -ay * .0011); this.lt = turn;
  }
  put(p) { p.turn = this.turn.x; p.bend = this.rays.map(r => clamp(r.x, -.42, .42)); p.fx = clamp(this.fx.x, -34, 34); p.fy = clamp(this.fy.x, -30, 30); p.sq = (p.sq || 0) + clamp(this.sq.x, -.06, .06); return p; }
  quiet(turn) { return this.turn.quiet(turn, 5e-4) && this.rays.every(r => r.quiet(0, 6e-4)) && this.fx.quiet(0, .12) && this.fy.quiet(0, .12) && this.sq.quiet(0, 3e-4); }
}

/* ---------------------------------------------------------------- the film of the logo
   "pinksun" closed up. He walks in, finds no room, pushes "sun", takes his place. The last picture is their logo. */
const CLOSED = -1053, TOUCH = 1335;                                      // how far "sun" stands to the left at first; where he leans on the S
const FILM = (() => {
  const A = 1.92, B = 2.62, C = 4.42, END = 6.3, T0 = -1.2, n = Math.round((END - T0) / DT) + 1;
  const walk_ = keys([[0, 0, 2.9], [1.30, 3.72, 2.7], [A, 5, 0], [B, 5, 0], [2.98, 5.34], [3.36, 6.12], [3.62, 6.52], [3.94, 7.24], [4.16, 7.64], [C, 8, 0], [END, 8, 0]]), walk = t => t < 0 ? 2.9 * t : walk_(t);
  const tilt = keys([[0, .045, 0], [1.5, .045, 0], [A + .06, -.035, 0], [B - .16, -.075, 0], [B + .30, .10, 0], [C - .5, .105, 0], [C + .10, -.03, 0], [C + .42, 0, 0], [END, 0, 0]]);
  const crouch = keys([[0, 0, 0], [A + .22, 0, 0], [B - .06, 34, 0], [B + .22, 6, 0], [C - .1, 6, 0], [C + .2, 0, 0], [END, 0, 0]]);
  const gx = keys([[0, 1, 0], [A - .1, 1, 0], [A + .12, 1.02, 0], [C + .02, 1.02, 0], [C + .24, -.75, 0], [C + .72, -.75, 0], [C + .96, .52, 0], [END, .52, 0]]), gy = keys([[0, -.05, 0], [A, -.05, 0], [A + .2, -.62, 0], [B - .1, -.62, 0], [B + .1, .1, 0], [C + .02, .1, 0], [C + .24, .05, 0], [C + .72, .05, 0], [C + .96, -.46, 0], [END, -.46, 0]]);
  const brow = keys([[0, 0, 0], [A, 0, 0], [A + .2, .75, 0], [B - .14, .7, 0], [B + .1, -.62, 0], [C - .05, -.62, 0], [C + .16, .55, 0], [C + .9, 0, 0], [END, 0, 0]]), sq = keys([[0, 0, 0], [B, 0, 0], [B + .2, .55, 0], [C - .08, .55, 0], [C + .1, 0, 0], [END, 0, 0]]);
  const mouth = keys([[0, 1, 0], [A, 1, 0], [A + .16, .66, 0], [B - .1, .66, 0], [B + .16, 1.12, 0], [C - .1, 1.12, 0], [C + .14, 1.26, 0], [C + .8, 1, 0], [END, 1, 0]]), yaw = keys([[0, .10, 0], [A, .10, 0], [A + .2, .16, 0], [C, .14, 0], [C + .26, -.10, 0], [C + .7, -.10, 0], [C + .98, 0, 0], [END, 0, 0]]);
  const flesh = new Flesh(), F = [], L = { S: new Spring(4.2, .5, CLOSED), U: new Spring(3.8, .42, CLOSED), N2: new Spring(3.4, .38, CLOSED) }, K = { S: new Spring(3.3, .22), U: new Spring(3.1, .22), N2: new Spring(2.9, .22), K: new Spring(3.4, .2), P: new Spring(3.4, .2), I: new Spring(3.4, .2), N: new Spring(3.4, .2) };
  const X = t => STEP * (walk(t) - 8), Y = t => S.gait(walk(t)).bob + crouch(t); let last = { S: CLOSED, U: CLOSED, N2: CLOSED }, lv = { S: 0, U: 0, N2: 0 };
  const thump = {}, order = ['P', 'I', 'N', 'K'], mid = { P: 240, I: 625, N: 1010, K: 1560 };
  for (let i = 0; i < n; i++) {
    const t = T0 + i * DT, ph = walk(t), x = X(t), e = .012, ax = (X(t + e) - 2 * x + X(t - e)) / (e * e), ay = (Y(t + e) - 2 * Y(t) + Y(t - e)) / (e * e);
    flesh.go(ph, ax, ay);
    const p = flesh.put({ phase: ph, x: x, y: crouch(t), tilt: tilt(t), gx: gx(t), gy: gy(t), brow: [brow(t), brow(t)], browTilt: sq(t) * .28, squint: sq(t) * .75, mouth: mouth(t), smile: 0, yaw: yaw(t), pitch: 0, blink: [0, 0] });
    const bl = [[.9, .16], [A + .34, .15], [C + .84, .17]].reduce((m, [a, d]) => Math.max(m, Math.sin(Math.PI * clamp((t - a) / d, 0, 1))), 0); p.blink = [bl, bl];
    // "sun" is pushed: the S by him, the U by the S, the N by the U; then each one finds its own place
    const lead = x + (1599 + TOUCH) - 2934; const free = t > C - .06;
    if (free) { L.S.go(0); L.U.go(0); L.N2.go(0); }
    else { const s0 = Math.max(CLOSED, lead), old = { S: L.S.x, U: L.U.x, N2: L.N2.x }; L.S.x = s0; L.U.x = Math.max(L.U.x, s0 - 24); L.N2.x = Math.max(L.N2.x, L.U.x - 24); for (const k in old) L[k].v = clamp((L[k].x - old[k]) / DT, 0, 1500) * (k === 'S' ? .30 : k === 'U' ? .42 : .55); }
    const let_ = {}; for (const k of ['S', 'U', 'N2']) { const v = (L[k].x - last[k]) / DT, a = clamp((v - lv[k]) / DT, -26000, 26000); K[k].go(clamp(v * .000052, 0, .075), clamp(-a * .0012, -14, 14)); last[k] = L[k].x; lv[k] = v; let_[k] = [L[k].x, 0, K[k].x]; }
    // his foot lands in front of "pink": the letter there feels it
    const step = Math.floor(ph + .13); if (step !== thump.n) { thump.n = step; if (t < A + .1) { const fx = 1599 + x + 880; order.forEach(k => { const d = Math.abs(fx - mid[k]); if (d < 420) K[k].v += .52 * (1 - d / 420); }); } }
    for (const k of order) { K[k].go(0); let_[k] = [0, clamp(K[k].x, -.05, .05), 0]; }
    // his last step kicks out BREWING CO.
    const br = []; for (let j = 0; j < 14; j++) { const u = clamp((t - (C - .13) - (13 - j) * .026) / .62, 0, 1), q = 1 - Math.pow(1 - u, 4); br.push(q); }
    F.push({ p, l: let_, b: br });
  }
  // the very last pictures are the logo, exactly
  const rest = { P: [0, 0, 0], I: [0, 0, 0], N: [0, 0, 0], K: [0, 0, 0], S: [0, 0, 0], U: [0, 0, 0], N2: [0, 0, 0] }, out = 60;
  for (let i = n - out; i < n; i++) { const w = 1 - (i - (n - out) + 1) / out, f = F[i], p = f.p, k = w * w * (3 - 2 * w); p.turn = 8 + (p.turn - 8) * k; p.bend = p.bend.map(b => b * k); p.fx *= k; p.fy *= k; p.sq *= k; for (const q in f.l) f.l[q] = f.l[q].map(v => v * k); }
  return { F, from: T0, dur: END, rest, beats: { walk: 0, look: A, push: B, home: C, end: END } };
})();
const lerpA = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function filmAt(t, film = FILM) {
  const f = clamp((t - film.from) / DT, 0, film.F.length - 1), i = Math.floor(f), w = f - i, A = film.F[i]; if (w < 1e-6 || i + 1 >= film.F.length) return A; const B = film.F[i + 1], p = {};
  for (const k in A.p) p[k] = Array.isArray(A.p[k]) ? lerpA(A.p[k], B.p[k], w) : A.p[k] + (B.p[k] - A.p[k]) * w; const l = {}; for (const k in A.l) l[k] = lerpA(A.l[k], B.l[k], w); return { p, l, b: A.b ? lerpA(A.b, B.b, w) : null };
}
/* draws the logo in its own units (4472 x 1689); pose = null -> the logo itself */
const BASE = 1531, BW = [];
function drawLogo(ctx, f, col) {
  col = Object.assign({ letters: '#FEF2FA' }, col); const r = f || { p: {}, l: FILM.rest, b: null }; if (col.letters === null) { ctx.save(); ctx.translate(S.x0, 0); S.paint(ctx, r.p, col); ctx.restore(); return; } ctx.fillStyle = col.letters;
  const boxes = { P: 0, I: 537, N: 770, K: 1310, S: 2934, U: 3448, N2: 3993 }, W = { P: 480, I: 176, N: 480, K: 514, S: 453, U: 480, N2: 479 };
  if (!BW.length) { let g = -1, x1 = -1; S.brewing.forEach(a => { let lo = 1e9, hi = -1e9; for (let i = 0; i < a.length; i += 2) { lo = Math.min(lo, a[i]); hi = Math.max(hi, a[i]); } if (lo > x1 - 1) { g++; BW[g] = { p: [], lo, hi }; } BW[g].p.push(a); BW[g].hi = Math.max(BW[g].hi, hi); x1 = Math.max(x1, hi); }); }
  const mots = trait => BW.forEach((w, j) => { const q = r.b ? r.b[Math.round(j * 13 / (BW.length - 1))] : 1; if (q <= .001) return; const from = 2660 - w.lo; S.glyph(ctx, w.p, from * (1 - q), 0, .25 + .75 * Math.min(1, q * 1.6), .25 + .75 * Math.min(1, q * 1.6), (w.lo + w.hi) / 2, 1689, -(1 - q) * .5, trait); });
  // as on their labels: the letters are always cream, on one contour that holds the letters, him and the small words together. It has the colour of the beer
  if (col.contour) { ctx.save(); ctx.strokeStyle = ctx.fillStyle = col.contour; ctx.lineWidth = col.large || 214; ctx.lineJoin = 'round'; for (const k in boxes) { const [dx, sq, sk] = r.l[k]; S.glyph(ctx, S.letters[k], dx, 0, 1 + sq * .5, 1 - sq, boxes[k] + W[k] / 2, BASE, sk, true); } if (col.brewing !== false) mots(true); if (col.skin !== null) { ctx.save(); ctx.translate(S.x0, 0); S.contour(ctx, r.p); ctx.restore(); } if (col.autour) col.autour(ctx); ctx.restore(); }
  for (const k in boxes) { const [dx, sq, sk] = r.l[k]; S.glyph(ctx, S.letters[k], dx, 0, 1 + sq * .5, 1 - sq, boxes[k] + W[k] / 2, BASE, sk); }
  if (col.brewing !== false) mots();
  if (col.skin !== null) { ctx.save(); ctx.translate(S.x0, 0); S.paint(ctx, r.p, col); ctx.restore(); }
}
/* `petit` = the pages made for the hand: a phone, or a tablet held upright. `couche` = a phone on its side. The same words stand in css/tel.css */
const COUCHE = '(min-aspect-ratio: 6/5) and (max-width: 960px), (min-aspect-ratio: 6/5) and (max-width: 1100px) and (max-height: 580px)', TEL = '(max-width: 960px), (max-aspect-ratio: 119999/100000) and (max-width: 1100px), (max-height: 580px) and (max-width: 1100px)', lire = q => !!root.matchMedia && root.matchMedia(q).matches;
let P = null; const mesure = () => P || (P = [lire(TEL), lire(COUCHE)]), petit = () => mesure()[0], couche = () => mesure()[1]; if (root.addEventListener) root.addEventListener('resize', () => { P = null; });
/* the contour of the logo on a flat ground: the deep colour of the beer that owns this ground */
const PROFOND = { '#FFB017': '#1150AA', '#A0B8F2': '#1150AA', '#4271E5': '#1150AA', '#FFC95E': '#FD6A03', '#FFD86E': '#FD6A03', '#F981CB': '#5E3CA8', '#FCC0E5': '#5E3CA8', '#7B54C6': '#5E3CA8', '#249255': '#0B7D40', '#9FD6B4': '#0B7D40', '#FFBE82': '#0B7D40' }, FORTS = ['#1150AA', '#5E3CA8', '#0B7D40', '#FD6A03'], contourDe = f => PROFOND[f] || (FORTS.includes(f) ? f : '#5E3CA8');
root.Anime = { petit, couche, Spring, Flesh, FILM, filmAt, drawLogo, contourDe, DT };
if (typeof module !== 'undefined') module.exports = root.Anime;
})(typeof window !== 'undefined' ? window : globalThis);
/* ---------------------------------------------------------------- the logo on a page: <canvas class="logo-vivant"> */
(function (root) {
'use strict';
const S = root.Soleil, A = root.Anime, { clamp, mix } = S, still = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
class Logo {
  /* opts: letters, skin, ink, white = colours; pad = room around the logo, in its own units: [left, top, right, bottom] */
  constructor(cv, opts = {}) {
    this.cv = cv; this.x = cv.getContext('2d'); this.o = Object.assign({ pad: [0, 0, 0, 0], speed: 1, look: true }, opts); this.film = this.o.film || A.FILM; this.t = this.film.dur; this.on = false; this.gx = new A.Spring(5, .8, S.REST.gx); this.gy = new A.Spring(5, .8, S.REST.gy); this.tg = null; this.spin = null; this.fit(); this.draw();
    new ResizeObserver(e => { const r = e[e.length - 1].contentRect; if (!cv.isConnected || !r.width || Math.abs(r.width - this.vw) < .6 && Math.abs(r.height - this.vh) < .6) return; this.fit(); this.draw(); }).observe(cv);
  }
  fit() { const r = this.cv.getBoundingClientRect(), d = Math.min(3, root.devicePixelRatio || 1); this.vw = r.width; this.vh = r.height; this.W = Math.max(1, Math.round(r.width * d)); this.H = Math.max(1, Math.round(r.height * d)); if (this.cv.width !== this.W || this.cv.height !== this.H) { this.cv.width = this.W; this.cv.height = this.H; } if (this.o.place) { this.css = r.width / this.W; this.o.place(this, r, d); return; } if (this.o.wide) { this.k = Math.min(this.W * this.o.wide / 4472, this.H * (this.o.high || .8) / 1689); const l = (this.W / this.k - 4472) / 2, t = (this.H / this.k - 1689) * (this.o.at === undefined ? .5 : this.o.at); this.o.pad = [l, t, l, t]; } const [l, t, rr, b] = this.o.pad; if (!this.o.wide) this.k = Math.min(this.W / (4472 + l + rr), this.H / (1689 + t + b)); this.css = r.width / this.W; }
  draw() {
    if (!this.cv.width) return; const c = this.x, p = this.o.pad; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.W, this.H); c.setTransform(this.k, 0, 0, this.k, p[0] * this.k, p[1] * this.k);
    let f = null; if (this.t < this.film.dur) f = A.filmAt(this.t, this.film); else if (this.live) f = { p: this.live, l: A.FILM.rest, b: null };
    if (this.o.mod) { f = f || { p: {}, l: A.FILM.rest, b: null }; f = { p: this.o.mod(Object.assign({}, f.p), this), l: this.o.lettres ? this.o.lettres(f.l) : f.l, b: f.b }; } A.drawLogo(c, f, this.o); if (this.o.after) this.o.after(this, f);
  }
  tick(now) {
    if (!this.on) return; if (!this.cv.isConnected) { this.on = false; return; } const dt = Math.min(.05, (now - this.last) / 1000 || 0); this.last = now; let busy = false;
    if (this.t < this.film.dur) { if (!this.hold) this.t = Math.min(this.film.dur, this.t + dt * this.o.speed); busy = !this.hold; }
    else {
      const n = Math.max(1, Math.round(dt / A.DT)), g = this.tg || [S.REST.gx, S.REST.gy]; for (let i = 0; i < n; i++) { this.gx.go(g[0]); this.gy.go(g[1]); }
      const p = { gx: this.gx.x, gy: this.gy.x, yaw: clamp((this.gx.x - S.REST.gx) * .06, -.1, .1), pitch: clamp((this.gy.x - S.REST.gy) * .05, -.08, .08) };
      if (this.spin) { const s = this.spin; for (let i = 0; i < n; i++) { s.t += A.DT; const q = clamp(s.t / s.d, 0, 1), e = 1 - Math.pow(1 - q, 3); s.f.go(e * s.n, 0, s.t < .16 ? -2200 : 0); } s.f.put(p); p.blink = [0, 0].map(() => Math.sin(Math.PI * clamp((s.t - .1) / .2, 0, 1))); p.mouth = 1 + .22 * Math.sin(Math.PI * clamp(s.t / 1.1, 0, 1)); if (s.t > s.d && s.f.quiet(s.n)) this.spin = null; }
      this.live = p; busy = !!this.spin || !this.gx.quiet(g[0], .002) || !this.gy.quiet(g[1], .002); if (!busy && !this.tg) this.live = null;
    }
    this.draw(); if (busy) requestAnimationFrame(t => this.tick(t)); else this.on = false;
  }
  wake() { if (!this.on) { this.on = true; this.last = performance.now(); requestAnimationFrame(t => this.tick(t)); } }
  play(from) { if (still()) return; this.hold = false; this.t = from === undefined ? Math.max(this.film.from, -(this.o.pad[0] - 130) / (S.STEP * 2.9)) : from; this.live = null; this.spin = null; this.on = false; this.wake(); }
  seek(t) { this.hold = true; this.t = t; this.live = null; this.draw(); }
  tour(n = 10) { if (still() || this.t < this.film.dur) return; this.spin = { t: 0, d: .5 + n * .09, n, f: new A.Flesh() }; this.wake(); }
  /* eyes: follow a point of the page, then come back to the look of the logo */
  look(px, py) { if (still() || !this.o.look || this.t < this.film.dur) return; const r = this.cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > root.innerHeight || !r.width) return; const q = this.k * this.css, ex = r.left + (this.o.pad[0] + S.x0 + 750) * q, ey = r.top + (this.o.pad[1] + 670) * q, dx = px - ex, dy = py - ey, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / (900 * q)); this.tg = [dx / d * m, dy / d * m * .9]; clearTimeout(this.back); this.back = setTimeout(() => { this.tg = null; this.wake(); }, 1600); this.wake(); }
}
A.Logo = Logo; A.still = still;
root.addEventListener && root.addEventListener('pointermove', e => { (A.watch || []).forEach(l => l.look(e.clientX, e.clientY)); }, { passive: true }); A.watch = [];
})(window);
