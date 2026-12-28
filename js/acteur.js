/* L'acteur : he jumps out of the logo, a sun keeps his place, and he lands beside the button to sell the beer.
   Rays are his arms: ray 4 points to the right, ray 8 to the left, ray 2 to the basket. */
(function (root) {
'use strict';
const S = root.Soleil, A = root.Anime, K = root.Ciel, { clamp, mix, keys, ease, SLOT } = S, TAU = Math.PI * 2, ZERO = () => new Array(10).fill(0), ph = () => A.petit(), defile = () => root.DEFILE ? root.DEFILE.scrollTop + root.ECRAN.decal : root.scrollY, haut = () => root.ECRAN ? root.ECRAN.libre : root.innerHeight, pop = K.pop, BOB = S.gait(8).bob;
const bosse = (t, a, d) => { const u = (t - a) / d; return u <= 0 || u >= 1 ? 0 : 4 * u * (1 - u); }, passe = (m, t0, f) => { if (m.act.lt < t0 && m.act.t >= t0) f(); };
const KF = (...a) => keys(a.map(([t, v]) => [t, v, 0]));

/* ------------------------------------------------ what he does beside the button. Each act returns true when it is over */
const D = { ext: KF([0, 0], [.28, 0], [.44, -.24], [.56, 1.26], [.70, .62], [.82, 1.28], [.98, .80], [1.14, 1.12], [2.1, 1.12], [2.4, 0]), gx: KF([0, .52], [.14, 0], [.32, 0], [.44, 1], [1.16, 1], [1.30, -.05], [2.14, -.05], [2.44, .52]), gy: KF([0, -.46], [.14, .02], [.32, .02], [.44, .5], [1.16, .5], [1.30, .02], [2.14, .02], [2.44, -.46]), brow: KF([0, 0], [.14, .5], [.42, -.45], [1.14, -.45], [1.36, 1], [1.50, .1], [1.64, 1], [1.78, .1], [1.92, 1], [2.4, 0]), mouth: KF([0, 1], [.42, .84], [.60, 1.16], [1.2, 1.16], [1.4, 1.34], [2.1, 1.32], [2.5, 1]), bx: KF([0, 0], [.42, -46], [.56, 50], [.70, 8], [.82, 54], [.98, 14], [1.2, 10], [2.1, 10], [2.5, 0]), tilt: KF([0, 0], [.42, -.06], [.56, .08], [.70, .02], [.82, .085], [1.0, .03], [1.35, -.04], [2.1, -.04], [2.5, 0]) };
const R = { ext: KF([0, 0], [.22, 0], [.52, 1.04], [1.80, 1.10], [1.90, 1.28], [2.02, 1.12], [2.9, 1.12], [3.2, 0]), brow: KF([0, 0], [.2, .6], [1.7, .6], [1.86, -.4], [2.08, 1], [2.24, .1], [2.38, 1], [2.52, .1], [2.66, 1], [3.2, 0]), mouth: KF([0, 1], [.3, .8], [1.7, .8], [1.9, 1.2], [2.1, 1.34], [2.9, 1.3], [3.3, 1]), tilt: KF([0, 0], [.25, -.05], [1.78, -.03], [1.90, .08], [2.1, 0], [3.2, 0]) };
const P = { ext: KF([0, 0], [.34, 0], [.58, .92], [1.74, .92], [1.88, .2], [2.2, 0]), bx: KF([0, 0], [.40, -60], [.64, 60], [1.0, 92], [1.74, 128], [1.90, -90], [2.25, 0]), tilt: KF([0, 0], [.40, -.08], [.64, .13], [1.74, .21], [1.92, -.15], [2.3, 0]), tx: KF([0, 0], [.62, 0], [.95, 8], [1.72, 17], [1.76, 0]), eff: KF([0, 0], [.45, 0], [.62, 1], [1.72, 1], [1.82, 0]), gx: KF([0, .52], [.2, 0], [.36, 0], [.5, 1], [1.74, 1], [1.94, -.05], [2.7, -.05], [3.0, .52]), gy: KF([0, -.46], [.2, 0], [.36, 0], [.5, .4], [1.74, .4], [1.94, .02], [2.7, .02], [3.0, -.46]), brow: KF([0, 0], [.2, .7], [.45, .7], [.62, -.7], [1.74, -.7], [1.92, 1], [2.6, .8], [3.0, 0]) };
const F = { q: KF([0, 0], [.34, 0], [.50, -.42], [.62, 1], [.80, .1], [.98, -.38], [1.10, 1], [1.30, .1], [1.50, 0]), bx: KF([0, 0], [.48, -70], [.62, 26], [.80, 0], [.98, -60], [1.10, 26], [1.5, 0]), tilt: KF([0, 0], [.48, .10], [.62, -.17], [.80, -.02], [.98, .09], [1.10, -.17], [1.5, 0]) };
const ACTES = {
  /* "that one, that one": two jabs, then he looks at you and raises his eyebrows */
  doigt(t, p, m) {
    const s = m.cote, j = s > 0 ? 4 : 8; m.montre(p, j, D.ext(t) / 1.12, { dy: 7 * Math.sin((t - 1.14) * 12) * bosse(t, 1.14, .95) }); p.gx = mix(p.gx, D.gx(t) * (s < 0 && D.gx(t) > .55 ? -1 : 1), m.w(t, 2.5)); p.gy = mix(p.gy, D.gy(t), m.w(t, 2.5)); p.brow = [D.brow(t), D.brow(t)]; p.browTilt = t > .4 && t < 1.2 ? .15 : 0; p.mouth = D.mouth(t); p.bx = s * D.bx(t); p.tilt = s * D.tilt(t);
    passe(m, .55, () => m.touche(1)); passe(m, .81, () => m.touche(1.15)); return t > 2.55;
  },
  /* the wheel of fortune: his crown spins, one ray is the hand, and it always stops on the button */
  roue(t, p, m) {
    const s = m.cote, j = s > 0 ? 4 : 8, u = clamp((t - .22) / 1.62, 0, 1), e = 1 - Math.pow(1 - u, 2.5); if (m.act.b === undefined) m.act.b = m.turn; m.turn = m.act.b + s * 20 * e; m.montre(p, j, R.ext(t) / 1.12, { tour: s * 20 * (e - 1) * SLOT });
    const an = (s > 0 ? .31 : 2.83) + s * 20 * e * SLOT, sp = t > .3 && t < 1.86, w = m.w(t, 3.2), v = clamp((t - 2.02) / .14, 0, 1); p.gx = mix(p.gx, sp ? Math.cos(an) : mix(s, -.05, v), w); p.gy = mix(p.gy, sp ? .9 * Math.sin(an) : mix(.5, .02, v), w); p.brow = [R.brow(t), R.brow(t)]; p.mouth = R.mouth(t); p.tilt = s * R.tilt(t); passe(m, 1.86, () => m.touche(1.4)); return t > 3.25;
  },
  /* the gesture of the logo, on the button: he leans, he pushes, it slips back */
  pousse(t, p, m) {
    const s = m.cote, j = s > 0 ? 4 : 8, e = P.eff(t), tr = e * Math.sin(t * 58); m.montre(p, j, P.ext(t) / .92, { dx: 7, dy: 10, a: -.05 }); m.montre(p, j - s, P.ext(t) / .92, { dx: 9, dy: ph() ? 0 : -14, a: .42 }); p.bx = s * (P.bx(t) + tr * 5); p.tilt = s * P.tilt(t); p.y = e * 46; const w = m.w(t, 3.0); p.gx = mix(p.gx, P.gx(t) * (s < 0 && P.gx(t) > .55 ? -1 : 1), w); p.gy = mix(p.gy, P.gy(t), w); p.brow = [P.brow(t), P.brow(t)]; p.browTilt = e * .3; p.squint = e * .62; p.mouth = 1 + e * .2 + .3 * bosse(t, 1.8, .9); m.b.tx = s * (P.tx(t) + tr * .8); passe(m, 1.75, () => { m.b.x.v -= s * 420; }); return t > 3.05;
  },
  /* two small kicks in the button */
  pied(t, p, m) {
    if (ph()) return ACTES.saute(t, p, m); const q = F.q(t), g = S.gait(8).far, a = g.ank; p.pose = { far: { ank: q >= 0 ? [a[0] + 540 * q, a[1] - 300 * q] : [a[0] + 240 * q, a[1] + 120 * q], phi: q >= 0 ? -.62 * q : -.9 * q, q: g.q, hip: g.hip } }; p.bx = F.bx(t); p.tilt = F.tilt(t); const w = m.w(t, 2.6), v = clamp((t - 1.5) / .16, 0, 1); p.gx = mix(p.gx, t < .3 ? 0 : mix(1, -.05, v), w); p.gy = mix(p.gy, t < .3 ? .02 : mix(.7, .02, v), w); p.brow = ACTES.clin(t - 1.6); p.mouth = 1 + .3 * bosse(t, 1.3, 1.4) + .12 * bosse(t, .3, 1);
    passe(m, .61, () => m.touche(1.5, 1)); passe(m, 1.09, () => m.touche(1.7, 1)); return t > 2.65;
  },
  clin(t) { const b = Math.max(0, bosse(t, 0, .28), bosse(t, .28, .28), bosse(t, .56, .3)); return [b, b]; },
  /* on the phone he stands on the button: two jumps on it */
  saute(t, p, m) { const h = bosse(t, .30, .36) + bosse(t, .78, .36); p.lift = 330 * h; p.y = -330 * h + 120 * (bosse(t, .12, .24) + bosse(t, .62, .2)); p.sq = -.03 * h; const w = m.w(t, 2.4), v = clamp((t - 1.24) / .16, 0, 1); p.gx = mix(p.gx, mix(-.2, -.05, v), w); p.gy = mix(p.gy, mix(1, .02, v), w); p.brow = ACTES.clin(t - 1.32); p.mouth = 1.1 + .22 * bosse(t, 1.1, 1.2); passe(m, .66, () => m.tombe(.7)); passe(m, 1.14, () => m.tombe(.8)); return t > 2.4; },
  /* more bottles: he is impressed, and more so each time */
  oh(t, p, m) { const n = m.act.n, h = bosse(t, .10, .42 + .05 * n), w = m.w(t, 1.05), e = (.07 + .085 * n) * bosse(t, .06, .7); p.ext = p.ext.map((v, j) => v + e * (1 + .3 * Math.sin(j * 2.6))); p.lift = (90 + 85 * n) * h; p.y = -p.lift + 80 * bosse(t, 0, .14); p.pupil = 1 - .22 * bosse(t, .05, .9); p.brow = [1, 1].map(v => v * Math.min(1, bosse(t, 0, 1) * 2)); p.mouth = 1 + (.16 + .06 * n) * Math.min(1, bosse(t, 0, 1) * 2); p.gx = mix(p.gx, m.cote * .85, w); p.gy = mix(p.gy, -.5, w); passe(m, .52 + .05 * n, () => { m.cr.v += 1500 + 500 * n; m.b.y.v += 50; }); return t > 1.05; },
  /* fewer: the numbers fly over his head, he ducks */
  gare(t, p, m) { const h = Math.min(1, bosse(t, .02, .78) * 1.7), w = m.w(t, 1.35); p.y = 250 * h; p.sq = .05 * h; p.squint = .7 * h; p.brow = t < .72 ? [-.5 * h, -.5 * h] : [.8 * bosse(t, .72, .6), .8 * bosse(t, .72, .6)]; p.browTilt = -.2 * h; p.mouth = 1 - .24 * h; p.ext = p.ext.map((v, j) => v - .10 * h); p.gx = mix(p.gx, t < .7 ? .2 : -.05, w); p.gy = mix(p.gy, t < .7 ? -1 : .02, w); return t > 1.35; },
  /* over the button: he nods */
  oui(t, p, m) { const h = bosse(t, .02, .26) + bosse(t, .28, .26) + bosse(t, .54, .26), w = m.w(t, .9); p.y = 60 * h; p.pitch = .10 * h; p.mouth = 1.24; p.brow = [.7, .7]; p.gx = mix(p.gx, m.cote * .9, w); p.gy = mix(p.gy, .4, w); return t > .9; },
  /* bought: a somersault, then he shows the basket */
  joie(t, p, m) { const u = clamp((t - .16) / .74, 0, 1), h = 4 * u * (1 - u), v = t > 1.12, j = ph() ? 1 : 2, H = ph() ? 1100 : 980; p.lift = H * h; p.y = -H * h + 170 * bosse(t, 0, .2); m.rot = m.cote * TAU * u; if (m.act.b === undefined) m.act.b = m.turn; m.turn = m.act.b + 10 * ease(clamp(t / 1.1, 0, 1)); p.mouth = 1.36; p.brow = [1, 1]; const w = m.w(t, 2.7); p.gx = mix(p.gx, v ? (ph() ? -.2 : .7) : 0, w); p.gy = mix(p.gy, v ? -1 : 0, w); const e = pop((t - 1.08) * 2.6) * ease(clamp((2.6 - t) / .3, 0, 1)); if (e > 0) m.vers(p, e, '.panier b', .09 * Math.sin(t * 13)); passe(m, .9, () => { m.tombe(1.2); m.rot = 0; }); return t > 2.75; }
};
const SUITE = { mirage: ['doigt', 'roue'], solstice: ['pousse', 'doigt'], greenray: ['pied', 'roue'], zodiac: ['roue', 'pousse'] };

class Acteur {
  constructor(logo) {
    this.logo = logo; const cv = this.cv = document.createElement('canvas'); cv.className = 'acteur'; cv.setAttribute('aria-hidden', 'true'); cv.style.visibility = 'hidden'; const loge = document.createElement('div'); loge.className = 'loge'; loge.append(cv); (document.querySelector('.fil') || document.body).append(loge); this.c = cv.getContext('2d');
    this.etat = 'logo'; this.ou = null; this.dehors = false; this.t = 0; this.turn = 0; this.ts = 0; this.pli = {}; this.rot = 0; this.cote = 1; this.fl = new A.Flesh(); this.cr = new A.Spring(2.9, .36); this.sq = new A.Spring(3.1, .30); this.sun = new A.Spring(2.5, .40); this.lc = new A.Spring(2.9, .34); this.lx = new A.Spring(5, .8, .52); this.ly = new A.Spring(5, .8, -.46); this.tg = null; this.last = [0, 0, 0, 0];
    this.b = { x: new A.Spring(4.2, .22), y: new A.Spring(4.6, .24), r: new A.Spring(3.7, .20), s: new A.Spring(4.4, .26), tx: 0 }; this.L = {}; for (const k of ['P', 'I', 'N', 'K', 'S', 'U', 'N2']) this.L[k] = new A.Spring(3.2, .19); this.dep = null;
    const o = logo.o; o.mod = p => { if (this.lc.x) { p.y = (p.y || 0) + this.lc.x; p.sq = (p.sq || 0) + clamp(this.lc.x * .0004, -.06, .06); } return p; };
    o.lettres = (l, b) => { const q = this.dep ? Math.exp(-8 * this.dep.t) : 0, r = {}; for (const k in this.L) { const d = this.dep ? this.dep.l[k] : null, w = this.L[k].x; r[k] = [l[k][0] + (d ? d[0] * q : 0), l[k][1] + clamp(w, -.09, .09), l[k][2] + (k === 'K' ? -1 : k === 'S' ? 1 : 0) * w * .5]; } return r; };
    o.after = l => { if (this.sun.x < .02) return; const c = l.x, s = this.sun.x; c.save(); c.translate(S.x0 + 753, 729); c.scale(s, s); c.translate(-753, -729); S.paint(c, { legs: false, face: false, turn: this.ts }, { skin: '#FFB017' }); c.restore(); };
    o.autour = c => { const s = this.sun.x; if (s < .02) return; c.save(); c.translate(S.x0 + 753, 729); c.scale(s, s); c.translate(-753, -729); S.contour(c, { legs: false, turn: this.ts }); c.restore(); };
    this.loop = dt => this.pas(dt); this.loop.libre = true; this.loop.calme = () => this.calme; root.addEventListener('pointermove', e => { if (this.etat !== 'poste' || e.pointerType === 'touch') return; const q = this.pt, x = e.clientX - q.x, y = e.clientY + defile() - (q.y - q.h * .57), d = Math.hypot(x, y) || 1, m = Math.min(1, d / (q.h * .55)); this.tg = [x / d * m, y / d * m * .9, this.t + 1.8]; }, { passive: true }); root.addEventListener('resize', () => { this.taille(); });
  }
  /* one ray becomes the arm, the others fold like the fingers of a hand; the tip stays on the button while the body moves */
  montre(p, j, g, o = {}) {
    if (!g) return; const s = this.cote, pt = this.pt, b = this.b, H = this.bh || 56, x = ph() ? pt.x - 36 : pt.x + pt.h * .505 + 13 - 6 + b.x.x, y = ph() ? pt.y - 5 + b.y.x : pt.y - 1 - H * .5 + b.y.x;
    this.tend.push({ j, g, X: x + s * (o.dx || 0), Y: y + (o.dy || 0), a: ph() ? 2.15 - (o.a || 0) : .13 + (o.a || 0), tour: o.tour || 0 }); const v = clamp(g, 0, 1); p.ext = p.ext.map((q, i) => { const d = Math.min((i - j + 10) % 10, (j - i + 10) % 10); return this.tend.some(z => z.j === i) ? q : Math.min(q, q - (d === 1 ? .32 : .13) * v); });
  }
  vers(p, g, sel, an) { const e = document.querySelector(sel); if (!e) return; const r = e.getBoundingClientRect(), pt = this.pt, k = pt.h / 1689, cx = pt.x, cy = pt.y - (1682 - 729) * k, a = Math.atan2(r.top + r.height / 2 + defile() - cy, r.left + r.width / 2 - cx) + an, j = ((Math.round(4 + (a * 180 / Math.PI - 18) / 36) % 10) + 10) % 10, R = 1130 * k; this.tend.push({ j, g, X: cx + R * Math.cos(a), Y: cy + R * Math.sin(a), a, tour: 0 }); p.ext = p.ext.map((q, i) => i === j ? q : q - .14 * clamp(g, 0, 1)); }
  w(t, d) { return clamp(t / .12, 0, 1) * clamp((d - t) / .25, 0, 1); }
  taille() { const h = this.h1 = ph() ? (haut() < 500 ? 66 : 86) : clamp(haut() * .24, 150, 210); if (this.etat !== 'passe' && !this.grand) this.toile(h * 2.9, h * 2.35); if (this.ou && this.etat === 'poste') this.pt = this.place(this.ou); }
  toile(W, H) { const d = Math.min(3, root.devicePixelRatio || 1); this.w1 = W; this.hh = H; this.d = d; Object.assign(this.cv.style, { width: W + 'px', height: H + 'px' }); this.cv.width = Math.round(W * d); this.cv.height = Math.round(H * d); }
  /* where he stands: in the logo (it follows the window) or beside the button (it belongs to the page) */
  coin() { const l = this.logo, r = l.cv.getBoundingClientRect(), k = l.k * l.css; return { x: r.left + (l.o.pad[0] + S.x0 + 753) * k, y: r.top + (l.o.pad[1] + 1682) * k + defile(), h: 1689 * k }; }
  place(sec) { const e = sec.querySelector('.bouton'), a = e.style.translate, z = e.style.scale, o = e.style.rotate; e.style.translate = e.style.scale = e.style.rotate = ''; const r = e.getBoundingClientRect(), h = this.h1; this.bh = r.height; e.style.translate = a; e.style.scale = z; e.style.rotate = o; if (ph()) { const q = sec.querySelector('.rangs'), z = q ? r.top - q.getBoundingClientRect().bottom : h, H = clamp(z + 1, 48, h); return { x: r.right - 12 - H * .44, y: r.top + 3 + defile(), h: H }; } return { x: r.left - h * .505 - 13, y: r.bottom + 1 + defile(), h }; }
  borne(p) { const y = defile(), H = haut(); return { x: p.x, y: clamp(p.y, y - 30, y + H + p.h * 1.3), h: p.h }; }
  go(sec) {
    if (A.still() || sec === this.ou && this.etat !== 'logo' || !sec && this.etat === 'logo') return; if (!this.h1) this.taille(); const wasHome = this.etat === 'logo'; this.lacher(); this.ou = sec; this.act = null; this.rot = 0;
    if (wasHome) { const l = this.logo; this.dx = 0; if (l.t < l.film.dur) { const f = A.filmAt(l.t, l.film); this.dep = { l: f.l, t: 0 }; this.dx = f.p.x * l.k * l.css; l.t = l.film.dur; l.hold = false; } l.live = null; l.spin = null; this.parti = true; }
    this.elan = wasHome && !this.dx ? .20 : 0; this.t0 = 0; this.etat = 'elan'; this.from = wasHome ? null : this.borne(this.pt || this.coin()); this.turn = Math.round(this.turn / 10) * 10; this.cote = sec && ph() ? -1 : 1; if (sec) { this.b.el = sec.querySelector('.bouton'); this.b.tx = 0; } K.vis(this.loop);
  }
  /* the menu rises like a wave: it throws him back into the logo. When it closes he goes back to work */
  menu() { if (this.etat !== 'logo') this.go(null); }
  /* ------------------------------------------------ from page to page: he leaves his place, drops to the edge of the window and takes hold of the page */
  partir(o) {
    if (!this.h1) this.taille(); const home = this.etat === 'logo', l = this.logo, c = home ? this.coin() : this.borne(this.pt || this.coin()); this.lacher(); this.ou = null; this.act = null; this.rot = 0; this.turn = Math.round(this.turn / 10) * 10;
    if (home) { if (l.t < l.film.dur) l.t = l.film.dur; l.hold = false; l.live = null; l.spin = null; this.parti = this.dehors = true; l.o.skin = null; this.lc.set(0); this.sun.set(.35); this.sun.v = 9; for (const k in this.L) this.L[k].v += k === 'K' || k === 'S' ? .85 : .4; }
    const de = { x: c.x, y: c.y - defile(), h: c.h }, x1 = o.sens > 0 ? -o.ph.R : o.W + o.ph.R; this.etat = 'passe'; this.grand = true; this.toile(o.h * 1.72, o.h * 1.42); this.cv.style.position = 'fixed'; this.cv.style.visibility = ''; this.cv.style.zIndex = 26; this.fini = null;
    return new Promise(ok => { this.ps = Object.assign({ de, x1, etape: 'chute', t: 0, T: clamp(.11 + Math.hypot(x1 - de.x, o.sol - de.y) / 7600, .19, .30), ok }, o); K.vis(this.loop); });
  }
  /* the page gives way: from here on the graphics chip moves him, along the same curve as the page. The movement is handed over first, still; `lance` lets it go */
  pousser(lache) { const q = this.ps, P = q.ph, T = P.Tr + P.Tb, N = Math.ceil(T * 60), y = q.sol - (this.hh - 22); q.lache = lache; q.anim = this.cv.animate(Array.from({ length: N + 1 }, (_, i) => { const x = P.x(i / N * T); return { transform: `translate3d(${((q.sens > 0 ? x : q.W - x) - this.w1 / 2).toFixed(2)}px,${y.toFixed(2)}px,0)` }; }), { duration: T * 1000, easing: 'linear', fill: 'both' }); q.anim.pause(); return q.anim; }
  lance(t0) { Object.assign(this.ps, { etape: 'pousse', t0, n0: this.turn }); }
  /* f = what he does once he stands in the middle of the new page */
  arrive(f) { this.fini = f; }
  /* everything is written as if he pushed towards the right; for the other side the drawing is turned over */
  allure(dt, p) {
    const q = this.ps, k = q.h / 1689, P = q.ph, w = q.sens; q.t += dt; p.y = 0; p.mi = w; const face = (gx, gy, brow, mouth, squint = 0) => { p.gx = gx; p.gy = gy; p.brow = [brow, brow]; p.mouth = mouth; p.squint = squint; p.browTilt = squint * .4; }, mains = (bord, g) => { const x = w > 0 ? this.pt.x : q.W - this.pt.x, b = (v, j, a) => { const Y = q.sol - v * q.h; this.tend.push({ j, g, X: this.pt.x + bord(Y) - x + 3, Y, a, tour: 0 }); }; b(.47, 4, .16); b(.70, 3, -.30); };
    if (q.etape === 'chute') { const u = clamp(q.t / q.T, 0, 1), a = q.de, haut = a.y > q.sol * .4 ? .34 : .10, D = q.sol - a.y, c = haut * q.H * .5; this.pt = { x: mix(a.x, q.x1, u), y: a.y + D * u * (haut > .2 ? 1 : u) - 4 * c * u * (1 - u) * (haut > .2 ? 1 : .5), h: mix(a.h, q.h, ease(u)) }; p.phase = 8 + 1.6 * u; face(.8, .7, 1, 1.28); p.tilt = .10 * u; this.turn += dt * 6 * (1 - u); if (u >= 1) { q.etape = 'tient'; q.t = 0; this.turn = Math.round(this.turn); this.sq.v += 1.9; this.cr.v += 1500; q.ok(); } return this.pt; }
    if (q.etape === 'tient') { const e = clamp(q.t / .10, 0, 1); this.pt = { x: q.x1, y: q.sol, h: q.h }; p.bx = 4 * Math.sin(q.t * 52) * e; p.tilt = .10 + .12 * e; p.phase = 9.6 + (q.t > .2 ? (q.t - .2) * 7 : 0); p.y = 30 * e; face(1, .1, -.6 * e, 1.1, .6 * e); mains(() => 0, e); return this.pt; }
    const t = Math.max(0, (document.timeline.currentTime - q.t0) / 1000), x = P.x(t), H = q.H; this.pt = { x: w > 0 ? x : q.W - x, y: q.sol, h: q.h };
    // his feet slip first, then every step is as long as the ground he covers
    const n = (x + P.R) / (S.STEP * k) + 1.2 * (1 - Math.exp(-t / .07)), s = clamp((t - P.Tr) / P.Tb, 0, 1), lance = clamp((t - P.Tr) / .09, 0, 1), nr = this.nr = t < P.Tr ? n : this.nr === undefined ? n : this.nr;
    const nf = q.n0 + (P.x(P.Tr + P.Tb) + P.R) / (S.STEP * k) + 1.2; p.phase = 9.6 + (t < P.Tr ? n : mix(nr, 2 * Math.ceil((nr + .6) / 2) + .4, ease(s))); this.turn = q.n0 + n + (Math.round(nf) - nf) * ease(s); if (t < P.Tr) { p.tilt = .22; p.y = 36; face(1, .06, -.62, 1.14, .62); mains(Y => P.X(t) + (H - Y) * Math.sin(P.th(t)), 1); } else { if (q.lache) { q.lache(); q.lache = null; this.sq.v -= .9; } const r = Math.sin(Math.PI * Math.min(1, s * 1.05)); p.tilt = mix(.22, 0, ease(lance)) - .20 * r; p.y = 36 * (1 - s) + 16 * r; face(mix(1, -.05, clamp((s - .7) / .3, 0, 1)), .04, mix(-.62, 1, lance), 1.14 + .22 * lance); const e = (1 - lance) * .4 + .30 * r * (1 - s); p.ext = p.ext.map((v, j) => j === 4 || j === 3 ? v + e : v); if (w < 0) p.mi = -Math.cos(Math.PI * ease(clamp((s - .45) / .55, 0, 1))) || .02; }
    if (s >= 1 && this.fini) { const f = this.fini; this.fini = this.nr = undefined; this.turn = Math.round(this.turn / 10) * 10; if (q.anim) q.anim.cancel(); this.cv.style.position = ''; this.pt.y += defile(); this.etat = 'poste'; this.ou = undefined; this.ps = null; f(); }
    return this.pt;
  }
  /* on the home page the big one takes over from him */
  cacher() { this.cv.style.visibility = 'hidden'; this.etat = 'logo'; this.ou = null; this.grand = false; this.turn = 0; this.taille(); }
  rentrer() { if (this.etat !== 'logo') { this.go(null); return; } if (!this.dehors) return; this.dehors = false; delete this.logo.o.skin; this.sun.set(0); this.lc.v = 6200; for (const k in this.L) this.L[k].v += k === 'K' || k === 'S' ? .8 : .35; K.vis(this.loop); }
  /* he only breathes */
  get calme() { const b = this.b, g = this.tg && this.tg[2] > this.t ? this.tg : [.52, -.46]; return this.etat === 'poste' && !!this.ou && !this.act && this.t > (this.vif || 0) && b.x.quiet(0, .04) && b.y.quiet(0, .04) && b.r.quiet(0, .001) && b.s.quiet(0, .001) && this.cr.quiet(0, .6) && this.sq.quiet(0, .002) && this.lx.quiet(g[0], .01) && this.ly.quiet(g[1], .01) && this.sun.quiet(1, .01); }
  lacher() { const e = this.b.el; if (e) { e.style.translate = e.style.scale = e.style.rotate = ''; } this.b.el = null; }
  touche(f, up) { const s = this.cote; this.b.x.v += s * 210 * f; this.b.s.v += 1.1 * f; if (up) { this.b.y.v -= 190 * f; this.b.r.v += s * .62 * f; } const q = this.ou && this.ou.achat; if (q) q.onde(70 * f); }
  tombe(f) { this.cr.v += 4600 * f; this.sq.v += 2.2 * f; this.b.y.v += 170 * f; this.b.s.v += .8 * f; const q = this.ou && this.ou.achat; if (q) q.onde(150 * f); }
  jouer(n, o) { if (this.etat !== 'poste') return; if (this.act && this.act.b !== undefined) this.turn = Math.round(this.turn / 10) * 10; this.rot = 0; this.b.tx = 0; this.act = Object.assign({ f: ACTES[n], t: 0, lt: -1, nom: n }, o); }
  pas(dt) {
    const n = Math.max(1, Math.round(dt / A.DT)); this.t += dt; this.t0 += dt; this.ts += dt * .55; const p = { gx: this.lx.x, gy: this.ly.x, bx: 0, y: 0, lift: 0, tilt: 0, sq: 0, brow: [0, 0], browTilt: 0, squint: 0, mouth: 1, pupil: 1, blink: [0, 0], ext: ZERO(), phase: 8, yaw: 0, pitch: 0 }; this.pli = {}; this.tend = []; let pt = this.pt, rot = 0; if (this.dep) { this.dep.t += dt; if (this.dep.t > .8) this.dep = null; }
    if (this.etat === 'elan') {
      if (this.t0 < this.elan) { this.lc.go(0); this.lc.x = 230 * ease(this.t0 / this.elan); this.lc.v = 0; this.logo.draw(); return true; }
      this.etat = 'vol'; this.t0 = 0; if (!this.from) { this.dehors = true; this.logo.o.skin = null; this.lc.set(0); this.sun.set(.35); this.sun.v = 9; for (const k in this.L) this.L[k].v += k === 'K' || k === 'S' ? .85 : .4; const c = this.coin(); this.from = { x: c.x + this.dx, y: c.y, h: c.h }; this.fixe = this.from.y - defile(); } else this.fixe = null;
      const B = this.ou ? this.place(this.ou) : this.coin(), dist = Math.hypot(B.x - this.from.x, B.y - this.from.y); this.T = this.grand ? clamp(.38 + dist / 2800, .5, .78) : clamp(.52 + dist / 1900, .62, 1.05); this.H = Math.max(70, Math.abs(B.y - this.from.y) * .27 + 60); this.sens = B.x >= this.from.x ? 1 : -1; this.cv.style.visibility = ''; this.cv.style.zIndex = 26;
    }
    if (this.etat === 'vol') {
      const u = clamp(this.t0 / this.T, 0, 1), a = this.from, B = this.ou ? this.place(this.ou) : this.coin(), ya = this.fixe === null ? a.y : this.fixe + defile(); pt = { x: mix(a.x, B.x, u), y: mix(ya, B.y, u) - 4 * this.H * u * (1 - u), h: mix(a.h, B.h, ease(clamp(u * 1.1, 0, 1))) }; rot = this.sens * TAU * u; p.phase = 8 + 4 * u; p.gx = this.sens * .9; p.gy = .6; p.brow = [1, 1]; p.mouth = 1 + .36 * Math.sin(Math.PI * Math.min(1, u * 1.2)); p.pupil = .84; this.turn += dt * 9 * this.sens * (1 - u); this.pt = pt;
      if (u >= 1) { if (this.grand) { this.grand = false; this.toile(this.h1 * 2.9, this.h1 * 2.35); } this.turn = Math.round(this.turn / 10) * 10; this.lx.set(p.gx); this.ly.set(p.gy); if (this.ou) { this.etat = 'poste'; this.pt = this.place(this.ou); this.cv.style.zIndex = 12; this.tombe(1); this.suite = 0; this.next = this.t + .55; rot = 0; } else { this.etat = 'logo'; this.dehors = false; delete this.logo.o.skin; this.sun.set(0); this.lc.v = 6200; for (const k in this.L) this.L[k].v += k === 'K' || k === 'S' ? .8 : .35; this.cv.style.visibility = 'hidden'; this.turn = 0; } }
    }
    if (this.etat === 'passe') pt = this.allure(dt, p);
    else if (this.etat === 'poste' && this.ou) {
      if ((this.im = (this.im || 0) + 1) % 40 === 0) this.pt = this.place(this.ou); pt = this.pt; const g = this.tg && this.tg[2] > this.t ? this.tg : [.52, -.46]; for (let i = 0; i < n; i++) { this.lx.go(g[0]); this.ly.go(g[1]); } p.gx = this.lx.x; p.gy = this.ly.x; p.yaw = clamp((p.gx - .52) * .06, -.1, .1); p.y = 7 * Math.sin(this.t * 2.2); const bl = Math.sin(Math.PI * clamp(((this.t + 1.2) % 3.9) / .17, 0, 1));
      if (this.act) { const a = this.act; a.t += dt; const fini = a.f(a.t, p, this); a.lt = a.t; if (fini) { this.act = null; this.rot = 0; this.b.tx = 0; this.turn = Math.round(this.turn / 10) * 10; this.next = this.t + (this.suite < 3 ? 3.4 : 8); } } else if (this.t > this.next && !this.couvert) { const q = SUITE[this.ou.id] || (this.ou.id === 'gestes' ? null : SUITE.solstice); if (q) this.jouer(q[this.suite++ % q.length]); }
      rot = this.rot; if (!p.squint) p.blink = [bl, bl];
      const b = this.b; if (b.el) { for (let i = 0; i < n; i++) { b.x.go(b.tx); b.y.go(0); b.r.go(0); b.s.go(0); } b.el.style.translate = `${b.x.x.toFixed(2)}px ${b.y.x.toFixed(2)}px`; b.el.style.scale = `${(1 - b.s.x * .22).toFixed(4)} ${(1 + b.s.x * .75).toFixed(4)}`; b.el.style.rotate = b.r.x.toFixed(4) + 'rad'; }
    }
    for (let i = 0; i < n; i++) { this.sun.go(this.dehors ? 1 : 0); this.lc.go(0); for (const k in this.L) this.L[k].go(0); this.cr.go(0); this.sq.go(0); }
    if (this.etat !== 'logo') {
      const X = p.bx, Y = p.y + (p.lift ? 0 : this.cr.x), l = this.last, h = Math.max(dt, .004), vx = (X - l[0]) / h, vy = (Y - l[1]) / h, ax = clamp((vx - l[2]) / h, -9000, 9000), ay = clamp((vy - l[3]) / h, -9000, 9000); this.last = [X, Y, vx, vy]; for (let i = 0; i < n; i++) this.fl.go(this.turn, ax, ay); p.y += this.cr.x; p.sq += clamp(this.sq.x, -.12, .12); this.fl.put(p); for (const j in this.pli) p.bend[j] = p.bend[j] * .35 + this.pli[j]; this.dessiner(p, pt, rot);
    }
    if (!this.logo.on && !(this.ps && this.ps.etape === 'pousse')) this.logo.draw(); if (this.etat !== 'logo') return true; for (const k in this.L) if (!this.L[k].quiet(0, 8e-4)) return true; if (!this.lc.quiet(0, .3) || this.dep) return true; this.lc.set(0); this.logo.draw(); return false;
  }
  dessiner(p, pt, rot) { const c = this.c, d = this.d, k = pt.h / 1689, W = this.w1, base = this.hh - 22; this.cv.style.transform = `translate3d(${(pt.x - W / 2).toFixed(2)}px,${(pt.y - base).toFixed(2)}px,0)`; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height); c.setTransform(d * k, 0, 0, d * k, (W / 2 - 753 * k) * d, (base - 1682 * k) * d); if (p.mi !== undefined && p.mi !== 1) { c.translate(753, 0); c.scale(p.mi, 1); c.translate(-753, 0); } if (rot) { const y = 729 + (p.y || 0); c.translate(753, y); c.rotate(rot); c.translate(-753, -y); }
    if (this.tend.length) { const co = Math.cos(p.tilt), si = Math.sin(p.tilt); p.bras = this.tend.map(z => { const u = (753 + (z.X - pt.x) / k - S.c[0] - p.bx) / (1 + p.sq), v = (1682 + (z.Y - pt.y) / k - S.c[1] - p.y - BOB) / (1 - p.sq), x = u * co + v * si, y = v * co - u * si, ct = Math.cos(z.tour), st = Math.sin(z.tour); return { j: z.j, g: z.g, x: x * ct - y * st, y: x * st + y * ct, a: z.a - p.tilt + z.tour }; }); }
    S.paint(c, p); }
}
root.Acteur = Acteur; root.Acteur.ACTES = ACTES;
})(window);
