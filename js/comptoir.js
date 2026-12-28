/* The counter. A real 33 cl bottle: 23.6 cm high, 6.1 cm wide, standing on a ring of 5.2 cm, its weight 9.3 cm above the table.
   The next beer slides in, knocks the first one out and takes its place; both rock on the edge of their base,
   quicker and quicker until they stand still (rocking of a solid on its edge, G. W. Housner, 1963). Lengths in cm, time in seconds. */
(function (root) {
'use strict';
const S = root.Soleil, K = root.Ciel, A = root.Anime, { clamp, mix } = S, G = 981, HB = 23.6, BASE = 2.6, RAY = 3.05, HAUT = 9.3, RR = Math.hypot(BASE, HAUT), AL = Math.atan2(BASE, HAUT), IC = 32.4, I0 = IC + RR * RR, P2 = G * RR / I0, REB = 1 - (RR * RR / I0) * (1 - Math.cos(2 * AL)), MU = .15, CHOC = .36, PAS = 1 / 480;
const img = {}, charger = (n, vite) => img[n] || (img[n] = K.net(n, vite)), OMBRE = 'img/boutique/ombre.webp';
class Bouteille {
  constructor(id, im) { this.id = id; this.im = im; this.x = 0; this.v = 0; this.th = 0; this.w = 0; this.a = MU * G; }
  /* one small step: it slides, it leans on one edge, falls back, leans on the other; every knock takes a little of its speed */
  pas(h) {
    let ac = 0; if (this.v) { ac = -Math.sign(this.v) * this.a; const v = this.v + ac * h; if (v * this.v <= 0) { this.v = 0; ac = 0; } else this.v = v; this.x += this.v * h; }
    if (this.main) return; if (!this.th && !this.w) return; const s = this.th > 0 || (!this.th && this.w > 0) ? 1 : -1, q = AL - Math.abs(this.th); this.w += h * P2 * (-s * Math.sin(q) - ac / G * Math.cos(q)); const t = this.th + this.w * h;
    if (this.th && t * this.th <= 0) { this.w *= REB; this.coups = (this.coups || 0) + 1; this.th = 0; if (Math.abs(this.w) < .035) this.w = 0; } else this.th = clamp(t, -.24, .24), Math.abs(t) > .24 && (this.w = 0);
  }
  get calme() { return !this.v && !this.w && !this.th && !this.main; }
}
class Comptoir {
  constructor(hote, id, o) {
    this.h = hote; this.o = o; this.cv = document.createElement('canvas'); this.cv.className = 'comptoir'; this.cv.setAttribute('role', 'img'); hote.prepend(this.cv); this.c = this.cv.getContext('2d'); this.L = []; this.g = []; this.id = id; this.attente = null; this.vu = false;
    this.loop = dt => this.tour(dt); new ResizeObserver(() => { if (hote.isConnected) this.fit(); }).observe(hote); new IntersectionObserver(e => { this.vu = e[0].isIntersecting; if (this.vu) this.vite(); }).observe(hote);
    // a page that comes in waits for its bottle: it stands there before the old page has left
    const vite = !!root.Page.recueil; root.Page.attend(Promise.all([charger(OMBRE, vite), charger(`img/bouteille-${id}.webp`, vite)]).then(([om, b]) => { this.om = om; if (o.rang) { this.pret = true; return this.fit(); } this.L = [new Bouteille(id, b)]; this.pret = true; this.fit(); this.tac(.55); (o.tous || []).forEach(n => charger(`img/bouteille-${n}.webp`)); }));
    if (o.rang) return; const cv = this.cv, pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - this.W / 2) / this.k, (this.sol - (e.clientY - r.top)) / this.k]; };
    cv.addEventListener('pointerdown', e => { const b = this.L[this.L.length - 1]; if (!b || this.neuf || e.button) return; const [x, y] = pos(e); if (Math.abs(x - b.x) > 4.6 || y < -1.5 || y > HB + 1) return; this.p = { x, y: Math.max(1, y), x0: b.x, th0: b.th, t: performance.now(), px: x, v: 0 }; b.main = true; b.w = 0; b.v = 0; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* gone */ } cv.classList.add('prise'); this.vite(); });
    cv.addEventListener('pointermove', e => { const [x, y] = pos(e), b = this.L[this.L.length - 1], p = this.p; if (!p) { cv.style.cursor = b && Math.abs(x - b.x) < 4 && y > 0 && y < HB ? 'grab' : ''; return; } const n = performance.now(), d = x - p.x; p.v = mix(p.v, (x - p.px) / Math.max(.004, (n - p.t) / 1000), .45); p.px = x; p.t = n; if (p.y > HAUT * .86) p.but = clamp(p.th0 + d / p.y, -.30, .30); else p.gx = clamp(p.x0 + d, -9, 9); if (Math.abs(p.but || 0) >= .262 || Math.abs(p.gx || 0) >= 8.9) { const s = Math.sign(p.but || p.gx); this.lache(); this.o.suivante(s); } this.vite(); });
    const fin = () => { const p = this.p; if (!p) return; const v = p.v; this.lache(); if (Math.abs(v) > 95) this.o.suivante(Math.sign(v)); this.vite(); }; cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', () => { this.lache(); this.vite(); });
  }
  lache() { const b = this.L[this.L.length - 1]; if (b) { b.main = false; b.w = 0; if (Math.abs(b.th) < .002) b.th = 0; } this.p = null; this.cv.classList.remove('prise'); }
  /* on a phone the whole bottle stands between the header and the words */
  fit() { if (this.dodo) return; const z = K.toile(this.cv), h = A.petit() ? root.ECRAN.haut : 0; this.W = z.W; this.H = z.H; this.d = z.d; this.sol = this.H * .886 + (h ? Math.min(14, this.H * .03) : 0); this.hb = Math.min(h ? this.sol - h - 12 : this.H * .775, this.W * .98); this.k = this.hb / HB; this.dessin(); }
  dormir(o) { if (o === !!this.dodo) return; this.dodo = o; if (o) this.cv.width = this.cv.height = 0; else this.fit(); }
  vite() { if (this.vu || !this.pret) K.vis(this.loop); }
  /* somebody has just put it down */
  tac(w) { const b = this.L[0]; if (!b || A.still()) return this.dessin(); b.w = w; this.vite(); }
  /* the next beer arrives from the side `s` (1 = from the right, going left) */
  async servir(id, s, front, encore) {
    if (id === this.id && !this.neuf && !encore) return; const im = await charger(`img/bouteille-${id}.webp`); this.id = id; if (!this.pret || A.still() || !this.vu) { this.L = [new Bouteille(id, im)]; this.neuf = null; front && front(null); this.dessin(); return; }
    if (this.neuf) { this.L = [this.neuf.b]; this.neuf.b.x = 0; this.neuf.b.v = 0; this.neuf = null; } const o = this.L[this.L.length - 1]; if (this.p) this.lache(); const b = new Bouteille(id, im), a = b.a, bord = this.W / 2 / this.k + 4.2, vin = Math.sqrt(2 * a * (2 * RAY + Math.max(0, s * o.x))), vh = vin / ((1 - CHOC) / 2), D = Math.max(0, bord - (s * o.x + 2 * RAY));
    b.x = s * bord; b.v = -s * Math.sqrt(vh * vh + 2 * a * D); const vo = vh * (1 + CHOC) / 2, loin = bord + s * o.x + 1; o.a = Math.min(a, vo * vo / (2 * loin) * .82); this.L = [o, b]; this.neuf = { b, o, s, front, fait: false }; this.vite();
  }
  choc() {
    const { b, o, s } = this.neuf, vh = Math.abs(b.v); this.neuf.fait = true; b.x = o.x + s * 2 * RAY; b.v = -s * vh * (1 - CHOC) / 2; o.v = -s * vh * (1 + CHOC) / 2; o.th = 0; o.w = s * 1.75; b.th = 0; b.w = -s * 1.02;
    // cold glass: the drops of water jump off
    for (let i = 0; i < 26; i++) { const y = 2 + Math.random() * 19, q = Math.random() < .5 ? -1 : 1; this.g.push({ x: o.x + s * RAY * (y > 12 ? .9 : 1) + (Math.random() - .5) * .8 + (y > 13 ? q * 1.4 : 0), y, z: Math.random() * 2.2 - .6, u: -s * 30 * Math.random() + q * (12 + 46 * Math.random()), v: 20 + 85 * Math.random(), r: .055 + .11 * Math.random() * Math.random(), t: 0 }); }
  }
  tour(dt) {
    if (!this.pret) return false; const n = Math.max(1, Math.round(dt * .84 / PAS)), f = this.neuf; for (let i = 0; i < n; i++) { this.L.forEach(b => b.pas(PAS)); if (f && !f.fait && f.s * (f.b.x - f.o.x) <= 2 * RAY) this.choc(); }
    const p = this.p, m = this.L[this.L.length - 1]; if (p && m) { const e = 1 - Math.exp(-dt * 24); if (p.but !== undefined) m.th += (p.but - m.th) * e; if (p.gx !== undefined) { const x = m.x; m.x += (p.gx - m.x) * e; m.th = clamp(mix(m.th, -(m.x - x) / Math.max(dt, .004) * .0011, .3), -.05, .05); } }
    this.g = this.g.filter(d => { d.t += dt; if (d.pose) { d.pose += dt; return d.pose < 1.5; } const h = dt * .84; d.x += d.u * h; d.v -= G * h; d.y += d.v * h; if (d.y <= -d.z) { d.y = -d.z; d.pose = .001; } return true; });
    if (f) { const lead = f.fait ? f.o : f.b, xp = this.W / 2 + lead.x * this.k; f.front && f.front(xp, f.s, f.fait); if (f.fait && f.b.calme && (Math.abs(f.o.x) * this.k > this.W / 2 + 3.6 * this.k)) { this.L = [f.b]; this.neuf = null; f.b.x = 0; f.front && f.front(null); } }
    this.dessin(); return this.vu && !A.still() && (!!this.neuf || !!this.p || this.g.length > 0 || this.L.some(b => !b.calme));
  }
  dessin() {
    const { c, W, H, d, k, sol } = this; if (!this.pret || !W || this.dodo) return; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); const hs = 500 * this.hb / 1000, ws = 860 * this.hb / 1000;
    this.L.forEach(b => { const x = W / 2 + b.x * k, u = Math.abs(b.th) / AL; c.globalAlpha = 1 - .25 * u; c.drawImage(this.om, x - ws / 2 + b.th * k * 6, sol - 360 * this.hb / 1000, ws, hs); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1), s = Math.sign(b.th); c.save(); c.globalAlpha = 1; c.translate(x + s * BASE * k * .5 * Math.min(1, u * 3), sol - .16 * k); c.scale(BASE * k * (1.16 - .35 * Math.min(1, u * 2)), .52 * k); g.addColorStop(0, 'rgba(24,18,26,.72)'); g.addColorStop(.72, 'rgba(24,18,26,.48)'); g.addColorStop(1, 'rgba(24,18,26,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); });
    this.g.forEach(q => { const x = W / 2 + q.x * k, y = sol - q.y * k, r = Math.max(.8, q.r * k); if (!q.pose) return; c.globalAlpha = .5 * (1 - q.pose / 1.5); c.fillStyle = '#8f90a3'; c.beginPath(); c.ellipse(x, y, r * 1.9, r * .62, 0, 0, 6.3); c.fill(); });
    this.L.forEach(b => { const s = b.th > 0 ? 1 : b.th < 0 ? -1 : 0, w = this.hb * b.im.width / b.im.height, x = W / 2 + b.x * k; c.save(); c.globalAlpha = 1; c.translate(x + s * BASE * k, sol); c.rotate(b.th); c.imageSmoothingQuality = 'high'; c.drawImage(b.im, -s * BASE * k - w / 2, -this.hb, w, this.hb); c.restore(); });
    this.g.forEach(q => { if (q.pose) return; const x = W / 2 + q.x * k, y = sol - q.y * k, r = Math.max(.8, q.r * k); c.globalAlpha = .9; c.fillStyle = 'rgba(96,98,120,.55)'; c.beginPath(); c.arc(x, y + r * .25, r, 0, 6.3); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - r * .1, y - r * .1, r * .72, 0, 6.3); c.fill(); }); c.globalAlpha = 1;
  }
}
/* several beers side by side on the same floor: the mouse that passes makes them rock */
class Rang extends Comptoir {
  constructor(hote, ids, liens) { super(hote, ids[0], { rang: true, suivante() {} }); this.ids = ids; this.liens = liens; Promise.all(ids.map(i => charger(`img/bouteille-${i}.webp`))).then(L => { this.L = ids.map((id, i) => new Bouteille(id, L[i])); this.plein = true; this.fit(); this.L.forEach((b, i) => setTimeout(() => this.touche(i, i % 2 ? -1 : 1), 90 * i)); }); liens.forEach((a, i) => { let x = 0; a.addEventListener('pointerenter', e => { x = e.clientX; const r = a.getBoundingClientRect(); this.touche(i, e.clientX < r.left + r.width / 2 ? 1 : -1); }); a.addEventListener('focusin', () => this.touche(i, 1)); }); }
  touche(i, s) { const b = this.L[i]; if (!b || A.still()) return; b.w = clamp(b.w + s * 1.25, -1.5, 1.5); this.vite(); }
  fit() { if (this.dodo) return; const z = K.toile(this.cv); this.W = z.W; this.H = z.H; this.d = z.d; const L = this.liens; if (!L) return; this.sol = Math.min(...L.map(e => e.offsetTop + e.querySelector('b').offsetTop)) - (A.petit() ? 14 : 26); this.hb = Math.min(this.sol * .955, L[0].offsetWidth * 3.35); this.k = this.hb / HB; if (this.plein) this.L.forEach((b, i) => { const a = this.liens[i]; b.x = (a.offsetLeft + a.offsetWidth / 2 - this.W / 2) / this.k; }); this.dessin(); }
}
root.Comptoir = Comptoir; root.Rang = Rang;
})(window);
