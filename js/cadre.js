/* header, foot, basket and menu: written once, the same on every page. The page itself scrolls inside a window of exactly one screen (.defile):
   the bars of a phone never move, so nothing ever changes size while you swipe */
(() => {
// an iPhone that stopped at iOS 15 does not know this one
if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(+r || 0, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
/* An iPhone draws the page behind its clock and behind the glass bar of Safari, if there is a page there. So the window takes the whole glass: --heure is what the clock
   covers, --barre what the bar covers. What is read or pressed stays between the two. Everywhere else they are the margins the phone itself asks for */
const R = document.documentElement, ua = navigator.userAgent, SAFARI = /iP(hone|od)/.test(ua) && /Version\/\d.* Safari\//.test(ua) && !navigator.standalone && CSS.supports('height', '100svh'), NEUF = CSS.supports('height', '100dvh'), sonde = document.createElement('i'), px = v => parseFloat(v) || 0;
sonde.className = 'sonde'; document.body.append(sonde);
const E = window.ECRAN = { heure: 0, barre: 0, decal: 0, h: 0, libre: 0, get haut() { return this.heure + (document.querySelector('.tete') || { offsetHeight: 64 }).offsetHeight; } };
function mesurer() {
  const verre = SAFARI && matchMedia('(orientation: portrait)').matches; R.classList.toggle('verre', verre); for (const k of ['--heure', '--barre']) R.style.removeProperty(k); if (!NEUF) R.style.setProperty('--plein', innerHeight + 'px'); const plein = sonde.offsetHeight;
  if (verre) { const W = R.clientWidth, z = (screen.width || W) / W, H = Math.max(window.outerHeight || 0, screen.height || 0) / z, plat = H / W < 1.9, a = plat ? 20 : H < 800 ? 44 : H < 850 ? 50 : 62, b = plat ? 20 : H < 800 ? 37 : H < 850 ? 44 : 54; R.style.setProperty('--heure', Math.round(a / z) + 'px'); R.style.setProperty('--barre', Math.round(Math.min(Math.max(H - b / z - plein, 0), 170 / z)) + 'px'); }
  const c = getComputedStyle(sonde); E.heure = px(c.paddingTop); E.barre = px(c.paddingBottom); E.decal = verre ? E.heure : 0; E.libre = verre ? plein : plein - E.heure - E.barre; E.h = E.heure + E.libre + E.barre;
}
mesurer(); addEventListener('resize', mesurer);
/* nothing may ever push the document itself: only the window inside it moves */
if (SAFARI) addEventListener('scroll', () => { if ((window.visualViewport ? visualViewport.scale : 1) < 1.01 && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName) && (scrollY || scrollX)) scrollTo(0, 0); }, { passive: true }), addEventListener('focusout', () => setTimeout(() => { if (scrollY || scrollX) scrollTo(0, 0); }, 80));
// put on the home screen of a phone, the site opens without any bar
if (/^http/.test(location.protocol)) document.head.insertAdjacentHTML('beforeend', '<link rel="manifest" href="manifest.webmanifest">');
// opened by double click, the address keeps the name of the first file; ?p= says which page it really was
if (location.protocol === 'file:') { const q = new URLSearchParams(location.search).get('p'), f = location.pathname.split('/').pop().replace('.html', ''); if (q && q !== f && /^[\w-]+$/.test(q)) location.replace(q + '.html' + location.hash); }
const page = document.body.dataset.page || '', L = [['index.html#mirage', 'Les bières', 'bieres'], ['boutique.html', 'Boutique', 'boutique'], ['projet.html', 'Notre projet', 'projet'], ['ou-boire.html', 'Où boire', 'ou'], ['pros.html', 'Espace B2B', 'pros']];
const BARRES = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M3 8.2h18"/><path d="M3 15.8h18"/></g></svg>', CROIX = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>', BANDES = ['#FFB017', '#FD6A03', '#F981CB', '#7B54C6', '#5E3CA8'];
const lien = ([u, n, p], c = '') => `<a${c} href="${u}" data-p="${p}"${p === page ? ' aria-current="page"' : ''}>${n}</a>`;
document.body.insertAdjacentHTML('afterbegin', `<header class="tete"><div class="marque"><canvas id="logo" role="img" aria-label="Pink Sun Brewing Co."></canvas><a href="index.html" aria-label="Pink Sun Brewing Co., accueil"></a></div>
  <nav aria-label="Menu">${L.map(l => lien(l)).join('')}<button class="panier" aria-controls="panier"><span>Panier</span><b>0</b></button><button class="ouvrir" aria-controls="menu" aria-expanded="false" aria-label="Menu">${BARRES}</button></nav></header>`);
document.querySelector('main').insertAdjacentHTML('afterend', `<footer class="pied" id="pros" data-sur="creme" data-bords="#5E3CA8 #4D2F92">
  <div class="mot-doux"><h2 class="titre">Besoin d’une<br>gorgée de plus ?<br>Inscris-toi !</h2>
    <form class="lettre" novalidate><label class="cache" for="mail">Ton adresse e-mail</label><input id="mail" type="email" name="email" autocomplete="email" placeholder="Ton e-mail"><button class="bouton"><span>Je m’inscris</span></button><p class="petit" role="status"></p></form></div>
  <div class="liens">
    <div><h3 class="sous">Espace B2B</h3><p><a href="pros.html">Commander pour ton bar</a><br><a href="mailto:albin@pinksunbrewing.com">albin@pinksunbrewing.com</a><br><a href="tel:+33744099118">07 44 09 91 18</a></p></div>
    <div><h3 class="sous">Pink Sun Brewing Co.</h3><p>Rambouillet<span class="ord">, France</span><br><a href="https://www.instagram.com/pinksunbrewingco/" rel="noopener" target="_blank">Instagram</a></p></div>
  </div>
  <canvas class="dormeur" aria-hidden="true"></canvas>
  <svg class="reflet" viewBox="-300 0 600 96" aria-hidden="true"><g fill="#F981CB"><ellipse cy="13" rx="252" ry="7.5"/><ellipse cy="34" rx="214" ry="7.5"/><ellipse cy="55" rx="158" ry="7.5"/><ellipse cy="76" rx="92" ry="7.5"/></g></svg>
</footer>
<aside class="caisse" id="panier" aria-label="Panier" aria-hidden="true" inert>
  <header><h2 class="titre">Panier</h2><button class="fermer" aria-label="Fermer le panier">${CROIX}</button></header>
  <ul class="lignes"></ul>
  <div class="bas"><div class="route"><canvas aria-hidden="true"></canvas><p class="petit"></p></div><p class="total"><span>Total</span><strong></strong></p><div class="payer"><a class="bouton" rel="noopener" target="_blank"><span>Commander</span></a><a class="vite" rel="noopener" target="_blank"></a></div><img class="cartes" src="img/boutique/paiements.svg" width="346" height="24" alt="Paiements acceptés : Cartes Bancaires, Visa, Mastercard, American Express, Apple Pay, Google Pay, Shop Pay et Klarna"><p class="petit">2 cartons achetés = 10 % de réduction, calculée au paiement.</p></div>
</aside>
<div class="voile" hidden></div>
<div class="menu" id="menu" aria-hidden="true" inert><nav aria-label="Menu du téléphone">${L.map(([u, n, p], i) => `<a href="${u}" data-p="${p}" style="--i:${i};--c:${BANDES[i]}"${p === page ? ' aria-current="page"' : ''}><b class="lettres">${n}</b></a>`).join('')}</nav></div>`);
const D = window.DEFILE = document.createElement('div'), F = document.createElement('div'), m = document.querySelector('main'); D.className = 'defile'; F.className = 'fil'; m.before(D); D.append(F); F.append(m, document.querySelector('.pied')); document.documentElement.classList.add('cadre');
})();
