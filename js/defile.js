/* One swipe, one screen. The phone itself moves the page, beside everything else, and lands exactly on a screen: a drawing can never hold it back.
   This file only knows which screens there are: it wakes the next one before it is there, gives a mouse wheel and the keys the same step,
   and lets the bars of the phone wear the colours of the page. */
(function (root) {
'use strict';
const D = root.DEFILE, A = root.Anime, Page = root.Page, suiveurs = [];
let E = [], la = null, doigt = false, y0 = 0, arret, H0 = 0;

/* the screens of the page, in their order: a section, or on a phone each half of a section that tells a story */
function relever() {
  const m = document.querySelector('main'), pied = document.querySelector('.pied'), deux = A.petit() && !A.couche(); E = [...m.children, pied].filter(s => s.offsetHeight).flatMap(s => deux && s.matches('.recit') ? [s, ...s.querySelectorAll('.deux')] : [s]);
  mesurer();
}
/* a screen that needs more room than the window is read freely, then the step comes back */
const conte = e => e.matches('.recit') && E.some(q => q !== e && e.contains(q)), long = e => conte(e) ? D.clientHeight : e.offsetHeight;
function mesurer() { const H = H0 = D.clientHeight; if (!H) return; D.classList.toggle('libre', E.some(e => (conte(e) ? e.querySelector('.un').offsetHeight : e.offsetHeight) > H + 3)); }
const haut = e => { let y = 0; for (let q = e; q && q !== D; q = q.offsetParent) y += q.offsetTop; return y; };
/* the screen that fills the window, or the one it is moving to: known as soon as the finger lifts */
function cible(dy) { const H = D.clientHeight, y = D.scrollTop; let b = null, m = 0; for (const e of E) { const t = haut(e) - y, h = long(e), v = Math.min(H, t + h) - Math.max(0, t); if (v <= 0) continue; if (!doigt && Math.abs(dy) > 1 && !D.classList.contains('libre') && (dy > 0 ? t > 1 : t < -1 && t + h > 8)) return e; if (v > m) { m = v; b = e; } } return b; }
function voir(e) { if (!e || e === la) return; la = e; suiveurs.forEach(f => f(e)); bords(e); e.dispatchEvent(new CustomEvent('ecran')); }       // the screen itself hears that it is its turn

/* the colour above and below the page, where the phone draws its own bars */
const teinte = document.createElement('meta'); teinte.name = 'theme-color'; document.head.append(teinte);
function bords(e) { const s = e.closest('section, footer') || e, q = s.dataset.bords, c = q ? q.split(' ') : s.classList.contains('ciel') && root.Ciel.E[s.id] ? [root.Ciel.E[s.id].haut, root.Ciel.E[s.id].anneau] : [getComputedStyle(s).backgroundColor], sur = root.ECRAN.decal && (document.querySelector('.caisse.la') ? '#FEF2FA' : document.querySelector('.menu.la') ? '#FFD86E' : ''), haut = sur || e === s && A.petit() && s.dataset.ciel || c[0]; teinte.content = haut; document.documentElement.style.background = root.ECRAN.decal ? haut : c[1] || c[0]; }

D.addEventListener('scroll', () => { const y = D.scrollTop, dy = y - y0; y0 = y; clearTimeout(arret); arret = setTimeout(() => { voir(cible(0)); }, 120); if (!Page.passe) voir(cible(dy)); }, { passive: true });
D.addEventListener('touchstart', () => { doigt = true; }, { passive: true }); for (const t of ['touchend', 'touchcancel']) addEventListener(t, e => { doigt = e.touches.length > 0; }, { passive: true });
if ('onscrollsnapchanging' in D) D.addEventListener('scrollsnapchanging', e => { if (!doigt && !Page.passe && e.snapTargetBlock && E.includes(e.snapTargetBlock)) voir(e.snapTargetBlock); });

/* one step up or down */
let but = null, jusque = 0; const pas = d => { const i = E.indexOf(but && performance.now() < jusque ? but : cible(0)), e = E[Math.max(0, Math.min(E.length - 1, i + d))]; if (!e) return; but = e; jusque = performance.now() + 620; Page.va(haut(e), true); voir(e); };
/* a track pad moves the page itself and the browser lands it; the wheel of a mouse has notches: one notch, one screen */
let cran = 0; D.addEventListener('wheel', e => { if (Page.passe || e.ctrlKey || D.classList.contains('libre') || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; const v = Math.abs(e.deltaY), souris = e.deltaMode !== 0 || !Number.isInteger(e.deltaY) || v >= 100 && (v % 100 === 0 || v % 120 === 0); if (!souris) return; e.preventDefault(); const t = performance.now(); if (t < cran) return; cran = t + 420; pas(e.deltaY > 0 ? 1 : -1); }, { passive: false });
addEventListener('keydown', e => {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || Page.passe || D.inert || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.closest && e.target.closest('[role=application], [role=group]')) return; const bt = e.target.closest && e.target.closest('button, a, summary, canvas[tabindex]'), L = D.classList.contains('libre'), k = e.key;
  const d = k === 'ArrowDown' || k === 'PageDown' || k === ' ' && !bt && !e.shiftKey ? 1 : k === 'ArrowUp' || k === 'PageUp' || k === ' ' && !bt && e.shiftKey ? -1 : 0; if (d) { e.preventDefault(); L ? Page.va(D.scrollTop + d * D.clientHeight * (k[0] === 'A' ? .25 : .85), true) : pas(d); } else if (k === 'Home' || k === 'End') { e.preventDefault(); Page.va(k === 'Home' ? 0 : D.scrollHeight, true); }
});
let tr; addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(() => { if (!Page.passe) { const e = la; relever(); if (e && e.isConnected && !D.classList.contains('libre')) Page.va(haut(e)); } }, 160); });
root.Defile = { teinte() { if (la) bords(la); }, relever, mesurer, haut, pas, suivre(f) { suiveurs.push(f); }, get la() { return la; }, get ecrans() { return E; }, revoir() { la = null; y0 = D.scrollTop; voir(cible(0)); } };
})(window);
