// Script d'essai (0.78) : wikiui.user.js, plus une petite porte (window.WX) pour lire la collection gardée et ouvrir nos écrans sans passer par une page du site.
// Ma collection, l'ancienne Fiche et l'ancien Profil servaient à ça : ils n'existent plus. Rien de tout ceci n'est dans le script livré.
import fs from "node:fs";
const PORTE = `
  window.WX = {
    ids: () => all().map(e => e.id), nb: () => all().length, prep: () => Object.keys(PREP).filter(id => DB[id]).length, file: () => QUEUE.length,
    fin: t => { const e = all().find(x => x.card.wikipedia_title === t), d = document.createElement("div"); d.innerHTML = card(e, true); return [...d.firstElementChild.classList].filter(c => c.startsWith("f-")).join(); },
    groupes: o => groupsFor(Object.assign(clone(VIEWS[0]), o), listFor(VIEWS[0])).map(g => g[0]),
    /* toutes les cartes en petit, par-dessus la page ; WX.grille(0) les retire */
    grille: on => { const o = root.querySelector(".essai"); if (o) o.remove(); if (!on) return; const d = document.createElement("div"); d.className = "essai"; d.style.cssText = "position:fixed;inset:0;z-index:99;overflow:auto;background:#0b0d10;padding:12px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px"; d.innerHTML = all().map(e => '<div class="tile">' + card(e, true) + "</div>").join(""); root.appendChild(d); },
    /* une carte dans l'écran de la file de prix, toutes barres visibles ; par titre ou par identifiant */
    carte: k => { const e = DB[k] || all().find(x => x.card.wikipedia_title === k); if (!UI.fe) UI.fe = { file: { order: ["tags", "style", "prec", "acts", "mkt"], hide: [], acts: ["star", "rcy", "price", "tags"] } }; QUEUE = [e.id]; wvOpen(() => { qMode = true; ficheId = e.id; }); },
    /* ☰, et « Toute la vue » */
    panneau: () => { if (VIEWS.some(v => v.id === UI.view) && UI.view !== "tous") UI.wv = { id: UI.view, d: null, g: null }; wvOpen(() => { sheet = true; }); }, toute: m => wvOpen(() => { SEL = new Set(all().map(e => e.id)); actSheet = { mode: m || "" }; }),
    act: (a, o) => act(a, { dataset: o || {} })
  };
`;
export const script = (f = new URL("../wikiui.user.js", import.meta.url)) => { const s = fs.readFileSync(f, "utf8"), i = s.lastIndexOf("})();"); return s.slice(0, i) + PORTE + s.slice(i); };
