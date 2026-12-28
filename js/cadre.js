/* header, foot, basket and menu: written once, the same on every page. The page itself scrolls inside a window of exactly one screen (.defile):
   the bars of a phone never move, so nothing ever changes size while you swipe */
(() => {
// opened by double click, the address keeps the name of the first file; ?p= says which page it really was
if (location.protocol === 'file:') { const q = new URLSearchParams(location.search).get('p'), f = location.pathname.split('/').pop().replace('.html', ''); if (q && q !== f && /^[\w-]+$/.test(q)) location.replace(q + '.html' + location.hash); }
const page = document.body.dataset.page || '', L = [['index.html#mirage', 'Les bières', 'bieres'], ['boutique.html', 'Boutique', 'boutique'], ['projet.html', 'Notre projet', 'projet'], ['ou-boire.html', 'Où boire', 'ou'], ['pros.html', 'Espace B2B', 'pros']];
const CROIX = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>', BANDES = ['#FFB017', '#FD6A03', '#F981CB', '#7B54C6', '#5E3CA8'];
const lien = ([u, n, p], c = '') => `<a${c} href="${u}" data-p="${p}"${p === page ? ' aria-current="page"' : ''}>${n}</a>`;
document.body.insertAdjacentHTML('afterbegin', `<header class="tete"><div class="marque"><canvas id="logo" role="img" aria-label="Pink Sun Brewing Co."></canvas><a href="index.html" aria-label="Pink Sun Brewing Co., accueil"></a></div>
  <nav aria-label="Menu">${L.map(l => lien(l)).join('')}<button class="panier" aria-controls="panier"><span>Panier</span><b>0</b></button><button class="ouvrir" aria-controls="menu" aria-expanded="false" aria-label="Menu"><span>Menu</span>${CROIX}</button></nav></header>`);
document.querySelector('main').insertAdjacentHTML('afterend', `<footer class="pied" id="pros" data-sur="creme">
  <div class="mot-doux"><h2 class="titre">Besoin d’une<br>gorgée de plus ?<br>Inscris-toi !</h2>
    <form class="lettre" novalidate><label class="cache" for="mail">Ton adresse e-mail</label><input id="mail" type="email" name="email" autocomplete="email" placeholder="Ton e-mail"><button class="bouton"><span>Je m’inscris</span></button><p class="petit" role="status"></p></form></div>
  <div class="liens">
    <div><h3 class="sous">Espace B2B</h3><p><a href="pros.html">Commander pour ton bar</a><br><a href="mailto:albin@pinksunbrewing.com">albin@pinksunbrewing.com</a><br><a href="tel:+33744099118">07 44 09 91 18</a></p></div>
    <div><h3 class="sous">Pink Sun Brewing Co.</h3><p>Rambouillet, France<br><a href="https://www.instagram.com/pinksunbrewingco/" rel="noopener" target="_blank">Instagram</a></p></div>
  </div>
  <canvas class="dormeur" aria-hidden="true"></canvas>
  <svg class="reflet" viewBox="-300 0 600 96" aria-hidden="true"><g fill="#F981CB"><ellipse cy="13" rx="252" ry="7.5"/><ellipse cy="34" rx="214" ry="7.5"/><ellipse cy="55" rx="158" ry="7.5"/><ellipse cy="76" rx="92" ry="7.5"/></g></svg>
</footer>
<aside class="caisse" id="panier" aria-label="Panier" aria-hidden="true" inert>
  <header><h2 class="titre">Panier</h2><button class="fermer" aria-label="Fermer le panier">${CROIX}</button></header>
  <ul class="lignes"></ul>
  <div class="bas"><div class="route"><canvas aria-hidden="true"></canvas><p class="petit"></p></div><p class="total"><span>Total</span><strong></strong></p><a class="bouton" rel="noopener" target="_blank"><span>Commander</span></a><p class="petit">2 cartons achetés = 10 % de réduction, calculée au paiement.</p></div>
</aside>
<div class="voile" hidden></div>
<div class="menu" id="menu" aria-hidden="true" inert><nav aria-label="Menu du téléphone">${L.map(([u, n, p], i) => `<a href="${u}" data-p="${p}" style="--i:${i};--c:${BANDES[i]}"${p === page ? ' aria-current="page"' : ''}><b class="lettres">${n}</b></a>`).join('')}</nav></div>`);
const D = window.DEFILE = document.createElement('div'), F = document.createElement('div'), m = document.querySelector('main'); D.className = 'defile'; F.className = 'fil'; m.before(D); D.append(F); F.append(m, document.querySelector('.pied')); document.documentElement.classList.add('cadre');
})();
