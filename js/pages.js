/* reading pages: he waits on the page that does not exist */
Page.sur('.perdu', cv => { const l = Panier.poser(cv, { size: r => r.height * .96, x: .5, y: .44, mod: (p, l) => { const t = l.age || 0; if (!l.tg) { p.gx = Math.sin(t * .9) * .95; p.gy = .1; } p.tilt = .03 * Math.sin(t * .9); const u = (t % 4) / .17; p.blink = u < 1 ? [Math.sin(Math.PI * u), Math.sin(Math.PI * u)] : [0, 0]; return p; } }); Panier.vivre(l); });

/* the range on its counter */
/* a beer that has no picture in a hand: the bottle itself, on its counter */
Page.sur('.photos[data-biere]', h => { const id = h.dataset.biere, bar = new Comptoir(h, id, { suivante: d => bar.servir(id, -d, null, true) }), s = h.closest('section'); bar.cv.setAttribute('aria-label', h.dataset.dit); Panier.loin(h, o => bar.dormir(o)); s.dataset.ciel = '#f6f4f2'; s.addEventListener('ecran', () => setTimeout(() => bar.tac(1.05), 230)); });
Page.sur('.rayon', r => {
  const L = [...r.querySelectorAll('.etal')], egal = () => { for (const q of ['a b', 'a span']) { const M = L.map(e => e.querySelector(q)); M.forEach(e => { e.style.minHeight = ''; }); const h = Math.max(...M.map(e => e.offsetHeight)); M.forEach(e => { e.style.minHeight = h + 'px'; }); } }; Page.lettres(egal); addEventListener('resize', () => { if (r.isConnected) egal(); });
  const rang = new Rang(r, L.map(e => e.dataset.biere), L); Panier.loin(r, o => rang.dormir(o)); r.closest('.gamme').addEventListener('ecran', () => setTimeout(() => L.forEach((e, i) => setTimeout(() => rang.touche(i, i % 2 ? -1 : 1), 70 * i)), 230));
  // each one can be bought where it stands: twelve bottles
  L.forEach((e, i) => { const b = BIERES.find(b => b.id === e.dataset.biere), p = b.packs[0], bt = e.querySelector('.mettre'), plus = bt.querySelector('i'); bt.onclick = () => { rang.touche(i, i % 2 ? -1 : 1); if (!Anime.still()) plus.animate([{ transform: 'scale(.8)' }, { transform: 'scale(1.12) rotate(90deg)', offset: .5 }, { transform: 'rotate(90deg)' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.25,1)' }); Panier.mettre({ v: p[2], n: b.nom, d: p[0] + ' bouteilles', c: p[1], i: `img/bouteille-${b.id}.webp` }, bt); }; });
});

/* on a phone the title is as wide as its screen, and the words of a story as large as theirs: they fill it, whatever its size */
Page.sur('.recit', s => {
  const L = [...s.querySelectorAll('.deux:not(.ville)')], h = s.matches('.dedans, .seul') ? null : s.querySelector('.un h1, .un h2'); if (!L.length && !h) return; let cle = '';
  const fit = () => {
    const H = DEFILE.clientHeight, libre = ECRAN.libre, k = DEFILE.clientWidth + 'x' + H + 'x' + libre; if (k === cle) return; cle = k; const p = Anime.petit(), c = Anime.couche(); if (!p) { L.forEach(d => d.style.removeProperty('--tx')); if (h) h.style.removeProperty('--ti'); return; }
    // the title: the fewest lines that still leave it large, and as wide as the screen
    if (c) { if (h) h.style.removeProperty('--ti'); } else if (h) { const W = h.offsetWidth, max = Math.min(W * .118, libre * .066), lignes = t => { h.style.setProperty('--ti', t + 'px'); return h.scrollWidth > W + 1 ? 99 : Math.round(h.offsetHeight / (t * .98)); }; let t = 0; for (let n = 1; n < 6 && t < W * .094; n++) { let a = 12, b = max; if (lignes(b) <= n) a = b; else for (let i = 0; i < 8; i++) { const m = (a + b) / 2; lignes(m) <= n ? a = m : b = m; } t = a; } h.style.setProperty('--ti', (t * .995).toFixed(2) + 'px'); }
    L.forEach(d => { let a = 11, b = c ? Math.max(20, Math.min(libre * .05, innerWidth * .034)) : d.querySelector('dl') ? Math.max(23, libre * .031) : Math.max(34, libre * .046); for (let i = 0; i < 8; i++) { const m = (a + b) / 2; d.style.setProperty('--tx', m.toFixed(2) + 'px'); d.style.minHeight = '0'; d.style.alignSelf = 'start'; const h = d.offsetHeight; d.style.minHeight = d.style.alignSelf = ''; h <= H ? a = m : b = m; } d.style.setProperty('--tx', (Math.floor(a * 4) / 4) + 'px'); });
    if (s.closest('.defile')) Defile.mesurer();
  };
  Page.lettres(fit); addEventListener('resize', () => { if (s.isConnected) fit(); });
});
