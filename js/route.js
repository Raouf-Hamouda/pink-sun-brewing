/* The way to the free delivery: he walks to the parcel, one step = one place of the crown, and jumps on it.
   x = how far he is, 0 to 1 (.88 = he touches the parcel); but = where he is going */
(function (root) {
'use strict';
const S = root.Soleil, A = root.Anime, K = root.Ciel;
root.Route = class {
  constructor(cv, e = 1) { this.cv = cv; this.e = e; this.x = 0; this.but = 0; }
  /* what the basket is worth, in cents; offerte = the delivery is free for another reason (24 bottles and more) */
  vise(tot, offerte) { return offerte || tot >= 7000 ? 1 : Math.min(.94, tot / 7000); }
  avance(dt) { const d = this.but - this.x; this.x += d * Math.min(1, dt * 3.4); if (Math.abs(d) < .001) this.x = this.but; return this.x !== this.but; }
  dessiner() {
    const r = this, e = r.e, z = K.toile(r.cv, 3), c = r.cv.getContext('2d'), h = 58, k = h / 1689, y = z.H / e - 24, a = 18, b = z.W / e - 18, L = 46, B = 34, px = b - L, m = h * .40, u = Math.max(0, Math.min(1, (r.x - .88) / .12)), q = Math.min(1, r.x / .88), x0 = a + m, x1 = px - m + 3, x = u ? x1 + (px + L / 2 - x1) * u : x0 + (x1 - x0) * q, saut = 4 * u * (1 - u) * 30, fini = r.x >= .999, bout = fini ? b : u ? x1 + (b - x1) * u : r.x < .004 ? a : x;
    c.setTransform(z.d * e, 0, 0, z.d * e, 0, 0); c.clearRect(0, 0, z.W, z.H); c.lineCap = 'round'; c.lineJoin = 'round'; const trait = (x2, col) => { c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(a, y); c.lineTo(x2, y); c.stroke(); };
    trait(b, '#E3D6DF'); if (bout > a) trait(bout, u > .5 ? '#249255' : '#F981CB'); c.lineWidth = 2; for (let i = 1; i < 7; i++) { const t = a + (b - a) * i / 7; c.strokeStyle = t <= bout ? (u > .5 ? '#249255' : '#F981CB') : '#CDBFC9'; c.beginPath(); c.moveTo(t, y + 7); c.lineTo(t, y + 12); c.stroke(); }
    c.fillStyle = '#2B2B2A'; c.font = "600 13px 'Texte', sans-serif"; c.textBaseline = 'alphabetic'; c.textAlign = 'right'; c.fillText('70 €', b, y + 20);
    const o = 1 - u, yb = y - 3.5, tas = u > .9 ? Math.sin((r.x - .988) / .012 * Math.PI) * 2.2 : 0, H = B - Math.max(0, tas); c.lineWidth = 2; c.strokeStyle = '#2B2B2A'; c.fillStyle = '#FCC0E5';
    const rabat = s => { const v = s < 0 ? px : px + L, w = L / 2; c.beginPath(); c.moveTo(v, yb - H); c.lineTo(v - s * w * (1 - o) + s * 13 * o, yb - H - 11 * o); c.lineTo(v - s * w * (1 - o) + s * 13 * o - s * 5 * o, yb - H - 11 * o - 3 * o); c.lineTo(v - s * 5 * o, yb - H); c.closePath(); c.fill(); c.stroke(); }; if (o > .03) { rabat(-1); rabat(1); }
    c.fillStyle = '#F981CB'; c.beginPath(); c.roundRect(px, yb - H, L, H, 2); c.fill(); c.stroke(); const w = L - 10, kk = w / 4472; c.save(); c.translate(px + 5, yb - 5 - 1689 * kk); c.scale(kk, kk); A.drawLogo(c, null, { letters: '#2B2B2A', brewing: false }); c.restore(); if (o < .97) { c.lineWidth = 2; c.beginPath(); c.moveTo(px + L / 2, yb - H); c.lineTo(px + L / 2, yb - H + 8); c.stroke(); }
    const pas = S.STEP * k, t = (x - x0) / pas, sol = y - 2.5 - u * (H + 2) - saut, p = u ? { phase: 8, turn: u * 10, lift: 0, gx: fini ? .52 : .9, gy: fini ? -.46 : .3, mouth: 1 + .3 * u, brow: [u, u] } : { phase: 8 + t, turn: t, gx: r.x === r.but ? .52 : .95, gy: r.x === r.but ? -.46 : 0 };
    c.save(); c.translate(x - 753 * k, sol - 1682 * k); c.scale(k, k); S.paint(c, p); c.restore();
  }
};
})(window);
