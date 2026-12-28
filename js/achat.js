/* L'achat : caps that look at you, a price that is knocked over, a shower of caps into the basket. */
(function (root) {
'use strict';
const S = root.Soleil, A = root.Anime, K = root.Ciel, { clamp, mix } = S, TAU = Math.PI * 2, ph = () => root.Anime.petit(), eur = c => (c / 100).toFixed(2).replace('.', ',') + ' €', al = (a, b) => a + Math.random() * (b - a);
/* one cap, drawn once for each direction of the eyes: 0 = the look of the logo, 1 = straight ahead, then eight directions */
const DIR = [[.52, -.46], [0, .02]]; for (let i = 0; i < 8; i++) DIR.push([Math.cos(i * TAU / 8), .9 * Math.sin(i * TAU / 8)]); const cache = {};
function capsule(px, i = 0) {
  const id = px + ':' + i; if (cache[id]) return cache[id]; const v = document.createElement('canvas'); v.width = v.height = px; const c = v.getContext('2d'), r = px / 2; c.translate(r, r);
  const bord = (R, col) => { c.beginPath(); for (let a = 0; a <= 252; a++) { const t = a / 252 * TAU, q = R * (.952 + .048 * Math.cos(21 * t)); c.lineTo(q * Math.sin(t), -q * Math.cos(t)); } c.closePath(); c.fillStyle = col; c.fill(); }; bord(r * .99, S.INK.ink); bord(r * .99 - Math.max(1.1, px * .036), S.INK.skin); c.beginPath(); c.arc(0, 0, r * .79, 0, TAU); c.lineWidth = Math.max(.6, px * .013); c.strokeStyle = 'rgba(43,43,42,.30)'; c.stroke();
  const k = px * .66 / 612; c.scale(k, k); c.translate(-753, -722); for (const l of S.shape({ legs: false, gx: DIR[i][0], gy: DIR[i][1] }).slice(2)) { if (l.clip) { c.save(); c.beginPath(); S.trace(c, l.clip); c.clip(); } c.fillStyle = S.INK[l.c]; c.beginPath(); for (const p of l.p) S.trace(c, p); c.fill(); if (l.clip) c.restore(); } return cache[id] = v;
}
class Achat {
  constructor(sec, b, mettre) {
    this.sec = sec; this.b = b; this.f = sec.querySelector('form'); this.box = this.f.querySelector('.rangs'); this.cv = document.createElement('canvas'); this.cv.className = 'caps'; this.cv.setAttribute('aria-hidden', 'true'); this.box.append(this.cv); this.c = this.cv.getContext('2d'); this.cel = []; this.vol = []; this.n = 0; this.col = getComputedStyle(sec).color; this.R = [...this.f.querySelectorAll('.rang')];
    this.px = this.f.querySelector('.chiffres'); this.dit = this.f.querySelector('.prix .cache'); this.l1 = this.f.querySelector('.l1'); this.l2 = this.f.querySelector('.l2'); this.ch = []; this.tomb = []; this.un = b.packs[0][1] / b.packs[0][0]; this.fit(); this.loop = dt => this.pas(dt);
    new ResizeObserver(e => { const r = e[e.length - 1].contentRect; if (!sec.isConnected || this.dodo || Math.abs(r.width - this.bw) < .6 && Math.abs(r.height - this.bh) < .6) return; this.fit(); }).observe(this.box); sec.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; this.oeil = [e.clientX, e.clientY]; this.top = performance.now(); K.vis(this.loop); });
    this.f.addEventListener('change', () => this.montrer(+this.f.elements[b.id].value)); this.f.addEventListener('submit', e => { e.preventDefault(); this.prendre(mettre); }); const bt = this.f.querySelector('.bouton'); bt.addEventListener('pointerenter', e => { const a = root.acteur; if (e.pointerType !== 'touch' && a && a.ou === sec && !a.act) a.jouer('oui'); }); this.montrer(0, true);
  }
  fit() { const z = K.toile(this.cv), o = this.cv.getBoundingClientRect(), old = this.cel; this.z = z; this.bw = this.box.clientWidth; this.bh = this.box.clientHeight; this.cel = []; this.R.forEach((e, row) => { const q = e.querySelector('i').getBoundingClientRect(), p = ph(), nb = p ? row + 1 : 12, s = p ? 19 : q.width / 12; for (let k = 0; k < nb; k++) this.cel.push(Object.assign(old.find(c => c.row === row && c.col === k) || { on: false, la: false, k: 0, vk: 0, y: 0, vy: 0, r: 0, vr: 0, w: 0 }, { row, col: k, X: q.left - o.left + s * (k + .5), Y: q.top - o.top + q.height / 2, s: Math.min(s, 36) })); }); this.cel.forEach(c => { const on = this.vise(c); if (on !== c.on) { c.on = c.la = on; c.k = on ? 1 : 0; } }); this.peindre(); }
  dormir(o) { if (o === !!this.dodo) return; this.dodo = o; if (o) this.cv.width = this.cv.height = 0; else this.fit(); }
  vise(c) { return ph() ? c.row === this.n : c.row <= this.n; }
  /* another number of bottles */
  montrer(n, sec) {
    const p = this.b.packs[n], up = n > this.n, dir = n === this.n ? 0 : up ? 1 : -1; this.n = n; this.R.forEach((e, i) => e.classList.toggle('pris', i === n)); const eco = Math.round(this.un * p[0] - p[1]), un = p[1] / p[0]; this.dit.textContent = `${eur(p[1])}, soit ${eur(un)} la bouteille`; this.l2.textContent = eco > 0 ? `${eur(eco)} de moins, livraison offerte` : 'Livraison offerte dès 70\u00a0€';
    if (sec || A.still()) { this.px.textContent = ''; this.poser(eur(p[1])); this.l1.textContent = eur(un) + ' la bouteille'; this.vu = un; this.fit(); return; }
    this.cel.forEach(c => { const on = this.vise(c); if (on === c.on) return; c.on = on; c.w = on ? .02 + Math.max(0, c.row - (this.avant || 0) - 1) * .09 + c.col * .017 : .01 + (3 - c.row) * .03 + (11 - c.col) * .011; }); this.avant = n; this.frapper(eur(p[1]), dir); const d0 = this.vu, t0 = performance.now(); this.vu = un; clearInterval(this.tic); this.tic = setInterval(() => { const u = clamp((performance.now() - t0) / 420, 0, 1); this.l1.textContent = eur(mix(d0, un, 1 - (1 - u) ** 3)) + ' la bouteille'; if (u >= 1) clearInterval(this.tic); }, 34);
    const a = root.acteur; if (a && a.ou === this.sec) a.jouer(dir > 0 ? 'oh' : 'gare', { n }); K.vis(this.loop);
  }
  poser(t) { this.ch = [...t].map(c => { const e = document.createElement('span'); e.textContent = c === ' ' || c === '\u00a0' ? '\u00a0' : c; this.px.append(e); return { e, x: 0, v: 0, w: 0 }; }); this.px.txt = t; }
  /* the new price comes in from the side and knocks the old one over, number by number */
  frapper(t, dir) {
    if (t === this.px.txt) return; const o = this.px.getBoundingClientRect(), L = Math.max(120, o.width), wait = x => .05 + (dir > 0 ? x : L - x) / 1150; this.ch.forEach(({ e }) => { const q = e.getBoundingClientRect(), f = document.createElement('b'); f.textContent = e.textContent; f.className = 'tombe'; const x = e.offsetLeft, y = e.offsetTop; f.style.left = x + 'px'; f.style.top = y + 'px'; this.px.parentNode.append(f); this.tomb.push({ e: f, x: 0, y: 0, r: 0, vx: dir * al(240, 620), vy: -al(430, 720), vr: dir * al(3, 10), w: wait(x), t: 0 }); }); this.px.textContent = ''; this.poser(t); const em = parseFloat(getComputedStyle(this.px).fontSize); this.ch.forEach(c => { c.w = wait(c.e.offsetLeft); c.x = -dir * em * .9; c.v = dir * 520; c.e.style.visibility = 'hidden'; }); this.em = em;
  }
  onde(f) { this.cel.forEach(c => { if (c.la) c.vy -= f * al(.35, 1) * (1 - c.col / 16) * (.45 + c.row * .18); }); if (this.ch.length) this.ch.forEach((c, i) => { c.v += f * .55 * (1 - i / this.ch.length); }); K.vis(this.loop); }
  pas(dt) {
    const n = Math.max(1, Math.round(dt * 120)), h = 1 / 120; let vif = false; const res = (o, a, b, but, w, z) => { o[b] += (w * w * (but - o[a]) - 2 * z * w * o[b]) * h; o[a] += o[b] * h; };
    this.cel.forEach(c => { if (c.w > 0) { vif = true; c.w -= dt; if (c.w <= 0) { if (c.on) { c.la = true; c.k = .25; c.vk = 0; c.y = -c.s * 1.25; c.vy = 260; c.r = al(-2.4, 2.4); c.vr = 0; } else if (c.la) { c.la = false; c.k = 0; this.vol.push({ x: c.X, y: c.Y, s: c.s, r: c.r, vx: al(-150, 210), vy: -al(150, 430), vr: al(-11, 11) }); } } } if (!c.la) return; for (let i = 0; i < n; i++) { res(c, 'k', 'vk', 1, 30, .42); res(c, 'y', 'vy', 0, 24, .30); res(c, 'r', 'vr', 0, 21, .30); } if (Math.abs(c.k - 1) + Math.abs(c.r) + Math.abs(c.y) * .1 + Math.abs(c.vy) * .01 + Math.abs(c.vk) * .05 > .02) vif = true; });
    this.vol = this.vol.filter(o => { vif = true; o.vy += 1700 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vr * dt; return o.y < this.z.H + 40; });
    this.ch.forEach(c => { if (c.w > 0) { vif = true; c.w -= dt; if (c.w > 0) return; c.e.style.visibility = ''; } for (let i = 0; i < n; i++) res(c, 'x', 'v', 0, 29, .36); if (Math.abs(c.x) + Math.abs(c.v) * .02 > .06) vif = true; else { c.x = c.v = 0; } const q = clamp(Math.abs(c.v) / 2600, 0, .28); c.e.style.transform = c.x || q ? `translate3d(${c.x.toFixed(2)}px,0,0) skewX(${clamp(-c.v * .012, -16, 16).toFixed(2)}deg) scale(${(1 + q).toFixed(3)},${(1 - q * .6).toFixed(3)})` : ''; });
    this.tomb = this.tomb.filter(o => { vif = true; if (o.w > 0) { o.w -= dt; return true; } o.t += dt; o.vy += 2700 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vr * dt; o.e.style.transform = `translate3d(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px,0) rotate(${o.r.toFixed(3)}rad)`; if (o.t < 1.1) return true; o.e.remove(); return false; });
    this.peindre(); return vif || performance.now() - (this.top || -9e9) < 1700;
  }
  peindre() {
    if (this.dodo) return;
    const { W, H, d } = this.z, c = this.c, now = performance.now(), v = this.oeil && now - this.top < 1600 && this.oeil, o = v ? this.cv.getBoundingClientRect() : null; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); c.strokeStyle = this.col; c.globalAlpha = .5; c.lineWidth = 1.3; c.beginPath(); this.cel.forEach(q => { if (q.la && q.k > .9) return; const r = q.s * .43; c.moveTo(q.X + r, q.Y); c.arc(q.X, q.Y, r, 0, TAU); }); c.stroke(); c.globalAlpha = 1;
    const un = (x, y, s, r, k) => { let i = 0; if (o) { const a = v[0] - o.left - x, b = v[1] - o.top - y; i = a * a + b * b < 190 ? 1 : 2 + (Math.round(Math.atan2(b, a) / TAU * 8) + 8) % 8; } const m = capsule(Math.round(s * d), i), z = s * k; c.save(); c.translate(x, y); if (r) c.rotate(r); c.drawImage(m, -z / 2, -z / 2, z, z); c.restore(); }; this.cel.forEach(q => { if (q.la) un(q.X, q.Y + q.y, q.s, q.r, q.k); }); this.vol.forEach(q => un(q.x, q.y, q.s, q.r, 1));
  }
  /* into the basket: these very caps leave their places */
  prendre(mettre) {
    const p = this.b.packs[this.n], bt = this.f.querySelector('.bouton'), o = this.cv.getBoundingClientRect(), L = this.cel.filter(c => c.la).map(c => ({ x: o.left + c.X, y: o.top + c.Y, s: c.s, r: c.r })); mettre({ v: p[2], n: this.b.nom, d: p[0] + ' bouteilles', c: p[1], i: `img/bouteille-${this.b.id}.webp` }, bt, ph() ? L.flatMap(q => Array.from({ length: 6 }, () => ({ x: q.x + al(-9, 9), y: q.y + al(-9, 9), s: 26, r: al(-2, 2) }))) : L);
    if (A.still()) return; this.sec.scene.fete(); if (root.acteur && root.acteur.ou === this.sec) root.acteur.jouer('joie'); this.cel.forEach(c => { if (c.on) { c.la = false; c.k = 0; c.w = .75 + c.row * .05 + c.col * .02; } }); K.vis(this.loop);
  }
}
/* caps fly from where they are to the basket */
function pluie(L, but, arrive) {
  const cv = document.createElement('canvas'); cv.className = 'pluie'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv); const z = K.toile(cv, 2), c = cv.getContext('2d'), n = L.length, V = L.map((o, i) => Object.assign({ t: -i * Math.min(.018, .5 / n), D: al(.62, .82), a: al(-90, 40), b: al(60, 190), v: al(-9, 9) }, o)); let k = 0;
  K.vis(Object.assign(dt => { const B = but.getBoundingClientRect(), bx = B.left + B.width / 2, by = B.top + B.height / 2; c.setTransform(z.d, 0, 0, z.d, 0, 0); c.clearRect(0, 0, z.W, z.H); let reste = false; V.forEach(o => { if (o.fin) return; reste = true; o.t += dt; const u = Math.max(0, o.t / o.D); if (u >= 1) { o.fin = true; arrive(++k, n); return; } const q = u * u * (.55 + .45 * u), w = 1 - q, mx = o.x + o.a, my = Math.min(o.y, by) - o.b * .3 + (o.y - by) * .25, x = w * w * o.x + 2 * w * q * mx + q * q * bx, y = w * w * o.y + 2 * w * q * my + q * q * by - Math.sin(Math.PI * Math.min(1, u * 2.2)) * 26 * (u < .46 ? 1 : 0), s = o.s * (1 + .5 * Math.sin(Math.PI * u)) * (1 - .35 * u); c.save(); c.translate(x, y); c.rotate(o.r + o.v * u); c.drawImage(capsule(Math.round(o.s * 1.5 * z.d), 0), -s / 2, -s / 2, s, s); c.restore(); }); if (!reste) { cv.remove(); return false; } }, { libre: true }));
}
root.Achat = Achat; root.Achat.pluie = pluie; root.Achat.capsule = capsule; root.Achat.eur = eur;
})(window);
