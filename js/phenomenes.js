/* One thing to do on each beer page. Every name is a real thing in the sky: a mirage, a solstice, the green ray, the zodiac.
   Shapes and colours are those of the label, and the sun is always him. */
(function (root) {
'use strict';
const S = root.Soleil, K = root.Ciel, A = root.Anime, { clamp, mix } = S, { C, E, vis, toile, pop, smooth } = K, TAU = Math.PI * 2, still = () => A.still(), $ = (s, r) => r.querySelector(s);
const disc = (c, x, y, r, col) => { if (r <= 0) return; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); }, dix = v => new Array(10).fill(v), cligne = (t, p) => { const u = (t % p) / .16, b = u < 1 ? Math.sin(Math.PI * u) : 0; return [b, b]; };
/* him: the middle of his crown at x, y; r = from the middle to the tips */
function lui(c, x, y, r, pose, col) { const k = r / 750; c.save(); c.translate(x, y); c.scale((pose.miroir ? -1 : 1) * k, k); c.rotate(pose.rot || 0); c.translate(-753, -729); S.paint(c, pose, col); c.restore(); }
const haut = ext => { let m = 1e9; S.shape({ legs: false, face: false, ext }).forEach(l => l.p.forEach(p => { for (let i = 1; i < p.length; i += 2) if (p[i] < m) m = p[i]; })); return (729 - m) / 750; }, SOMMET = haut(dix(0)), DERNIER = dix(0).map((_, j) => haut(dix(0).map((_, i) => i === j ? .5 : 0))).reduce((b, v, j, L) => v > L[b] ? j : b, 0);

class Scene {
  constructor(sec) {
    this.sec = sec; this.cv = $('canvas', sec); this.c = this.cv.getContext('2d'); this.lu = $('.lu', sec); this.gros = $('.gros', sec); { const e = E[sec.dataset.jeu], h = /mirage|greenray/.test(sec.dataset.jeu) ? e.haut : e.anneau; sec.style.backgroundColor = h; sec.dataset.bords = h + ' ' + (sec.dataset.jeu === 'zodiac' ? e.bas : e.anneau); } this.t = 0; this.seen = false; this.loop = dt => { this.t += dt; this.pas(dt); this.dessin(); return this.seen && !still(); }; this.loop.calme = () => this.calme;
    new ResizeObserver(() => { if (!sec.isConnected) return; const z = toile(this.cv); Object.assign(this, { W: z.W, H: z.H, B: z.H - (root.ECRAN ? root.ECRAN.barre : 0), d: z.d, ph: A.petit() && !A.couche() }); this.fit(); this.peint(); }).observe(sec);
    new IntersectionObserver(e => { const v = e[e.length - 1]; this.seen = v.intersectionRatio > .25; if (this.seen) { this.vu && this.vu(); still() ? this.peint() : vis(this.loop); } }, { threshold: [0, .25, .5] }).observe(sec);
  }
  get calme() { return false; }
  fit() {} peint() { if (this.W) this.dessin(); }
  get sousTexte() { return this.lu.getBoundingClientRect().bottom - this.sec.getBoundingClientRect().top; }
  dit(s) { if (this.lu.textContent !== s) this.lu.textContent = s; }
  pt(e) { const r = this.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
}

/* ------------------------------------------------ Green Ray: the last edge of the sun turns green, less than half a second */
class Rayon extends Scene {
  constructor(sec) {
    super(sec); this.h = 1.12; this.ph0 = 'descend'; this.u = 0; this.v = .5; this.saut = new A.Spring(1.5, .42, 0); this.gagne = -1; this.eclat = -1; let b = 0; try { b = +localStorage.rayonvert || 0; } catch (_) { /* private window */ } this.best = b; this.nouveau(); this.dit(b ? `Ton record : ${this.sec1(b)}.` : (root.matchMedia('(hover: hover)').matches ? 'Clique' : 'Touche l’écran') + ' quand il devient vert.');
    sec.addEventListener('pointerdown', e => { if (!e.target.closest('a,button') && !e.button) this.clic(); }); this.cv.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) this.clic(); } });
  }
  sec1(v) { return v.toFixed(2).replace('.', ',') + ' s'; }
  nouveau() { this.etat = 'descend'; this.u = 0; this.v = 2.1 / (3.1 + 2.2 * Math.random()); }
  clic() {
    if (this.etat === 'descend' && this.h > .95) return; if (this.etat === 'eclair') { const s = Math.max(.01, this.u); this.etat = 'gagne'; this.u = 0; this.gagne = 0; this.saut.set(this.h); if (!this.best || s < this.best) { this.best = s; try { localStorage.rayonvert = s; } catch (_) { /* private window */ } } this.dit(`Attrapé en ${this.sec1(s)}. Ton record : ${this.sec1(this.best)}.`); }
    else if (this.etat === 'descend') { this.etat = 'tot'; this.u = 0; this.saut.set(this.h); this.dit('Trop tôt.'); } else if (this.etat === 'nuit' && this.u < .9 && !this.tard) { this.tard = true; this.dit('Trop tard.'); }
  }
  pas(dt) {
    this.u += dt; const s = this.etat, n = Math.max(1, Math.round(dt / A.DT)); if (this.gagne >= 0) this.gagne += dt;
    if (s === 'descend') { this.h -= this.v * dt; if (this.h <= -SOMMET + .17) { this.etat = 'eclair'; this.eclat = 0; this.u = 0; this.tard = false; } }
    else if (s === 'eclair') { this.h = Math.max(-SOMMET + .07, this.h - .20 * dt); this.eclat += dt; if (this.u > .45) { this.etat = 'nuit'; this.u = 0; } }
    else if (s === 'nuit') { this.h -= .5 * dt; this.eclat += dt; if (this.u > 1.15) { this.etat = 'leve'; this.u = 0; this.saut.set(this.h); } }
    else { for (let i = 0; i < n; i++) this.saut.go(s === 'gagne' ? .62 : s === 'tot' ? Math.max(.25, this.h) : 1.12); this.h = this.saut.x; if (s === 'gagne' ? this.u > 3.4 : this.u > (s === 'tot' ? .85 : 1.0)) { if (s === 'leve') this.nouveau(); else { this.etat = 'leve'; this.u = 0; } } if (s === 'leve') { this.gagne = this.gagne > 0 ? -1 : this.gagne; this.eclat = -1; } }
  }
  fit() { const { W, H, ph } = this; this.x = ph ? W * .5 : W * .67; this.hz = ph ? this.B * .70 : H * .64; this.r = ph ? Math.min(W * .36, (this.hz - this.sousTexte - 10) / 2.12) : Math.min(H * .30, W * .19); }
  dessin() {
    const { c, W, H, d, x, hz, r, h, t } = this, e = E.greenray, y = hz - h * r, bas = clamp((1.1 - h) / 2.1, 0, 1); c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = e.haut; c.fillRect(0, 0, W, H);
    const g = this.gagne; if (g >= 0) { const u = 1 - Math.pow(1 - clamp(g / .5, 0, 1), 3); c.save(); c.beginPath(); c.rect(0, 0, W, hz); c.clip(); disc(c, x, hz, u * Math.hypot(Math.max(x, W - x), hz) * 1.02, '#25B565'); disc(c, x, hz, smooth((g - .12) / .5) * Math.hypot(Math.max(x, W - x), hz) * 1.02, e.champ); const f = smooth((g - .3) / .7); c.fillStyle = e.rayon; for (let i = 0; i < 9; i++) { const an = -Math.PI + (i + .5) / 9 * Math.PI + .02 * Math.sin(t * .8 + i), w = Math.PI / 18 * .5 * f, L = W * 1.4; c.beginPath(); c.moveTo(x, hz); c.lineTo(x + L * Math.cos(an - w), hz + L * Math.sin(an - w)); c.lineTo(x + L * Math.cos(an + w), hz + L * Math.sin(an + w)); c.fill(); } c.restore(); }
    // the sun, cut by the horizon
    c.save(); c.beginPath(); c.rect(0, 0, W, hz); c.clip(); const vert = this.etat === 'eclair' || (this.etat === 'nuit' && this.u < .06), rit = this.etat === 'tot' || (this.etat === 'nuit') ? 1 : 0, joie = this.etat === 'gagne' ? 1 : 0, pose = { legs: false, turn: this.turn || 0, gx: joie ? 0 : -.55 * (1 - bas), gy: joie ? 0 : mix(.1, -.9, bas), mouth: 1 + .3 * joie + .22 * rit, brow: joie || rit ? [1, 1] : [mix(0, .8, bas), mix(0, .8, bas)], blink: joie ? [0, 0] : cligne(t, 3.1), tilt: joie ? .10 * Math.sin(this.u * 9) * Math.exp(-this.u * 1.2) : 0, ext: joie ? dix(.10 * Math.sin(this.u * 11) * Math.exp(-this.u * 1.4) + .06) : dix(0).map((_, j) => vert && j === DERNIER ? .62 * Math.sin(Math.PI * clamp(this.eclat / .46, 0, 1)) : 0) };
    lui(c, x, y, r, pose, vert ? { skin: '#19B85C' } : undefined); c.restore();
    c.fillStyle = e.anneau; c.fillRect(0, hz, W, H - hz + 1); if (this.eclat >= 0 && this.eclat < .9) { const u = 1 - Math.pow(1 - clamp(this.eclat / .30, 0, 1), 3), a = 1 - smooth((this.eclat - .42) / .4); c.globalAlpha = a; c.fillStyle = '#7BE0A0'; const l = u * W; c.beginPath(); c.ellipse(x, hz, l, 5, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
    // the reflection of the label
    const B = [.10, .27, .44, .61, .78, .96, 1.13, 1.30, 1.47, 1.64, 1.81], L = [1.22, 1.24, 1.25, 1.25, 1.24, 1.22, 1.19, 1.09, .87, .65, .39], on = g >= 0 ? 1 : clamp((h + SOMMET) * 1.15, 0, 1), m = (H - hz) / 1.98; c.fillStyle = vert ? '#25B565' : e.bas; c.beginPath(); B.forEach((v, i) => { const w = L[i] * r * .98 * smooth(on * 1.7 - i * .06) * (1 + .03 * Math.sin(t * 1.4 + i * 1.1)); if (w < 2) return; const lx = x + r * .03 * Math.sin(t * .9 + i * .8), ly = hz + v * m; c.moveTo(lx + w, ly); c.ellipse(lx, ly, w, .064 * m * Math.min(1, w / 26), 0, 0, TAU); }); c.fill();
  }
}

/* ------------------------------------------------ Solstice: the thirty sticks of the label are the year, each as long as its day in Rambouillet */
const RAD = Math.PI / 180, PHI = 48.644 * RAD, MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], AN0 = Date.UTC(new Date().getFullYear(), 0, 1), J2000 = Date.UTC(2000, 0, 1, 12), DJ = 864e5;
/* hours between sunrise and sunset: position of the sun (Astronomical Almanac, low precision), its radius and the refraction of the air counted */
const heures = j => { const n = (AN0 + (j + .5) * DJ - J2000) / DJ, g = (357.529 + .98560028 * n) * RAD, L = (280.459 + .98564736 * n + 1.915 * Math.sin(g) + .020 * Math.sin(2 * g)) * RAD, s = Math.sin(23.439 * RAD) * Math.sin(L), dl = Math.asin(s); return 2 * Math.acos(clamp((Math.sin(-.833 * RAD) - Math.sin(PHI) * s) / (Math.cos(PHI) * Math.cos(dl)), -1, 1)) / RAD / 15; };
class Annee extends Scene {
  constructor(sec) {
    super(sec); this.ici = Math.floor((Date.now() - AN0) / DJ); this.a = this.ici; this.v = 0; this.r0 = new A.Spring(1.1, .72, still() ? 0 : 150); this.fete = new A.Spring(2.0, .24, 0); this.L = Array.from({ length: 30 }, (_, i) => heures((i + .5) * 365 / 30)); let m = 0, w = 99; for (let j = 0; j < 365; j++) { const h = heures(j); if (h > m) { m = h; this.ete = j; } if (h < w) { w = h; this.hiver = j; } } this.rg = $('input', sec); this.rg.value = this.a;
    this.rg.addEventListener('input', () => { this.v = 0; this.r0.set(0); this.a = +this.rg.value; this.lire(); if (still()) this.peint(); }); const cv = this.cv; cv.addEventListener('pointerdown', e => { const [x, y] = this.pt(e); if (Math.hypot(x - this.x, y - this.y) > this.R * 2.1) return; this.p = { x, y, t: performance.now(), doigt: e.pointerType === 'touch' }; this.v = 0; this.a += this.r0.x; this.r0.set(0); cv.setPointerCapture(e.pointerId); cv.classList.add('prise'); });
    cv.addEventListener('pointermove', e => { const [x, y] = this.pt(e), p = this.p; if (!p) { cv.style.cursor = Math.hypot(x - this.x, y - this.y) < this.R * 2.1 ? 'grab' : 'default'; return; } const n = performance.now(); let q = p.doigt ? (x - p.x) / (this.R * 1.5) : Math.atan2(y - this.y, x - this.x) - Math.atan2(p.y - this.y, p.x - this.x); if (q > Math.PI) q -= TAU; if (q < -Math.PI) q += TAU; const da = -q / TAU * 365; this.a += da; this.v = mix(this.v, da / Math.max(.004, (n - p.t) / 1000), .4); p.x = x; p.y = y; p.t = n; if (still()) this.peint(); });
    const fin = () => { if (!this.p) return; if (performance.now() - this.p.t > 90) this.v = 0; this.p = null; this.v = clamp(this.v, -700, 700); cv.classList.remove('prise'); }; cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin); this.lire();
  }
  get j() { return ((this.a + this.r0.x) % 365 + 365) % 365; }
  lire() {
    const j = Math.round(this.j) % 365, d = new Date(AN0 + j * DJ), h = heures(j), m = Math.round(h * 60), k = j === this.ete ? 1 : j === this.hiver ? -1 : 0; if (j === this.dj) return; this.dj = j; this.gros.textContent = `${d.getUTCDate() === 1 ? '1er' : d.getUTCDate()} ${MOIS[d.getUTCMonth()]}`; this.dit(`${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} de jour${k > 0 ? ', le plus long de l’année' : k < 0 ? ', le plus court de l’année' : ''}.`); if (document.activeElement !== this.rg) this.rg.value = j; this.rg.setAttribute('aria-valuetext', this.gros.textContent + ', ' + this.lu.textContent); if (k > 0) this.fete.v += 9;
  }
  pas(dt) { const n = Math.max(1, Math.round(dt / A.DT)); for (let i = 0; i < n; i++) { this.r0.go(0); this.fete.go(0); } if (!this.p && this.v) { this.a += this.v * dt; this.v *= Math.exp(-1.9 * dt); if (Math.abs(this.v) < 1.2) this.v = 0; } this.lire(); }
  fit() { const { W, H, B, ph } = this; if (ph) { const b = this.sousTexte + 24; this.R = Math.min(W * .262, (B - b - 26) / 3.44); this.x = W / 2; this.y = (b + B - 26) / 2; } else { this.R = Math.min(H * .255, W * .17); this.x = W * .69; this.y = H * .555; } }
  dessin() {
    const { c, W, H, d, x, y, R, t } = this, e = E.solstice, a = this.a + this.r0.x, h = heures(this.j), u = clamp((h - 8.2) / 8, 0, 1), f = this.fete.x; c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = e.anneau; c.fillRect(0, 0, W, H); disc(c, x, y, R * 1.72, e.champ); c.lineCap = 'round';
    for (let i = 0; i < 30; i++) { const an = -Math.PI / 2 + ((i + .5) * 365 / 30 - a) / 365 * TAU, co = Math.cos(an), si = Math.sin(an), p = Math.exp(-(1 + si) * 26), l = R * (.80 + this.L[i] / 24 * 1.10 * (1 + .10 * f * Math.sin(i * 2.4))); c.lineWidth = R * (.085 + .035 * p); c.strokeStyle = si < 0 ? e.astre : e.eau; c.beginPath(); c.moveTo(x + R * .82 * co, y + R * .82 * si); c.lineTo(x + l * co, y + l * si); c.stroke(); }
    disc(c, x, y - R * 1.72, R * .085, C.creme); const dodo = smooth((9.3 - h) / .8);
    lui(c, x, y + R * .02 - Math.abs(f) * R * .12, R * .635, { legs: false, turn: -a / 36.5, ext: dix(mix(-.06, .30, u) + .10 * f), gx: 0, gy: -.95 * (1 - dodo), mouth: mix(.82, 1.32, u), brow: [mix(-.1, 1, u), mix(-.1, 1, u)], squint: .5 * dodo, blink: dodo > .6 ? [dodo, dodo] : cligne(t, 3.7), tilt: .10 * dodo + .05 * f });
  }
}

/* ------------------------------------------------ Zodiac: the band of the twelve signs, at their real shapes; he runs under it and the sky turns */
class Bande extends Scene {
  constructor(sec) {
    super(sec); this.S = root.SIGNES; const M = MOIS, now = new Date(), md = (now.getMonth() + 1) * 100 + now.getDate(), deb = this.S.map(s => { const [j, m] = s.dates.split(' '); return (M.indexOf(m) + 1) * 100 + parseInt(j, 10); }); let k = 0, best = -1; deb.forEach((v, i) => { const q = v <= md ? v : v - 1300; if (q > best || best === -1) { best = q; k = i; } }); this.ici = k; this.u = new A.Spring(1.25, .78, k); this.but = k; this.age = new Float32Array(12); this.n = 0; this.dir = 1; this.vit = 0; this.lum = this.S.map(s => s.e.map((e, i) => [e[2], i]).sort((a, b) => a[0] - b[0]).reduce((o, [, i], r) => { o[i] = r; return o; }, []));
    const z = $('.douze', sec); this.S.forEach((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s.nom; b.onclick = () => this.va(i); z.append(b); }); this.bt = [...z.children]; this.lire(); const cv = this.cv;
    cv.addEventListener('pointerdown', e => { const [x] = this.pt(e); this.p = { x, u: this.u.x, t: performance.now(), v: 0, x0: x }; cv.setPointerCapture(e.pointerId); cv.classList.add('prise'); }); cv.addEventListener('pointermove', e => { const p = this.p; if (!p) return; const [x] = this.pt(e), n = performance.now(); p.v = mix(p.v, (x - p.x) / this.D / Math.max(.004, (n - p.t) / 1000), .4); p.x = x; p.t = n; this.but = p.u + (x - p.x0) / this.D; });
    const fin = () => { const p = this.p; if (!p) return; this.p = null; cv.classList.remove('prise'); this.but = Math.round(this.but + clamp(p.v * .22, -2, 2)); this.lire(); if (still()) { this.u.set(this.but); this.peint(); } }; cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin); cv.addEventListener('keydown', e => { const k = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (k) { e.preventDefault(); this.va(((Math.round(this.but) + k) % 12 + 12) % 12); } });
  }
  va(i) { let q = i - this.but % 12; q = ((q + 6) % 12 + 12) % 12 - 6; this.but = Math.round(this.but + q); this.lire(); if (still()) { this.u.set(this.but); this.age.fill(9); this.peint(); } }
  lire() { const i = ((Math.round(this.but) % 12) + 12) % 12, s = this.S[i]; if (this.li === i) return; this.li = i; this.gros.textContent = s.nom; this.dit('Du ' + s.dates + '.'); this.bt.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); }
  pas(dt) {
    const n = Math.max(1, Math.round(dt / A.DT)), x0 = this.u.x; for (let i = 0; i < n; i++) { if (this.p) { this.u.x += (this.but - this.u.x) * .22; this.u.v = 0; } else this.u.go(this.but); } const dx = (this.u.x - x0) * this.D; this.vit = mix(this.vit, dx / Math.max(dt, .004), .25); if (this.p) this.lire(); if (Math.abs(this.vit) > 26) { this.dir = dx > 0 ? -1 : 1; this.n += Math.abs(dx) / (S.STEP * this.k) * .8; } else this.n += (Math.round(this.n) - this.n) * Math.min(1, dt * 9);
    for (let i = 0; i < 12; i++) { const q = Math.abs(this.ecart(i)); this.age[i] = q < .42 ? this.age[i] + dt : Math.max(0, Math.min(this.age[i], 1.2) - dt * 2.4); }
  }
  get calme() { return !this.p && this.u.quiet(this.but, .002) && Math.abs(this.vit) < 3 && this.age[((Math.round(this.u.x) % 12) + 12) % 12] > 3; }
  ecart(i) { return ((i - this.u.x + 6) % 12 + 12) % 12 - 6; }
  fit() { const { W, H, B, ph } = this; this.x = ph ? W / 2 : W * .68; const b = this.sousTexte; this.T = ph ? Math.min(W * .74, (B * .92 - b - B * .13) / 1.10) : Math.min(H * .56, W * .40); this.y = ph ? b + 16 + this.T * .66 : H * .455; this.D = ph ? W * .92 : W * .50; this.sol = ph ? B * .92 : H * .885; this.k = (ph ? B * .155 : H * .215) / 1689; if (still()) this.age.fill(9); }
  dessin() {
    const { c, W, H, d, x, y, T, D, sol, k, t } = this, e = E.zodiac; c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = e.anneau; c.fillRect(0, 0, W, H); c.fillStyle = e.champ; c.beginPath(); c.ellipse(x, y + T * .03, T * .66, T * .69, 0, 0, TAU); c.fill(); const voile = this.ph ? () => 1 : px => smooth((px - W * .385) / (W * .075));
    for (let i = 0; i < 12; i++) { const X = x - this.ecart(i) * D; if (X < -T || X > W + T) continue; const s = this.S[i], g = this.age[i], ordre = this.lum[i], P = s.e.map((q, j) => [X + q[0] * T * .92, y + q[1] * T * .92, q[2], T * .021 * Math.pow(1.32, 4.6 - q[2])]), a = clamp(g * 3, 0, 1); c.lineWidth = Math.max(3, T * .011); c.lineCap = 'round'; c.strokeStyle = e.astre;
      if (g > 0) { c.globalAlpha = a; s.l.forEach(l => { for (let m = 0; m < l.length - 1; m++) { const u = smooth((g - .22 - m * .055) / .30); if (u <= 0) continue; const p = P[l[m]], q = P[l[m + 1]]; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(mix(p[0], q[0], u), mix(p[1], q[1], u)); c.stroke(); } }); c.globalAlpha = 1; }
      P.forEach((p, j) => { const f = voile(p[0]); if (f <= .01) return; c.globalAlpha = f; const z = pop(Math.max(0, g - ordre[j] * .05) * 1.5), r = p[3] * (.42 + .58 * z) * (1 + .05 * Math.sin(t * 2.2 + j * 2.1) * z); disc(c, p[0], p[1], r * 1.28, z > .02 ? (j % 2 ? e.lune : e.eau) : e.lune); disc(c, p[0], p[1], r * .86 * Math.min(1, z), j % 2 ? e.eau : e.astre); }); c.globalAlpha = 1; }
    c.fillStyle = e.bas; c.beginPath(); c.arc(x, sol + W * 1.7, W * 1.7, 0, TAU); c.fill();
    const v = clamp(Math.abs(this.vit) / 900, 0, 1), cour = Math.abs(this.vit) > 26, g = this.age[((Math.round(this.u.x) % 12) + 12) % 12]; c.save(); c.translate(x, sol + 6 * k); c.scale(this.dir * k, k); c.rotate(.20 * v); c.translate(-753, -1682); S.paint(c, { phase: this.n, turn: this.n, gx: cour ? .9 : .25, gy: cour ? -.2 : -1, mouth: 1 + .25 * smooth(g * 1.4), brow: cour ? [-.3, -.3] : [.8, .8], browTilt: .2 * v, squint: .3 * v, blink: cour ? [0, 0] : cligne(t, 3.3) }); c.restore();
  }
}

/* ------------------------------------------------ Mirage: hot air bends the light. You come closer, it is somewhere else; the fifth one is real */
const FUITES = 4;
class Chaleur extends Scene {
  constructor(sec) {
    super(sec); this.b = root.BIERES.find(b => b.id === 'mirage'); this.im = null; K.net('img/bouteille-mirage.webp').then(z => { this.im = z; if (sec.isConnected) this.peint(); }); this.n = 0; this.q = still() ? 0 : 1; this.etat = 'vient'; this.u = 0; this.px = .70; this.py = .82; this.sun = new A.Spring(1.6, .5, 0); this.or = new A.Spring(2.2, .5, 0); this.course = 0; this.dit(root.matchMedia('(hover: hover)').matches ? 'Approche-toi.' : 'Touche la bouteille.');
    this.pr = $('.prix', sec); this.ok = $('.bouton', sec); this.enc = $('.encore', sec); this.ok.onclick = () => { const p = this.b.packs[0]; root.Panier.mettre({ v: p[2], n: 'Mirage', d: '12 bouteilles', c: p[1], i: 'img/bouteille-mirage.webp' }, this.ok); }; this.enc.onclick = () => this.encore();
    const cv = this.cv; cv.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const p = this.pt(e); this.m = p; const o = this.touche(p, 1.35); if (o && this.etat === 'la' && this.n < FUITES) this.fuit(); cv.style.cursor = this.touche(p, 1) && this.etat === 'la' ? 'pointer' : 'default'; });
    cv.addEventListener('pointerdown', e => { if (e.button || this.etat !== 'la' || !this.touche(this.pt(e), e.pointerType === 'touch' ? 1.5 : 1.1)) return; this.n < FUITES && !still() ? this.fuit() : this.prend(); }); cv.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && this.etat === 'la') { e.preventDefault(); this.n < FUITES && !still() ? this.fuit() : this.prend(); } });
  }
  vu() { if (still() && this.etat === 'vient') this.etat = 'la'; }
  get hb() { return this.H * (this.ph ? .30 : .47) * mix(.72, 1.12, clamp((this.py - .70) / .20, 0, 1)); }
  touche([x, y], k) { const h = this.hb, X = this.px * this.W, Y = this.py * (this.ph ? this.B : this.H); return Math.abs(x - X) < h * .20 * k && y > Y - h * (1 + .08 * k) && y < Y + h * .10; }
  fuit() { this.etat = 'part'; this.u = 0; this.n++; this.dit(['', 'Presque.', 'Encore raté.', 'Elle était là.', 'La prochaine est la bonne.'][this.n]); }
  place() { const [a, b] = this.ph ? [.20, .80] : [.44, .90], v = this.px; for (let i = 0; i < 20; i++) { this.px = a + (b - a) * Math.random(); if (Math.abs(this.px - v) > (b - a) * .34) break; } this.py = this.n >= FUITES ? .88 : .72 + .14 * Math.random(); if (this.n >= FUITES) this.px = this.ph ? .30 : .62; }
  prend() { this.etat = 'prise'; this.u = 0; this.w = 1.5; this.th = 0; this.dit('Attrapée. Celle-ci est vraie.'); this.sec.classList.add('gagne'); this.ok.tabIndex = this.enc.tabIndex = 0; if (still()) this.peint(); }
  encore() { this.n = 0; this.etat = 'part'; this.u = 0; this.course = 0; this.sec.classList.remove('gagne'); this.ok.tabIndex = this.enc.tabIndex = -1; this.dit('Approche-toi.'); this.cv.focus({ preventScroll: true }); }
  pas(dt) {
    this.u += dt; const s = this.etat; if (s === 'part') { this.q = Math.min(1, this.u / .38); if (this.u > .62) { this.place(); this.etat = 'vient'; this.u = 0; } } else if (s === 'vient') { this.q = 1 - smooth(this.u / .75); if (this.u > .75) { this.etat = 'la'; this.q = 0; if (this.m && this.n < FUITES && this.touche(this.m, 1.2)) this.fuit(); } } else this.q = 0;
    const n = Math.max(1, Math.round(dt / A.DT)); for (let i = 0; i < n; i++) { this.xs.go(this.cotes[this.ou()]); this.sun.go(s === 'prise' ? 1 : 0); this.or.go(s === 'part' ? 1 : 0); if (this.w || this.th) { const h = A.DT, sg = this.th > 0 || (!this.th && this.w > 0) ? 1 : -1; this.w += -sg * h * 217 * Math.sin(.2726 - Math.abs(this.th)); const z = this.th + this.w * h; if (this.th && z * this.th <= 0) { this.w *= .80; this.th = 0; if (Math.abs(this.w) < .05) this.w = 0; } else this.th = z; } }
    if (s === 'prise') this.course = Math.min(1, this.course + dt / .85);
  }
  fit() { const { W, H, ph } = this; this.hz = ph ? this.B * .60 : H * .56; this.r = ph ? W * .21 : H * .235; this.cotes = ph ? [W * .22, W * .78] : [W * .525, W * .87]; if (!this.xs) this.xs = new A.Spring(.75, .74, this.cotes[1]); this.xs.set(this.cotes[this.ou()]); }
  /* he keeps the other side of the horizon, to see the bottle */
  ou() { return this.px > (this.ph ? .5 : .69) ? 0 : 1; }
  dessin() {
    const { c, W, H, d, hz, q, t, th = 0 } = this, sx = this.xs ? this.xs.x : W * .8, e = E.mirage, X = this.px * W, Y = this.py * (this.ph ? this.B : H), h = this.hb, vraie = this.n >= FUITES, air = vraie ? 0 : 1; c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = e.haut; c.fillRect(0, 0, W, H);
    // he is the sun on the horizon and follows the bottle with his eyes
    const la = this.course, p = clamp((X - sx) / (W * .4), -1, 1), y0 = hz - this.r * .20; if (la < 1) { c.save(); c.beginPath(); c.rect(0, 0, W, hz); c.clip(); lui(c, sx, y0 + this.r * 1.7 * smooth(la * 2.2), this.r, { legs: false, turn: t * .12 + (sx - this.cotes[0]) / (this.r * 1.1), gx: p, gy: .75, mouth: 1 + .28 * this.or.x, brow: [this.or.x, this.or.x], squint: .3 * Math.max(0, this.or.x), blink: cligne(t, 3.9) }); c.restore(); }
    c.fillStyle = e.anneau; c.fillRect(0, hz, W, H - hz + 1); c.fillStyle = e.champ; c.beginPath(); c.ellipse(W * (this.ph ? .5 : .67), H * 1.02, W * (this.ph ? .74 : .40), (H - hz) * .92, 0, 0, TAU); c.save(); c.clip(); c.fillRect(0, hz, W, H); c.restore();
    if (!this.im) return; const k = h / 1.0, on = air * (1 - q), flaque = () => { c.beginPath(); [[.012, .30, .030], [.060, .335, .030], [.112, .30, .026], [.158, .24, .021], [.198, .17, .016]].forEach(([y, w, z], i) => { const m = w * k * smooth(on * 1.9 - i * .16) * (1 + .04 * Math.sin(t * 1.6 + i * 1.9)); if (m < 1) return; const lx = X + k * .010 * Math.sin(t * 1.1 + i), ly = Y + y * k; c.moveTo(lx + m, ly); c.ellipse(lx, ly, m, z * k, 0, 0, TAU); }); };
    if (on > .02) { flaque(); c.fillStyle = e.eau; c.fill(); }
    if (!air) { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(60,34,0,.55)'); g.addColorStop(.6, 'rgba(60,34,0,.30)'); g.addColorStop(1, 'rgba(60,34,0,0)'); c.save(); c.globalAlpha = 1 - q; c.translate(X, Y - h * .004); c.scale(h * .20, h * .030); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); }
    const w = h * this.im.width / this.im.height, pasy = Math.max(2, h / 190), tr = (y, s) => { const f = Math.exp(-y / (h * .30)); return h * ((air * (.0035 + .011 * f) + .07 * q) * Math.sin(y * .060 / (h / 400) + s * t * 6.4) + air * .003 * Math.sin(y * .17 / (h / 400) - t * 9.1) + q * q * .16 * Math.sin(y * .33 / (h / 400) + t * 17)); };
    if (!q && !air) { const s = Math.sign(th), B = h * .110; c.save(); c.translate(X + s * B, Y); c.rotate(th); c.imageSmoothingQuality = 'high'; c.drawImage(this.im, -s * B - w / 2, -h, w, h); c.restore(); }
    else { if (on > .02) { c.save(); flaque(); c.clip(); c.globalAlpha = .62 * on; for (let y = 0; y < h * .34; y += pasy) c.drawImage(this.im, 0, (1 - (y + pasy) / h) * this.im.height, this.im.width, pasy / h * this.im.height, X - w / 2 + 2.4 * tr(y, -1), Y + y * .62, w, pasy * .62 + .6); c.restore(); }
      c.globalAlpha = Math.pow(1 - q, 1.4); const lar = w * (1 + .9 * q * q); for (let y = 0; y < h; y += pasy) { const z = Math.min(pasy, h - y); c.drawImage(this.im, 0, (1 - (y + z) / h) * this.im.height, this.im.width, z / h * this.im.height, X - lar / 2 + tr(y, 1), Y - y - z, lar, z + .5); } c.globalAlpha = 1; }
    // caught: he runs to the bottle and stands beside it
    if (la > 0) { const u = smooth(la), kk = h * .80 / 1689, x1 = X + h * .53, x0 = W + h * .5, x = mix(x0, x1, u), n = (x0 - x) / (S.STEP * kk), fini = la >= 1, z = this.sun.x; c.save(); c.translate(x, Y + h * .02); c.scale(-kk, kk); c.translate(-753, -1682); S.paint(c, { phase: fini ? Math.round(n) : n, turn: n, tilt: fini ? .02 * Math.sin(t * 2) : .14, gx: fini ? .9 : 1, gy: fini ? -.1 : 0, mouth: 1.1 + .22 * z, brow: fini ? [1, 1] : [-.2, -.2], blink: fini ? cligne(t, 2.9) : [0, 0] }); c.restore(); }
  }
}
const Q = { greenray: Rayon, solstice: Annee, zodiac: Bande, mirage: Chaleur }; root.Page.sur('.pheno', s => { s.scene = new Q[s.dataset.jeu](s); }); root.Pheno = { heures };
})(window);
