/* reading pages: he waits on the page that does not exist */
Page.sur('.perdu', cv => { const l = Panier.poser(cv, { size: r => r.height * .96, x: .5, y: .44, mod: (p, l) => { const t = l.age || 0; if (!l.tg) { p.gx = Math.sin(t * .9) * .95; p.gy = .1; } p.tilt = .03 * Math.sin(t * .9); const u = (t % 4) / .17; p.blink = u < 1 ? [Math.sin(Math.PI * u), Math.sin(Math.PI * u)] : [0, 0]; return p; } }); Panier.vivre(l); });

/* the range on its counter */
Page.sur('.rayon', r => { const L = [...r.querySelectorAll('a')]; new Rang(r, L.map(a => a.dataset.biere), L); });

/* on a phone the title is as wide as its screen, and the words of a story as large as theirs: they fill it, whatever its size */
Page.sur('.recit', s => {
  const L = [...s.querySelectorAll('.deux:not(.ville)')], h = s.matches('.dedans, .seul') ? null : s.querySelector('.un h1, .un h2'); if (!L.length && !h) return; let cle = '';
  const fit = () => {
    const H = DEFILE.clientHeight, k = DEFILE.clientWidth + 'x' + H; if (k === cle) return; cle = k; const p = Anime.petit() && !Anime.couche(); if (!p) { L.forEach(d => d.style.removeProperty('--tx')); if (h) h.style.removeProperty('--ti'); return; }
    // the title: the fewest lines that still leave it large, and as wide as the screen
    if (h) { const W = h.offsetWidth, max = Math.min(W * .118, H * .066), lignes = t => { h.style.setProperty('--ti', t + 'px'); return h.scrollWidth > W + 1 ? 99 : Math.round(h.offsetHeight / (t * .98)); }; let t = 0; for (let n = 1; n < 6 && t < W * .094; n++) { let a = 12, b = max; if (lignes(b) <= n) a = b; else for (let i = 0; i < 8; i++) { const m = (a + b) / 2; lignes(m) <= n ? a = m : b = m; } t = a; } h.style.setProperty('--ti', (t * .995).toFixed(2) + 'px'); }
    L.forEach(d => { let a = 12, b = d.querySelector('dl') ? 23 : 34; for (let i = 0; i < 8; i++) { const m = (a + b) / 2; d.style.setProperty('--tx', m.toFixed(2) + 'px'); d.style.minHeight = '0'; d.style.alignSelf = 'start'; const h = d.offsetHeight; d.style.minHeight = d.style.alignSelf = ''; h <= H ? a = m : b = m; } d.style.setProperty('--tx', (Math.floor(a * 4) / 4) + 'px'); });
  };
  Page.lettres(fit); addEventListener('resize', () => { if (s.isConnected) fit(); });
});
