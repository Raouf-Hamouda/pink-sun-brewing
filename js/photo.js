/* Where a photo goes. Their pictures were framed for a page. On a phone the product itself, measured on each photo, is fitted into what is free between the header and
   the words: nothing ever stands on it. The plain wall around it, continued in outils/photos.py, fills the screen up to its edges. On a computer a photo covers its place. */
(function (root) {
'use strict';
const A = root.Anime, D = root.DEFILE, { clamp } = root.Soleil, T = [0, .30, 0, 0], M = [.16, .24, 0, 0], MUR = '#2f94aa';
/* the product (left, top, right, bottom: shares of the photo), height / width of the photo, what was added left, above, right, below (shares of its width), the colour at the top */
const dos = [[.170, .1386, .798, .8295], 1.0891, T, MUR], P = {
  'tee-violet': dos, 'tee-jaune': dos, 'tee-orange': dos, 'tee-vert': dos, 'tee-devant': [[.198, .1545, .8144, .7977], 1.0891, T, MUR], 'sober-dos': [[.173, .1386, .7995, .8295], 1.0891, T, '#367e88'], 'sober-devant': [[.198, .1523, .812, .7955], 1.0891, T, '#2f7a85'],
  'main-mirage': [[.35, .1551, .60, .8708], 1.2454, M, '#daeff9'], 'main-solstice': [[.33, .1452, .58, .8201], 1.4997, [.30, .24, 0, 0], '#c5ecfc'], 'main-greenray': [[.33, .1563, .58, .8544], 1.1563, M, '#d7f0fb'], 'carton-large': [[.1955, .2112, .76, .9158], 1.5, [.34, .24, .34, 0], '#c2dbe8'] };
Object.entries({ greenray: '#569e5b', solstice: '#aa62be', jaune: '#068cb7', mirage: '#078cb6', orange: '#bf5f31', verte: '#569e5a', violette: '#aa63be' }).forEach(([n, c]) => { P['affiche-' + n] = [[.248, .219, .84, .971], .75, [0, .10, 0, .34], c]; });
/* a phone gets the picture at its own size, a fine screen the large one; all come straight from the originals */
const fin = matchMedia('(min-aspect-ratio: 4/3) and (min-width: 1100px) and (-webkit-min-device-pixel-ratio: 1.5)'), petite = () => innerWidth * Math.min(3, root.devicePixelRatio || 1) <= 1000;
const source = n => P[n] && A.petit() ? `img/${petite() ? 'p' : 't'}/${n}.webp` : fin.matches && /^(tee|sober|affiche|main-greenray)/.test(n) ? `img/g/${n}.webp` : `img/boutique/${n}.webp`;
/* the photo itself inside its place (x, y, w, h), and the box of the file with its longer wall (bx, by, bw, bh) */
function rect(n, hote) {
  const W = hote.clientWidth, H = hote.clientHeight, q = P[n]; if (!q || !A.petit()) { const r = q ? q[1] : 1, w = Math.max(W, H / r), oy = /^main/.test(n) ? .62 : .5; return { x: (W - w) / 2, y: (H - r * w) * oy, w, h: r * w, bx: 0, by: 0, bw: W, bh: H }; }
  const [[a, b, c, d], r, [g, h, e, s]] = q, haut = root.ECRAN.haut, F = H - haut, m = Math.max(8, F * .036), w = Math.max(Math.min((F - 2 * m) / ((d - b) * r), W * .94 / (c - a)), W / (1 + g + e), H / (r + h + s));
  const x = clamp(W / 2 - (a + c) / 2 * w, W - (1 + e) * w, g * w), y = clamp(haut + (F - (b + d) * r * w) / 2, H - (r + s) * w, h * w); return { x, y, w, h: r * w, bx: x - g * w, by: y - h * w, bw: (1 + g + e) * w, bh: (r + h + s) * w };
}
function poser(i, hote) { const n = i.dataset.produit, L = i.style; if (!P[n] || !A.petit()) { ['left', 'top', 'right', 'bottom', 'width', 'height', 'maxWidth'].forEach(k => { L[k] = ''; }); return; } const q = rect(n, hote); if (q.w) Object.assign(L, { left: q.bx + 'px', top: q.by + 'px', right: 'auto', bottom: 'auto', width: q.bw + 'px', height: q.bh + 'px', maxWidth: 'none' }); }
root.Photo = { source, rect, poser, haut: n => P[n] ? P[n][3] : '',
  /* it keeps its product in the free part, whatever happens to the window */
  tenir(hote) { const f = () => { if (hote.isConnected) hote.querySelectorAll('img[data-produit]').forEach(i => poser(i, hote)); }; f(); new ResizeObserver(f).observe(hote); } };
root.PHOTO = source;
root.Page.sur('.recit > .photos', h => { if (h.querySelector('img[data-produit]')) root.Photo.tenir(h); });
})(window);
