/* Posters and shirts on the home page. On a computer: four walls, one colour each. On a phone: one poster that fills the screen; choose a size and it shrinks
   until it is the print of the real shirt. Every choice stays in sight: nothing comes or goes under the finger. */
(function (root) {
'use strict';
const S = root.Soleil, A = root.Anime, Page = root.Page, { mettre, loin } = root.Panier, { clamp, mix, ease } = S, still = A.still, eur = root.Achat.eur, T = ['XS', 'S', 'M', 'L', 'XL'], AFF = 1399, TEE = 2299;
/* colour of the wall, colour of the screen on a phone (small words must stay readable on it), what is written on it, their numbers, photo, how far the print of that photo is to the right */
const M = [['Orange', '#FD6A03', '#FD6A03', 'encre', 52870070567239, 52869514461511, 'tee-orange', -.0014], ['Jaune', '#FFB017', '#FFB017', 'encre', 52870070534471, 52869514953031, 'tee-jaune', .004], ['Vert', '#249255', '#0B7D40', 'creme', 52870070501703, 52869514789191, 'tee-vert', 0], ['Violet', '#7B54C6', '#7B54C6', 'creme', 52870070468935, 52869514625351, 'tee-violet', 0]].map(([nom, mur, c, sur, a, t, ph, dx]) => ({ nom, mur, c, sur, a, t, ph, dx }));
const BB = S.brewing.reduce((m, p) => { for (let i = 0; i < p.length; i += 2) { m[0] = Math.min(m[0], p[i]); m[1] = Math.max(m[1], p[i]); m[2] = Math.min(m[2], p[i + 1]); m[3] = Math.max(m[3], p[i + 1]); } return m; }, [1e9, -1e9, 1e9, -1e9]);
/* the letters of the poster, without him between the two words: k = one unit, xr = where they end on the right, y = the line they stand on, yb and kb = the small line under them */
function lettres(c, d, k, xr, y, yb, kb) {
  c.setTransform(k * d, 0, 0, k * d, (xr - 3622 * k) * d, (y - 1531 * k) * d); c.fillStyle = '#FEF2FA'; for (const g of ['P', 'I', 'N', 'K']) S.glyph(c, S.letters[g], 0, 0, 1, 1, 0, 0, 0); for (const g of ['S', 'U', 'N2']) S.glyph(c, S.letters[g], -850, 0, 1, 1, 0, 0, 0);
  c.setTransform(kb * d, 0, 0, kb * d, (xr - BB[1] * kb) * d, (yb - BB[2] * kb) * d); S.glyph(c, S.brewing, 0, 0, 1, 1, 0, 0, 0);
}
/* the printed poster laid flat measures 707 x 1000: every place comes from it */
const pose = (x, y, H) => { const W = H * .707; return { x: x + W / 2, k: H * .668 / 1689, y: y + H * .690, kl: W * .939 / 3622, xr: x + W * .9695, yl: y + H * .957, yb: y + H * .968, kb: W * .369 / (BB[1] - BB[0]) }; };
const placer = (l, d, g) => { l.k = g.k * d; l.o.pad = [g.x / g.k - 2352, g.y / g.k - 1689, 0, 0]; };
const article = (m, i) => i ? { v: m.t + 32768 * (i - 1), n: 'T-shirt', d: `Mascotte ${m.nom.toLowerCase()}, ${T[i - 1]}`, c: TEE, m: m.mur } : { v: m.a, n: 'Affiche', d: `Mascotte ${m.nom.toLowerCase()}, A3`, c: AFF, m: m.mur };

/* ---------------------------------------------------------------- a computer: four walls */
function murs(hote) {
  M.forEach(m => {
    const e = document.createElement('article'); e.className = 'mur'; e.style.setProperty('--m', m.mur); e.innerHTML = `<canvas role="img" aria-label="Affiche mascotte, fond ${m.nom.toLowerCase()}"></canvas><div class="achat"><button class="rangee" data-i="0"><b>Affiche A3</b><span>${eur(AFF)}</span></button><div class="rangee deux" role="group" aria-label="T-shirt ${m.nom.toLowerCase()}, choisir la taille"><p><b>T-shirt</b><span>${eur(TEE)}</span></p><div class="tailles">${T.map((t, i) => `<button data-i="${i + 1}" aria-label="T-shirt taille ${t}">${t}</button>`).join('')}</div></div></div>`; hote.append(e);
    const cv = e.firstElementChild, l = new A.Logo(cv, { letters: null, place: (l, r, d) => { const H = Math.min(r.height * .985, r.width * .95 / .707); l.g = pose((r.width - H * .707) / 2, r.height - H, H); placer(l, d, l.g); }, after: l => { const g = l.g; lettres(l.x, 1 / l.css, g.kl, g.xr, g.yl, g.yb, g.kb); } }); A.watch.push(l); loin(cv, z => { if (z) cv.width = cv.height = 0; else { l.fit(); l.draw(); } });
    e.addEventListener('pointerenter', () => l.tour(10)); e.addEventListener('click', v => { const b = v.target.closest('button[data-i]'); if (b) mettre(article(m, +b.dataset.i), b); });
  });
}

/* ---------------------------------------------------------------- a phone: the screen is the poster */
/* where the print is on their photo: him, the letters, the edge (shares of the photo, measured) */
const IMP = { x: .5, y: .5505, h: .2040, xr: .5900, wl: .1875, yl: .6430, yb: .6475, wb: .0725, b: [.3806, .3144, .6175, .6655] };
class Geant {
  constructor(sec) {
    this.sec = sec; this.m = M[2]; this.i = 0; this.u = 0; const e = this.e = document.createElement('div'); e.className = 'geant'; const nom = i => `${i ? 'T-shirt ' + T[i - 1] : 'Affiche A3'}`;
    e.innerHTML = `<div class="vue"><div class="tees"></div><canvas role="img" aria-label="Affiche mascotte"></canvas><fieldset class="tons"><legend class="cache">Couleur</legend>${M.map((m, i) => `<label><input type="radio" name="ton" value="${i}" aria-label="${m.nom}"${m === this.m ? ' checked' : ''}><i style="--c:${m.mur}"></i></label>`).join('')}</fieldset></div>
      <form class="vente"><p class="objet"><b></b><strong></strong></p><h2 class="phrase">Si tu cherches le cadeau parfait, ne cherche pas plus loin !!</h2><fieldset class="crans mesures"><legend class="cache">Affiche ou taille du T-shirt</legend><em aria-hidden="true">Affiche</em><em aria-hidden="true">T-shirt</em>${['A3', ...T].map((t, i) => `<label style="grid-column:${i ? i + 2 : 1}"><input type="radio" name="mesure" value="${i}" aria-label="${nom(i)}"${i ? '' : ' checked'}><span><b>${t}</b></span></label>`).join('')}</fieldset><button class="bouton"><span>Ajouter au panier</span></button></form>`; sec.append(e);
    this.vue = $('.vue'); this.tees = $('.tees'); root.Photo.tenir(this.vue); function $(s) { return e.querySelector(s); } this.mots = [$('.objet b'), $('.objet strong')]; this.cv = $('canvas'); this.bouton = $('.bouton');
    this.l = new A.Logo(this.cv, { letters: null, place: (l, r, d) => { this.W = r.width; this.H = r.height; this.g = this.lieu(this.u); placer(l, d, this.g); }, after: l => { const g = this.g; lettres(l.x, 1 / l.css, g.kl, g.xr, g.yl, g.yb, g.kb); if (this.u > 0) { const c = l.x, d = 1 / l.css; c.setTransform(d, 0, 0, d, 0, 0); c.globalCompositeOperation = 'destination-over'; c.fillStyle = this.m.c; c.fillRect(...g.b); c.globalCompositeOperation = 'source-over'; } } }); A.watch.push(this.l);
    loin(this.cv, z => { this.dort = z; if (z) this.cv.width = this.cv.height = 0; else { this.l.fit(); this.l.draw(); if (!this.vu) { this.vu = true; Page.lettres(() => this.photo()); } } });
    e.addEventListener('change', v => { const t = v.target; if (t.name === 'ton') this.teindre(M[+t.value], t.parentNode); else this.choisir(+t.value); }); $('form').addEventListener('submit', v => { v.preventDefault(); mettre(article(this.m, this.i), this.bouton); this.l.tour(10); }); this.cv.addEventListener('click', () => this.l.tour(10));
    this.ecrire(); sec.style.setProperty('--f', this.m.c); sec.dataset.sur = this.m.sur;
  }
  /* 0 = the poster is the screen, 1 = the poster is the print of the shirt */
  lieu(u) {
    const W = this.W, H = this.H, t = root.ECRAN.haut, h = Math.min(H - t - 10, (W - 2 * 58) / .707), a = pose((W - h * .707) / 2, t + (H - t - h) * .5, h); if (!u) { a.b = [0, 0, W, H]; return a; }
    const F = root.Photo.rect(this.m.ph, this.vue), e = F.w, E = F.h, x0 = F.x + this.m.dx * e, y0 = F.y, q = (p, w) => p * Math.pow(w / p, u), X = v => x0 + v * e, Y = v => y0 + v * E, B = IMP.b, [bx, by, bw, bh] = [X(B[0]), Y(B[1]), (B[2] - B[0]) * e, (B[3] - B[1]) * E];
    return { x: mix(a.x, X(IMP.x), u), y: mix(a.y, Y(IMP.y), u), k: q(a.k, IMP.h * E / 1703), kl: q(a.kl, IMP.wl * e / 3622), xr: mix(a.xr, X(IMP.xr), u), yl: mix(a.yl, Y(IMP.yl), u), yb: mix(a.yb, Y(IMP.yb), u), kb: q(a.kb, IMP.wb * e / (BB[1] - BB[0])), b: [mix(0, bx, u), mix(0, by, u), mix(W, bw, u), mix(H, bh, u)] };
  }
  photo() { const n = this.m.ph; let i = [...this.tees.children].find(i => i.dataset.n === n); if (!i) { i = new Image(); i.dataset.n = i.dataset.produit = n; i.decoding = 'async'; i.alt = `T-shirt mascotte ${this.m.nom.toLowerCase()}, vu de dos`; i.src = root.PHOTO(n); this.tees.append(i); root.Photo.poser(i, this.vue); } return i; }
  /* only the photo of the colour you chose shows; the others wait under it */
  montrer() { const i = this.photo(), on = () => { if (i.dataset.n !== this.m.ph) return; [...this.tees.children].forEach(q => q.classList.toggle('la', q === i)); }; i.complete ? on() : (i.decode ? i.decode() : Promise.resolve()).then(on, on); return i; }
  ecrire() { this.mots[0].textContent = this.i ? 'T-shirt' : 'Affiche'; this.mots[1].textContent = eur(this.i ? TEE : AFF); this.cv.setAttribute('aria-label', `Affiche mascotte, fond ${this.m.nom.toLowerCase()}`); }
  choisir(i) {
    const avant = this.i; this.i = i; this.ecrire(); if (!!avant === !!i) return; const but = i ? 1 : 0; this.tees.classList.toggle('la', true); this.sec.toggleAttribute('data-photo', !!i); if (i) this.montrer(); const n = this.no = (this.no || 0) + 1;
    const fin = () => { this.u = but; this.poser(); this.cv.style.opacity = but ? 0 : ''; this.cv.style.pointerEvents = but ? 'none' : ''; if (!but) this.tees.classList.remove('la'); root.Panier.teinte(); }; if (still()) return fin();
    this.cv.style.transition = 'none'; this.cv.style.opacity = 1; root.Panier.teinte(); const u0 = this.u, T0 = i ? .62 : .50, im = i && this.photo(); let t = 0; const va = () => root.Ciel.vis(Object.assign(dt => { if (n !== this.no || !this.sec.isConnected) return false; t += dt; const q = clamp(t / T0, 0, 1), e = i ? 1 - Math.pow(1 - q, 3.4) : ease(q); this.u = mix(u0, but, e); this.poser(); if (q < 1) return true; this.cv.style.transition = 'opacity 180ms linear'; fin(); return false; }, { libre: true }));
    if (im && !im.complete) (im.decode ? im.decode() : Promise.resolve()).then(va, va); else va();                             // the shirt has to be there before the poster uncovers it
  }
  poser() { const l = this.l; if (!this.cv.width) return; this.g = this.lieu(this.u); placer(l, 1 / l.css, this.g); l.draw(); }
  /* the colour runs over the screen from the finger */
  teindre(m, d) {
    if (m === this.m) return; const s = this.sec, r = s.getBoundingClientRect(), q = d.getBoundingClientRect(), x = q.left + q.width / 2 - r.left, y = q.top + q.height / 2 - r.top, R = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) + 4; this.m = m; if (this.finir) this.finir(); if (this.i) this.montrer(); else this.vu && this.photo(); this.ecrire(); this.l.tour(10);
    const fin = this.finir = () => { this.finir = null; clearTimeout(this.tt); s.style.setProperty('--f', m.c); s.dataset.sur = m.sur; root.Panier.teinte(); root.Defile.teinte(); f.remove(); }, f = document.createElement('i'); f.className = 'flot'; if (still()) return fin(); Object.assign(f.style, { left: x - R + 'px', top: y - R + 'px', width: 2 * R + 'px', height: 2 * R + 'px', background: m.c }); s.prepend(f);
    this.tt = setTimeout(() => { s.dataset.sur = m.sur; root.Panier.teinte(); }, 150); const a = f.animate([{ transform: 'scale(.02)' }, { transform: 'scale(1)' }], { duration: 560, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' }); a.onfinish = () => { if (this.finir === fin) fin(); };
  }
}
/* only the one this window needs; the other is built if the window becomes another kind of window */
Page.sur('.merch', sec => { const h = sec.querySelector('.murs'), voir = () => { if (!sec.isConnected) return removeEventListener('resize', voir); const p = A.petit(); if (p && !sec.geant) sec.geant = new Geant(sec); else if (!p && !h.children.length) murs(h); if (p) { sec.dataset.sur = sec.geant.m.sur; sec.toggleAttribute('data-photo', !!sec.geant.i); } else { sec.dataset.sur = 'encre'; sec.removeAttribute('data-photo'); } }; voir(); addEventListener('resize', voir); });
})(window);
