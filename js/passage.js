/* From page to page. The document never reloads: the new page is built behind the old one, he comes out of his place, pushes the old page
   away like a board and takes his place in the new one. The pages stand in a row, so on the way back he pushes from the other side.
   The page, its edge and he are moved by the graphics chip along one and the same curve: whatever the phone is doing, they stay together. */
(function (root) {
'use strict';
const S = root.Soleil, A = root.Anime, K = root.Ciel, Page = root.Page, D = root.DEFILE, { clamp, mix } = S, $ = (s, r = document) => r.querySelector(s), LOCAL = location.protocol === 'file:', attendre = ms => new Promise(ok => setTimeout(ok, ms)), image = () => new Promise(ok => requestAnimationFrame(() => setTimeout(ok)));
const RANG = ['index', 'mirage', 'solstice', 'greenray', 'zodiac', 'boutique', 'projet', 'ou-boire', 'pros', '404'], NAV = { index: 'accueil', mirage: 'bieres', solstice: 'bieres', greenray: 'bieres', zodiac: 'bieres', boutique: 'boutique', projet: 'projet', 'ou-boire': 'ou', pros: 'pros' };
const nom = u => (u.split(/[?#]/)[0].split('/').pop() || 'index.html').replace(/\.html$/, ''), adresse = (f, h) => (LOCAL ? '?p=' + f : f + '.html') + (h || '');
let ici = nom(location.pathname), suite = null, vers = '';

/* the push. He leans with a constant force on a heavy board: it starts slowly and gains speed; he lets go so as to stop exactly in the middle of the window,
   the board slides on alone. It is pushed at the foot, so its top stays behind, then swings back. x = him, X = the board, th = how much it leans */
function physique(W, H, h, etroit) {
  const R = .40 * h, V0 = .12 * W, a = 5.2 * W, Tb = .18, q = V0 + a * Tb / 2, Tr = (-q + Math.sqrt(q * q + 2 * a * (W / 2 + R - V0 * Tb / 2))) / a, Vr = V0 + a * Tr, Xr = V0 * Tr + a * Tr * Tr / 2, Vb = Vr * 1.3, L = [], n = 240, le = etroit ? .040 : .017; let th = 0, w = 0;
  const Te = Tr + (W * 1.05 + H * le - Xr) / Vb; for (let i = 0; i <= Math.ceil(Te * n) + 1; i++) { L.push(th); const but = i / n < Tr ? -le : le * .5; w += (Math.pow(2 * Math.PI * 2.7, 2) * (but - th) - 2 * .34 * 2 * Math.PI * 2.7 * w) / n; th += w / n; }
  return { R, Tr, Tb, Te, X: t => t < 0 ? 0 : t < Tr ? V0 * t + a * t * t / 2 : Xr + Vb * (t - Tr), x: t => { if (t < Tr) return (t < 0 ? 0 : V0 * t + a * t * t / 2) - R; const u = Math.min(t - Tr, Tb); return Xr - R + Vr * u - Vr * u * u / (2 * Tb); }, th: t => { const f = clamp(t * n, 0, L.length - 1.001), i = Math.floor(f); return mix(L[i], L[i + 1], f - i); } };
}

/* what was on the screen is kept in the history, so that you come back to the same place */
const memoire = () => { try { history.replaceState(Object.assign({}, history.state, { p: ici, y: Page.y, h: Page.H }), ''); } catch (e) { /* refused */ } };

/* a phone that was turned in the meantime: the same place, in the new size */
const revient = s => s.h ? s.y / s.h * Page.H : s.y || 0;

function entete(f) { document.querySelectorAll('.tete nav a, .menu a').forEach(a => { a.dataset.p === NAV[f] ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }); }

/* the new page is built out of sight, only what will show. It begins as soon as a finger rests on a link: when the finger lifts, the page is there */
let pret = null, oubli; const vider = m => m.querySelectorAll('canvas').forEach(c => { c.width = c.height = 0; }), jeter = () => { clearTimeout(oubli); if (!pret) return; const { boite, m } = pret; pret = null; vider(m); boite.remove(); A.watch = A.watch.filter(l => l.cv.isConnected); };
function preparer(f, hash, y) {
  const P = root.PAGES[f], H = Page.H, boite = document.createElement('div'), m = document.createElement('main'), N = { f, hash, y, W: innerWidth, H, boite, m, attentes: [], vues: [] }, batir = g => { const r = Page.recueil; Page.recueil = N.attentes; try { g(); } finally { Page.recueil = r; } };
  boite.className = 'neuf attente'; boite.style.background = P.fond; m.innerHTML = P.html; m.tabIndex = -1; boite.append(m); document.body.append(boite);
  N.fini = (async () => {
    const c = hash && $(hash, m); if (c) { for (const s of [...m.children]) { batir(() => Page.batir(s)); if (s === c || s.contains(c)) break; await image(); } N.y = c.offsetTop; } batir(() => Page.jusque(m, N.y + H)); boite.scrollTop = N.y; if (N.y) { const s = [...m.children].reverse().find(e => e.offsetTop <= N.y + H * .5); if (s) boite.style.background = K.E[s.id] ? K.E[s.id].anneau : s.style.getPropertyValue('--f') || P.fond; }
    N.vues = [...m.querySelectorAll('img')].filter(i => { const r = i.getBoundingClientRect(); return r.width && r.top < H && r.bottom > 0; }).map(i => { i.loading = 'eager'; return i.decode ? i.decode().catch(() => {}) : 0; });
  })(); return N;
}

/* the page that has left gives its memory back once he has taken his place, one drawing at a time: the phone never does it while something moves */
const ranger = async m => { await attendre(1300); for (const c of m.querySelectorAll('canvas')) { while (Page.passe) await attendre(200); c.width = c.height = 0; await image(); } };

async function aller(f, o = {}) {
  const P = root.PAGES && root.PAGES[f]; if (!P) { location.href = f + '.html' + (o.hash || ''); return; }
  if (Page.passe) { suite = f === vers && !o.hash ? null : [f, o]; return; } vers = f; const presse = !A.still() && root.acteur.etat === 'logo' && $('#logo').animate([{ transform: 'none' }, { transform: 'translate3d(0,3px,0) scale(1.03,.90)' }], { duration: 150, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'both' }); const acteur = root.acteur, W = innerWidth, H = Page.H, sens = RANG.indexOf(f) >= RANG.indexOf(ici) ? 1 : -1, petit = A.petit(), hash = o.hash || ''; if (pret && (pret.f !== f || pret.hash !== hash || o.y || pret.W !== W || pret.H !== H)) jeter(); clearTimeout(oubli);
  if (!o.pop) { memoire(); history.scrollRestoration = 'manual'; history.pushState({ p: f, y: 0 }, '', adresse(f, o.hash)); } document.title = P.titre;
  const N = pret || preparer(f, hash, o.y || 0); pret = null; Page.passe = true; K.geler(); root.Panier.oublier(N.m); await N.fini; const { boite, m, y } = N, vieux = $('main'), pied = $('.pied'), tete = $('.tete'), menu = $('#menu'), parMenu = menu.classList.contains('la'); boite.classList.remove('attente');
  const A0 = !y && $('.aube', m), aube = A0 && A0.aube, h = aube ? 1689 * aube.k : Math.min(H * .74, petit ? 300 : 560, W * .80), dc = root.ECRAN.decal, sol = aube ? aube.G : root.ECRAN.heure + root.ECRAN.libre * (petit ? .965 : .94), ph = physique(W, H, h, W < H);
  if (aube) aube.attend(true);
  const prets = Promise.race([Promise.all([...N.vues, ...N.attentes]), attendre(2600)]);
  const finir = () => {
    vieux.remove(); ranger(vieux); pied.removeAttribute('style'); pied.before(m); boite.remove(); if (parMenu) { menu.style.transition = 'none'; root.Panier.menuFerme(); menu.style.transform = menu.style.zIndex = ''; } document.documentElement.style.background = P.fond; document.body.dataset.page = NAV[f] || ''; ici = f; Page.va(y); m.focus({ preventScroll: true }); root.Panier.relever(m); root.Panier.teinte();
  };
  const apres = () => { Page.passe = false; Page.tard = performance.now() + (A.still() ? 0 : 1500); Page.reste(m).then(() => { menu.style.transition = ''; }); if (suite) { const s = suite; suite = null; aller(...s); } };
  if (A.still()) { finir(); entete(f); K.degeler(); acteur.rentrer(); return apres(); }

  // the old page becomes a board; the browser takes that in once, before anything moves
  const planche = parMenu ? [menu] : [vieux, pied], axe = sens > 0 ? 0 : W; planche.forEach(e => { const r = e.getBoundingClientRect(); Object.assign(e.style, { transition: 'none', willChange: 'transform', transformOrigin: `${axe - r.left}px ${H - dc - r.top}px` }); if (e !== menu) Object.assign(e.style, { position: 'relative', zIndex: 10 }); }); [...vieux.children, pied].forEach(e => { const r = e.getBoundingClientRect(); if (parMenu || r.bottom < -60 || r.top > H + 60) e.style.visibility = 'hidden'; }); boite.style.visibility = 'visible';
  const stop = e => e.preventDefault(); addEventListener('wheel', stop, { passive: false }); addEventListener('touchmove', stop, { passive: false }); await image();
  if (presse) { presse.cancel(); $('#logo').animate([{ transform: 'translate3d(0,3px,0) scale(1.03,.90)' }, { transform: 'translate3d(0,-2px,0) scale(.98,1.06)', offset: .45 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); }
  await acteur.partir({ sens, W, H: H - dc, sol: sol - dc, h, ph }); let la = false; prets.then(() => { la = true; }); await attendre(0); const efforts = la ? [] : planche.map(e => e.animate([{ transform: 'none' }, { transform: `translate3d(${sens * 5}px,0,0)`, offset: .4 }, { transform: 'none' }], { duration: 340, iterations: Infinity, easing: 'ease-in-out' })); await prets; efforts.forEach(e => e.cancel());

  // each page wears its own header: a copy leaves with the old one
  const tranche = document.createElement('i'), voile = document.createElement('i'), copie = !tete.classList.contains('cachee') && tete.cloneNode(true); tranche.className = 'tranche'; voile.className = 'penombre'; tranche.style[sens > 0 ? 'right' : 'left'] = '100%'; tranche.style.transformOrigin = `${sens > 0 ? 100 : 0}% ${H + 60}px`; if (parMenu) tranche.style.zIndex = 16;
  if (copie) { copie.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); copie.classList.add('copie'); copie.style.transformOrigin = `${axe}px ${H - root.ECRAN.heure}px`; const a = $('canvas', tete), b = $('canvas', copie); if (a.width) { b.width = a.width; b.height = a.height; b.getContext('2d').drawImage(a, 0, 0); } copie.inert = true; }
  document.body.append(...[voile, tranche, copie].filter(Boolean)); Object.assign(tete.style, { transition: 'none', zIndex: 8 }); tete.classList.remove('cachee', 'photo'); root.Panier.relever(m); if (parMenu) $('.ouvrir').setAttribute('aria-expanded', 'false'); root.Panier.teinte(true); entete(f);
  const Q = Math.ceil(ph.Te * 60), im = g => Array.from({ length: Q + 1 }, (_, i) => g(i / Q * ph.Te)), E = { duration: ph.Te * 1000, easing: 'linear', fill: 'both' }, bord = im(t => ({ transform: `translate3d(${(sens * ph.X(t)).toFixed(2)}px,0,0) rotate(${(sens * ph.th(t)).toFixed(5)}rad)` })), part = t => clamp(ph.X(t) / W, 0, 1);
  const L = [...planche, tranche, copie].filter(Boolean).map(e => e.animate(bord, E)); L.push(acteur.pousser(() => K.degeler()), m.animate(im(t => ({ transform: `translate3d(${(-sens * .16 * W * Math.pow(1 - part(t), 2)).toFixed(2)}px,0,0)` })), E), voile.animate(im(t => ({ opacity: (.34 * Math.pow(1 - part(t), 1.4)).toFixed(4) })), E));
  // everything is handed to the graphics chip first, standing still; only when it has it does the push begin, all at the same instant
  L.forEach(a => a.pause()); await Promise.race([Promise.all(L.map(a => a.ready)), attendre(400)]); await image(); const t0 = document.timeline.currentTime; L.forEach(a => { a.startTime = t0; }); acteur.lance(t0);
  await Promise.race([L[0].finished, attendre(ph.Te * 1000 + 900)]); finir(); L.forEach(a => { if (a !== acteur.ps?.anim) a.cancel(); }); [voile, tranche, copie].forEach(e => e && e.remove()); planche.forEach(e => { if (e === menu) ['willChange', 'transformOrigin'].forEach(q => { e.style[q] = ''; }); }); tete.style.zIndex = ''; requestAnimationFrame(() => { tete.style.transition = ''; }); removeEventListener('wheel', stop); removeEventListener('touchmove', stop); K.degeler();
  acteur.arrive(() => { if (aube && ici === 'index') { acteur.cacher(); aube.prend(-sens); setTimeout(() => acteur.rentrer(), 1000); } else root.Panier.repos(); }); apres();
}

const vise = e => { const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target || a.hasAttribute('download') || a.origin !== location.origin && !LOCAL) return; const u = a.getAttribute('href'); if (/^(https?:|mailto:|tel:|#)/.test(u)) return; const f = nom(u); return f === ici || !root.PAGES || !root.PAGES[f] ? undefined : [f, u.includes('#') ? u.slice(u.indexOf('#')) : '']; };
addEventListener('pointerdown', e => { const v = !e.button && !Page.passe && !A.still() && vise(e); if (!v) return; if (pret && pret.f === v[0] && pret.hash === v[1]) return; jeter(); pret = preparer(v[0], v[1], 0); }, { passive: true });
addEventListener('pointercancel', jeter); addEventListener('pointerup', () => { clearTimeout(oubli); if (pret) oubli = setTimeout(jeter, 700); }); addEventListener('resize', () => { if (!Page.passe) jeter(); });
addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute('download') || a.origin !== location.origin && !LOCAL) return; const u = a.getAttribute('href'); if (/^(https?:|mailto:|tel:)/.test(u)) return; const hash = u.includes('#') ? u.slice(u.indexOf('#')) : '', f = u[0] === '#' ? ici : nom(u);
  if (f === ici) { if (u[0] === '#' && !LOCAL) return; e.preventDefault(); if ($('#menu').classList.contains('la')) root.Panier.menuFerme(); const c = hash && hash !== '#haut' && $(hash); if (c) for (const q of $('main').children) { Page.batir(q); if (q === c || q.contains(c)) break; } Page.va(c ? c.offsetTop : 0, true); return; }
  if (!root.PAGES || !root.PAGES[f]) return; e.preventDefault(); aller(f, { hash });
});
addEventListener('popstate', e => { const f = (e.state && e.state.p) || (LOCAL && new URLSearchParams(location.search).get('p')) || nom(location.pathname); if (f === ici && !Page.passe) { if (e.state && e.state.y !== undefined) Page.va(revient(e.state)); return; } aller(f, { pop: true, y: e.state ? revient(e.state) : 0, hash: e.state ? '' : location.hash }); });
let arret; Page.sur_defile(() => { clearTimeout(arret); arret = setTimeout(() => { if (!Page.passe) memoire(); }, 400); });

/* the first page */
const m = $('main'); Page.jusque(m, Page.H); root.Panier.relever(m); root.Panier.teinte(); entete(ici); Page.tard = location.hash || A.still() || history.state && history.state.y ? 0 : performance.now() + (ici === 'index' ? 4000 : 1200); Page.reste(m).then(() => { if (location.hash && $(location.hash)) Page.va($(location.hash).offsetTop); else if (history.state && history.state.y) Page.va(revient(history.state)); root.Panier.repos(); }); root.Passage = { aller, physique, get ici() { return ici; } };
if (root.name === 'charte') { const s = document.createElement('script'); s.src = 'js/charte-cadre.js'; document.body.append(s); }
})(window);
