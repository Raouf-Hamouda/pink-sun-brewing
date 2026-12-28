/* One document for the whole site: a page is its <main>. Each part says how it is built; it is built when its turn comes and forgotten with its page. */
(function (root) {
'use strict';
const M = [], D = root.DEFILE, calme = () => new Promise(ok => root.requestIdleCallback ? requestIdleCallback(() => ok(), { timeout: 220 }) : setTimeout(ok, 50));
root.Page = {
  /* where the page stands inside its window */
  get y() { return D.scrollTop; }, get H() { return D.clientHeight; }, va(y, doux) { D.scrollTo({ top: y, behavior: doux && !root.Anime.still() ? 'smooth' : 'instant' }); }, sur_defile(f) { D.addEventListener('scroll', f, { passive: true }); },
  /* f(true) as soon as e is nearer than `marge` */
  proche(e, f, marge = '110% 0px') { const o = new IntersectionObserver(q => f(q[q.length - 1].isIntersecting, o), { root: D, rootMargin: marge }); o.observe(e); return o; },
  passe: false, recueil: null, tard: 0, vues: {},                                      // true while one page pushes the other; the pictures the new one still waits for; before that moment nothing is built
  attend(p) { if (this.recueil) this.recueil.push(p); return p; },
  sur(sel, f) { M.push([sel, f]); },
  lettres(f) { document.fonts.status === 'loaded' ? f() : document.fonts.ready.then(f); },
  /* one section and everything it needs */
  batir(s) { if (s.bati) return; s.bati = true; for (const [sel, f] of M) { if (s.matches(sel)) f(s); s.querySelectorAll(sel).forEach(e => f(e)); } },
  /* from the top down to what shows between y and y + h */
  jusque(m, bas) { for (let s = m.firstElementChild; s && s.offsetTop < bas; s = s.nextElementSibling) this.batir(s); },
  /* the rest, one section at a time, once he has taken his place and the phone has nothing else to do; if you scroll before that, what comes next is built first */
  async reste(m) {
    let y = null; const vite = () => { if (this.passe || !m.isConnected) return; if (y === null) y = this.y; const bas = this.y + this.H; for (let s = m.firstElementChild; s && s.offsetTop < bas + this.H * 1.2; s = s.nextElementSibling) if (!s.bati) { this.batir(s); if (s.offsetTop > bas) break; } }; D.addEventListener('scroll', vite, { passive: true });
    for (const s of [...m.children]) { if (s.bati) continue; while (m.isConnected && y === null && performance.now() < this.tard) await new Promise(ok => setTimeout(ok, 60)); await calme(); if (!m.isConnected) break; this.batir(s); }
    D.removeEventListener('scroll', vite); if (m.isConnected) this.provisions(m);
  },
  /* when everything rests: the pictures further down, then the first picture of the other pages, one after the other. Nobody waits for a picture afterwards. Not on a slow or metered line */
  async provisions(m) {
    const c = navigator.connection, la = i => new Promise(ok => { if (i.complete) return ok(); i.addEventListener('load', ok, { once: true }); i.addEventListener('error', ok, { once: true }); setTimeout(ok, 6000); }); if (c && (c.saveData || /2g|3g/.test(c.effectiveType || ''))) return;
    for (const i of m.querySelectorAll('img[loading=lazy]')) { await calme(); if (!m.isConnected || this.passe) return; i.loading = 'eager'; await la(i); }
    for (const f of ['boutique', 'projet', 'ou-boire', 'pros']) { if (this.vues[f] || !root.PAGES || !root.PAGES[f]) continue; await calme(); if (!m.isConnected || this.passe) return; const d = document.createElement('template'); d.innerHTML = root.PAGES[f].html; const s = d.content.querySelector('section'), i = s.querySelector('img'), q = i && [...i.parentNode.children].find(e => e.media && matchMedia(e.media).matches), bar = f === 'boutique'; if (!bar && !i) continue; const v = this.vues[f] = new Image(); if (bar) v.src = 'img/boutique/studio.webp'; else if (q) { v.sizes = q.getAttribute('sizes') || '100vw'; v.srcset = q.getAttribute('srcset'); } else v.src = i.getAttribute('src'); await la(v); }
  }
};
})(window);
