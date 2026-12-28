(() => {
  const $ = (s, r = document) => r.querySelector(s), ph = () => window.Anime.petit();
  // the logo in the corner: his room starts at the edge of the window
  const cv = $('#logo'), logo = new Anime.Logo(cv, { place: (l, r, d) => { const ml = parseFloat(getComputedStyle($('.tete')).paddingLeft), w = Math.min($('.marque a').offsetWidth, innerWidth - 150), k = w / 4472; l.k = k * d; l.o.brewing = w > 140; l.o.pad = [ml / k, (r.height / 2) / k - 845, 0, 0]; } });
  Anime.watch.push(logo); window.logo = logo; $('.marque a').addEventListener('pointerenter', () => logo.t >= Anime.FILM.dur && logo.tour(10));
  const acteur = window.acteur = new Acteur(logo);
  // the opening. The first time it is the whole film; when you come back everything already stands there, and he runs in to take his place
  let deja = false; Page.sur('.aube', sec => { const aube = window.aube = sec.aube = new Ciel.Aube(sec), retour = deja || !!Page.recueil; deja = true; Page.lettres(() => { aube.lui.fit(); if (Anime.still()) return; if (!retour) aube.lui.seek(0); loin(sec, o => aube.dormir(o)); if (retour) return; logo.seek(Anime.FILM.from); setTimeout(() => aube.play(), 250); setTimeout(() => { if (!acteur.parti) logo.play(); }, 4300); }); });

  // what is more than a screen away sleeps and gives its memory back; a page that is still behind the other one stays awake, it is about to be seen
  const loin = (e, f) => Page.proche(e, vu => { if (!e.closest('.neuf')) f(!vu); });
  // the four beers
  const eur = Achat.eur;
  Page.sur('.ciel', s => {
    const b = BIERES.find(b => b.id === s.id); s.innerHTML = `<canvas aria-hidden="true"></canvas><h2 class="mot nom lettres" aria-label="${b.nom}"><span class="g" aria-hidden="true">${b.g}</span><span class="d" aria-hidden="true">${b.d}</span></h2>
      <img class="bouteille" src="img/bouteille-${b.id}.webp" width="444" height="1700" alt="Bouteille de ${b.nom}, 33 cl" loading="lazy">
      <div class="dire"><p class="sous">${b.style}</p><p>${b.texte}</p><p class="petit">${b.dedans}</p>${s.parentNode.querySelector('.aube') ? `<a class="lien" href="${b.id}.html">Entrer dans ${b.nom}</a>` : ''}</div>
      <form class="prendre"><fieldset class="rangs"><legend class="cache">Combien de bouteilles de 33 cl</legend>${b.packs.map((p, i) => `<label class="rang" style="--n:${i}"><input type="radio" name="${b.id}" value="${i}"${i ? '' : ' checked'}><b>${p[0]}</b><i></i></label>`).join('')}</fieldset>
      <p class="prix"><span class="cache" aria-live="polite"></span><strong class="chiffres" aria-hidden="true"></strong><span class="petit" aria-hidden="true"><span class="l1"></span><br><span class="l2"></span></span></p><button class="bouton"><span>Ajouter au panier</span></button></form>`;
    s.scene = new Ciel.Scene(s, b); Page.lettres(() => { s.scene.fit(); s.scene.pose(0); s.achat = new Achat(s, b, mettre); if (!ph()) { s.scene.fit(); s.scene.pose(0); } loin(s, o => { s.scene.dormir(o); s.achat.dormir(o); }); });
  });
  // the logo of the labels: its letters never change, they are cream. Its contour wears the deep colour of the world behind it, and glides from one to the next: whatever passes under it, it can be read
  const MONDE = { mirage: '#1150AA', solstice: '#5E3CA8', greenray: '#0B7D40', zodiac: '#FD6A03' };
  const plat = e => { const m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g) || []; return m.length === 3 ? '#' + m.map(v => (+v).toString(16).padStart(2, '0')).join('').toUpperCase() : ''; };
  const profond = e => { const f = e.style.getPropertyValue('--f').trim().toUpperCase() || (e.plat === undefined ? e.plat = plat(e) : e.plat); return MONDE[e.dataset.biere || e.dataset.jeu || e.id] || Anime.contourDe(f); }, trois = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); let ca = null, cb = '', cr = 0;
  const contour = (h, net) => { if (h === cb && !net) return; cb = h; const a = ca, b = trois(h), t0 = performance.now(), met = c => { ca = c; logo.o.contour = `rgb(${c.map(Math.round)})`; if (!logo.on) logo.draw(); }; $('.tete').style.setProperty('--monde', h); cancelAnimationFrame(cr); if (net || !a || Anime.still()) return met(b); (function pas() { const u = Math.min(1, (performance.now() - t0) / 240), q = u * u * (3 - 2 * u); met(a.map((v, i) => v + (b[i] - v) * q)); if (u < 1) cr = requestAnimationFrame(pas); })(); };
  // the links beside it take the ink or the cream of what is behind them
  let sous = [], ciels = []; const tete = $('.tete'), menu = $('#menu'), teinte = net => {
    let c = 'creme', la = null, photo = false; const ici = ECRAN.heure - ECRAN.decal + (ph() ? 32 : 52); sous.forEach(e => { const r = e.getBoundingClientRect(); if (r.top <= ici && r.bottom > ici) { la = e; c = e.dataset.tete || e.dataset.sur; photo = 'photo' in e.dataset; if (!photo && ph()) { const p = e.querySelector(':scope > .photos, :scope > figure'), q = p && p.getBoundingClientRect(); photo = !!q && q.width > innerWidth * .6 && q.top <= ici && q.bottom > ici; } } });
    if (menu.classList.contains('la') && !Page.passe) { c = 'encre'; photo = false; } tete.classList.toggle('photo', photo); if (c !== tete.dataset.c) { tete.dataset.c = c; tete.style.setProperty('--sur', `var(--${c})`); } contour(la ? profond(la) : '#5E3CA8', net === true);
  };
  Page.sur_defile(() => { if (!Page.passe) teinte(); });

  // ---------------------------------------------------------------- the basket
  const caisse = $('#panier'), voile = $('.voile'), cle = 'pinksun-panier', lire = () => { try { return JSON.parse(localStorage.getItem(cle)) || []; } catch (e) { return []; } }; let sac = lire();
  /* what this phone can pay with in one touch: Apple Pay in Safari, Google Pay in Chrome. Here both open the real checkout of the shop with the basket ready */
  const vite = $('.vite'), rapide = (() => { try { if (window.ApplePaySession && ApplePaySession.canMakePayments()) return ['pomme', 'Apple Pay']; } catch (e) { /* not on a safe address */ } return window.PaymentRequest && /Chrome\//.test(navigator.userAgent) ? ['google', 'Google Pay'] : null; })(); if (rapide) { vite.classList.add(rapide[0]); vite.setAttribute('aria-label', 'Payer avec ' + rapide[1]); $('.payer').classList.add('avec'); }
  const garder = () => { try { localStorage.setItem(cle, JSON.stringify(sac)); } catch (e) { /* private window */ } };
  /* the way to the free delivery (js/route.js) */
  const route = new Route($('.route canvas')), rouler = () => route.dessiner();
  caisse.addEventListener('click', e => { if (e.target.closest('.vide a')) ouvrir(caisse, false); });
  function compter(bump) {
    const tot = sac.reduce((a, l) => a + l.c * l.q, 0), n = sac.reduce((a, l) => a + l.q, 0), b = $('.panier b'); b.textContent = n; $('.panier').setAttribute('aria-label', `Panier, ${n} article${n > 1 ? 's' : ''}`);
    if (bump && !Anime.still()) b.animate([{ transform: 'scale(1)' }, { transform: 'translateX(5px) scale(1.32)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.25,1)' });
    $('.lignes').innerHTML = sac.length ? sac.map((l, i) => `<li><span class="vu">${l.i ? `<img src="${l.i}" alt="">` : `<i style="--m:${l.m}"></i>`}</span><div><b>${l.n}</b><span class="petit">${l.d}</span><br><span class="q"><button data-i="${i}" data-q="-1" aria-label="Un de moins">−</button><span>${l.q}</span><button data-i="${i}" data-q="1" aria-label="Un de plus">+</button></span></div><strong>${eur(l.c * l.q)}</strong></li>`).join('') : '<li class="vide"><p class="titre">Rien à voir ici, retourne à la case e-shop.</p><a class="bouton" href="boutique.html"><span>Boutique</span></a></li>';
    $('.total strong').textContent = eur(tot); caisse.classList.toggle('rien', !sac.length); $('.payer .bouton').href = vite.href = 'https://pinksunbrewing.com/cart/' + sac.map(l => l.v + ':' + l.q).join(','); const franco = tot >= 7000 || sac.some(l => /\b(24|36|48)\b/.test(l.d || l.t || l.n || '')); $('.route p').textContent = franco ? 'Livraison offerte.' : `Encore ${eur(7000 - tot)} et la livraison est offerte.`; $('.route').classList.toggle('gagne', franco);
    route.but = route.vise(tot, franco); if (Anime.still()) { route.x = route.but; rouler(); } else Ciel.vis(route.f = route.f || Object.assign(dt => { const va = route.avance(dt); if (caisse.classList.contains('la')) rouler(); return va; }, { libre: true })); if (caisse.classList.contains('la')) rouler();
  }
  function ouvrir(e, on) { e.classList.toggle('la', on); e.inert = !on; e.setAttribute('aria-hidden', !on); if (e === caisse) { voile.hidden = !on; if (on) { route.x = Math.min(route.x, .0); compter(); e.querySelector('.fermer').focus({ preventScroll: true }); } } else { menuDit(on); teinte(); if (on) { e.classList.add('vu'); acteur.menu(e); } else repos(); } DEFILE.inert = on; acteur.couvert = on; Defile.teinte(); }
  const menuDit = on => { const b = $('.ouvrir'); b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? 'Fermer le menu' : 'Menu'); };
  function mettre(l, from, caps = 1) {
    const old = sac.find(x => x.v === l.v); if (old) old.q++; else sac.push(Object.assign({ q: 1 }, l)); garder(); tete.classList.remove('cachee');
    const mot = from.querySelector('span'); if (mot && from.classList.contains('bouton')) { const t = mot.dataset.t = mot.dataset.t || mot.textContent; mot.textContent = 'C’est dans le panier'; clearTimeout(from.wait); from.wait = setTimeout(() => { mot.textContent = t; }, 1700); }
    if (Anime.still()) return compter(true); const r = from.getBoundingClientRect(), L = Array.isArray(caps) ? caps : Array.from({ length: 9 }, (_, i) => ({ x: r.left + r.width * (i + .5) / 9, y: r.top, s: 30, r: 0 })), bg = $('.panier b');
    Achat.pluie(L, bg, (k, n) => { if (k === 1) compter(false); if (k % 3 === 1 || k === n) bg.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.42)' }, { transform: 'scale(1)' }], { duration: k === n ? 460 : 150, easing: 'cubic-bezier(.2,.9,.25,1)' }); });
  }
  $('.panier').onclick = () => ouvrir(caisse, true); $('.fermer').onclick = voile.onclick = () => { ouvrir(caisse, false); $('.panier').focus({ preventScroll: true }); }; $('.ouvrir').onclick = () => ouvrir(menu, !menu.classList.contains('la')); 
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (caisse.classList.contains('la')) $('.fermer').click(); if (menu.classList.contains('la')) ouvrir(menu, false); } });
  $('.lignes').addEventListener('click', e => { const b = e.target.closest('button[data-q]'); if (!b) return; const i = +b.dataset.i; sac[i].q += +b.dataset.q; if (sac[i].q <= 0) sac.splice(i, 1); garder(); compter(true); const t = $(`.lignes button[data-i="${i}"][data-q="${b.dataset.q}"]`); if (t) t.focus(); });
  compter();

  // ---------------------------------------------------------------- one mascot on a canvas: size = height of the drawing, x and y = where the middle of his crown goes (shares of the box)
  const poser = (cv, o) => { const l = new Anime.Logo(cv, Object.assign({ letters: null, place: (l, r, d) => { const s = o.size(r) / 1689; l.k = s * d; l.o.pad = [r.width * o.x / s - 2352, r.height * o.y / s - 729, 0, 0]; } }, o)); Anime.watch.push(l); loin(cv, l.dort = z => { if (z) cv.width = cv.height = 0; else { l.fit(); l.draw(); } }); return l; };
  const vivre = (l, f) => { let on = false; const loop = dt => { l.age = (l.age || 0) + dt; l.dt = dt; f && f(l, dt); if (!l.on) l.draw(); return on; }; loop.garde = l.reste; loop.calme = () => !l.on && !(l.w > .004); new IntersectionObserver(e => { on = e[0].isIntersecting; if (on && !Anime.still()) Ciel.vis(loop); }).observe(l.cv); };
  // the sky seen from below: he takes the place of the sun and looks at every glass in turn
  Page.sur('.soleil-ciel', e => vivre(poser(e, { size: r => r.width * 1.04, x: .5, y: .5, mod: (p, l) => { const t = l.age || 0; p.legs = false; p.turn = (p.turn || 0) + t * .32; if (!l.tg && !l.spin) { const G = [[-.95, .25], [-.25, -.95], [.35, .95]][Math.floor(t / 1.9) % 3]; l.sx = Soleil.mix(l.sx === undefined ? .52 : l.sx, G[0], 1 - Math.pow(.91, (l.dt || .016) * 60)); l.sy = Soleil.mix(l.sy === undefined ? -.46 : l.sy, G[1], 1 - Math.pow(.91, (l.dt || .016) * 60)); p.gx = l.sx; p.gy = l.sy; } const u = (t % 3.8) / .17; p.blink = u < 1 ? [Math.sin(Math.PI * u), Math.sin(Math.PI * u)] : [0, 0]; p.mouth = 1.08 + .05 * Math.sin(t * 1.4); return p; } })));
  // he looks over the edge of the picture
  Page.sur('.curieux', e => vivre(poser(e, { size: r => r.width * 1.02, x: .5, y: .5, mod: (p, l) => { const t = l.age || 0; p.legs = false; p.tilt = .10 + .02 * Math.sin(t * 1.1); if (!l.tg) { p.gx = .97; p.gy = .34; } const u = (t % 4.6) / .17; p.blink = u < 1 ? [Math.sin(Math.PI * u), Math.sin(Math.PI * u)] : [0, 0]; return p; } })));
  // where to drink
  const O = [['Frenchie Pigalle', '29 rue Victor Massé, Paris 9'], ['La Fourmi', '74 rue des Martyrs, Paris 18'], ['Marlette Pigalle', '51 rue des Martyrs, Paris 9'], ['Marlette Montmartre', '45 rue des Abbesses, Paris 18'], ['52 Faubourg', '52 faubourg Saint-Denis, Paris 10'], ['La Fontaine de Belleville', '31-33 rue Juliette Dodu, Paris 10'], ['Le Céleste', '62 rue de la Folie-Regnault, Paris 11'], ['L’Atalante', '26 quai de la Marne, Paris 19'], ['Le Paon qui Boit', '61 rue de Meaux, Paris 19 et 57 rue Daguerre, Paris 14'], ['Octopussy', '22 rue de la Jonquière, Paris 17'], ['Social Bar', '25 rue Villiot, Paris 12'], ['Le Semple', '2 quai Claude Bernard, Lyon 7'], ['Livestation DIY', '14 rue Bonald, Lyon 7'], ['Deuxième Verre', '4 rue Romarin, Lyon 1'], ['Cabaret Aléatoire', '41 rue Jobin, Marseille'], ['Panorama Café', '8 place Eberlé, Briançon']];
  window.ADRESSES = O; Page.sur('.adresses', e => { e.innerHTML = O.map(([n, a]) => `<li><b>${n}</b><span>${a}</span></li>`).join(''); });
  // the end of the day: he sleeps on the horizon, and opens an eye when you write to him
  const mail = $('#mail'), dort = poser($('.dormeur'), { size: r => Math.min(r.height * 1.27, r.width * 1.1), x: ph() ? .5 : .58, y: .90, mod: (p, l) => { const t = l.age || 0, w = l.w || 0; p.legs = false; p.turn = (p.turn || 0) + t * .05; p.y = -w * 330 + 12 * Math.sin(t * 1.3) * (1 - w); p.sq = (p.sq || 0) + .012 * Math.sin(t * 1.3) * (1 - w); p.blink = [1 - w, 1 - w]; p.brow = [w * .5, w * .5]; if (!l.tg || w < .5) { p.gx = -.7 * w; p.gy = -.8 * w; } return p; } });
  dort.reste = logo.reste = true; vivre(dort, (l, dt) => { const g = document.activeElement === mail || l.spin ? 1 : 0; l.w = (l.w || 0) + (g - (l.w || 0)) * Math.min(1, dt * 5); });
  $('.lettre').addEventListener('submit', e => { e.preventDefault(); const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail.value), s = $('.lettre .petit'); s.textContent = ok ? 'Adresse valide. L’envoi sera branché sur la boutique à la mise en ligne.' : 'Cette adresse ne semble pas complète.'; if (ok) dort.tour(10); else mail.focus(); });
  // the header stays. It only leaves while you read a screen that is longer than the window. He jumps to the beer that is coming, before it is there
  let y0 = 0, arret; const net = e => { if (Page.passe || acteur.couvert) return; e = e || Defile.la; const s = ciels.find(c => c === e && c.bati); acteur.go(s || null); };
  const repos = () => { if (Page.passe) return; const s = sous.find(e => { const r = e.getBoundingClientRect(); return r.top < 70 && r.bottom > 90; }), t = s ? s.getBoundingClientRect().top : 0; if (t >= -34 - ECRAN.decal) tete.classList.remove('cachee'); net(); };
  Defile.suivre(e => { tete.classList.remove('cachee'); net(e); });
  Page.sur_defile(() => { const y = Page.y; clearTimeout(arret); arret = setTimeout(repos, 150); if (Math.abs(y - y0) < 8) return; if (DEFILE.classList.contains('libre')) { if (y > y0 && y > 120 && !menu.classList.contains('la')) tete.classList.add('cachee'); else if (y < y0) tete.classList.remove('cachee'); } y0 = y; });
  // which sections the header and he have to know: those of the page that is there
  const relever = m => { sous = [...m.querySelectorAll('[data-sur]'), $('.pied')]; ciels = [...m.querySelectorAll('.ciel')]; if (m.closest('.defile')) { Defile.relever(); Defile.revoir(); } }, menuFerme = () => { menu.classList.remove('la'); menu.inert = true; menu.setAttribute('aria-hidden', 'true'); menuDit(false); DEFILE.inert = false; acteur.couvert = false; };
  window.Panier = { mettre, teinte, poser, vivre, loin, relever, repos, menuFerme, oublier(m) { Anime.watch = Anime.watch.filter(l => l.reste || m && m.contains(l.cv)); clearTimeout(arret); y0 = 0; } };
})();
