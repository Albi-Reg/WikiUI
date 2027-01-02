  /* ---------- page Profil du site (0.53) ----------
     Ordre : en-tête (13-entete.js), bannière du site, quatre blocs de stats, lien vers nos réglages, vitrines du site avec nos vignettes, liens du site. Rien n'est déplacé : l'ordre est donné par le CSS (data-wcs-t = ban, vit, liens).
     PRS = notre bloc ; UI.psite = les quatre stats choisies ; PRSO = bloc ouvert, PRSC = vrai si c'est le choix de la stat (appui long) et non son détail (toucher, 0.78). La couleur est celle du thème de profil du joueur (--color-accent, posée par le site). */
  const PSITE = ["v", "p", "d", "f"], PSL = { v: "W estimés", p: "paquets", d: "par jour", f: "favoris", u: "uniques", x: "doublons", t: "étiquettes", c: "cartes", w: "wikibidous", rL: "légendaires", rUR: "ultra rares", rSR: "super rares", rR: "rares" };
  let PRSO = null, PRSC = false, PRSD = null; const profSlots = () => Array.isArray(UI.psite) && UI.psite.length === 4 ? UI.psite : PSITE;
  /* détail d'une stat : cartes par rareté, 7 derniers jours, 5 cartes les plus chères… ; chaque stat en a un */
  function psDet(k) {
    const L = all(), a = ACC || {}, li = h => `<div class="pdx">${h}</div>`, vide = t => li(`<span>${t}</span>`);
    const rar = (t, n) => { const by = {}; let s = 0; for (const e of L) { const x = n(e); if (x) { const r = rarOf(e); by[r] = (by[r] || 0) + x; s += x; } } return [t, s ? li([...RAR].reverse().map(r => `<span><b class="bt-${r}">${r}</b>${nf(by[r] || 0)}</span>`).join("")) : vide("Aucune carte.")]; };
    const top = (t, M) => { const T = M.map(e => [e, priceOf(e)]).filter(x => x[1] && x[1].avg).sort((x, y) => y[1].avg - x[1].avg).slice(0, 5); return [t, T.length ? `<div class="pdl">${T.map(([e, p]) => `<span>${esc(e.card.wikipedia_title)}<b>${nf(p.avg)} W</b></span>`).join("")}</div>` : vide("Aucun prix connu : touche ₩ sur une carte.")]; };
    if (/^r/.test(k)) return top(RN[k.slice(1)] + " les plus chères", L.filter(e => rarOf(e) === k.slice(1)));
    switch (k) {
      case "c": return rar("Cartes par rareté", e => e.count || 1);
      case "f": return rar("Favoris par rareté", e => e.starred ? 1 : 0);
      case "x": return rar("Exemplaires en trop, par rareté", e => (e.count || 1) - 1);
      case "u": { const vu = new Set(); return rar("Cartes uniques par rareté", e => vu.has(e.card.id) ? 0 : (vu.add(e.card.id), 1)); }
      case "t": { const T = allTagsUse().filter(t => t.n).sort((x, y) => y.n - x.n).slice(0, 5); return ["Étiquettes les plus posées", T.length ? `<div class="pdl">${T.map(t => `<span>${esc(t.name)}<b>${nf(t.n)}</b></span>`).join("")}</div>` : vide("Aucune étiquette posée.")]; }
      case "p": return ["Paquets", li(`<span>${a.packs != null ? nf(a.packs) + (a.packs > 1 ? " disponibles" : " disponible") : "Disponibles : inconnu"}</span>${a.humanAt ? `<span>Vérification anti-robot : ${ago(Date.parse(a.humanAt) || a.humanAt)}</span>` : ""}`)];
      case "d": { const J = d => d.getFullYear() * 1e4 + d.getMonth() * 100 + d.getDate(), D = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; }), N = new Map(D.map(d => [J(d), 0])); for (const e of L) { const q = Date.parse(e.obtained_at), j = q && J(new Date(q)); if (N.has(j)) N.set(j, N.get(j) + (e.count || 1)); } const mx = Math.max(...N.values());
        return ["7 derniers jours", mx ? `<div class="pbars">${D.map(d => { const n = N.get(J(d)); return `<div><b>${nf(n)}</b><i style="height:${n ? Math.max(4, Math.round(n / mx * 72)) : 0}%"></i><small>${d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" })}</small></div>`; }).join("")}</div>` : vide("Aucune carte ces 7 derniers jours.")]; }
      case "w": { const h = load("balh", []), B = h.map(x => x.b); return ["Wikibidous", h.length ? li(`<span>min ${nf(Math.min(...B))}</span><span>max ${nf(Math.max(...B))}</span><span>${nf(h.length)} relevé${h.length > 1 ? "s" : ""} depuis le ${new Date(h[0].t).toLocaleDateString("fr-FR")}</span>${h.length > 1 ? sparkSVG(B.slice(-40)) : ""}`) : vide("Pas encore de relevé.")]; }
      default: return top("Cartes les plus chères", L);
    }
  }
  function profMarks(m, h1, set) { // la bannière est reconnue à « Modifier la photo » ou « Personnaliser », où qu'elle soit (0.58) : la page réelle n'est pas rangée comme supposé en 0.53
    const tx = x => x.textContent.replace(/\s+/g, " ").trim(), O = [...m.querySelectorAll("button,a")].filter(x => !x.closest(".wcx-in")), ph = O.find(x => /Modifier la photo de profil/.test(x.title + (x.getAttribute("aria-label") || ""))), pe = O.find(x => /^Personnaliser$/.test(tx(x)) || /^Personnaliser/.test(x.getAttribute("aria-label") || "")), r = ph || pe; if (!r) return;
    let P = h1.parentNode; while (P !== m && !P.contains(r)) P = P.parentNode; if (!P.contains(r)) return; const de = x => { let e = x; while (e.parentNode !== P) e = e.parentNode; return e; }, B = de(r), T = de(h1); if (B === T) return;
    set(P, "prof"); set(B, "ban"); if (pe && B.contains(pe)) set(pe, "per"); if (ph) set(ph, "photo");
    /* bloc du texte (0.60) : photo, pseudo et titre, nombre de cartes, étiquettes, à la suite. Autre forme, ou mode Personnaliser : laissé tel quel */
    const nom = [...B.querySelectorAll("h1")].find(x => x !== h1); if (pe && ph && nom && B.contains(pe) && B.contains(ph)) {
      let I = ph.parentNode; while (I !== B && !I.contains(nom)) I = I.parentNode; const K = [...I.children], nb = K.find(x => x.contains(nom));
      if (I !== B && I.parentNode !== B && K[0].contains(ph) && K[1] === nb && K[2] && K[2].tagName === "P") { set(I.parentNode, "bloc"); set(I, "txt");
        const f = [...I.parentNode.parentNode.children].find(x => { const i = x.children.length === 1 && x.firstElementChild; return i && i.tagName === "IMG" && i.style.position === "absolute" && i.style.top; }); if (f) set(f, "cadre"); // cadre de l'image (0.60.1) : ramené en CSS à la bande choisie dans « Ajuster le cadrage » ; le site y recale lui-même son image
        if (K[0] !== ph) set(K[0], "tph"); set(nb, "tnom"); set(K[2], "tnb"); }
    }
    const G = [...B.querySelectorAll("span,a,div")].filter(x => /×\s*\d+$/.test(tx(x)) && x.style.borderColor); if (G.length > 1 && G.every(x => x.parentNode === G[0].parentNode)) set(G[0].parentNode, "etqs");
    for (const x of P.children) if (!x.classList.contains("wcx-in") && x !== B && x !== T) {
      const L = [...x.querySelectorAll("a")], q = a => /\/collection/.test(a.getAttribute("href") || "") ? "lcol" : /\/(friends|amis)/.test(a.getAttribute("href") || "") ? "lami" : ""; if (x.querySelector("h3") || !L.some(q)) { set(x, "vit");
        for (const c of new Set([...x.querySelectorAll('[class*="glow-"]')].filter(c => !c.closest(".wcx-in")).map(c => c.closest(".flex-wrap")))) if (c && x.contains(c) && [...c.children].every(y => { const g = y.querySelectorAll('[class*="glow-"]'); return /(^|\s)glow-/.test(y.className) || y.children.length === 1 && g.length === 1 && g[0].parentNode === y; })) set(c, "vcs"); // rangées de cartes, chacune dans un bloc vide du site (vraie page, 29/12) ; une autre disposition (cercle) n'est pas reconnue, donc intacte
        for (const t of x.querySelectorAll("h2")) if (/^Vitrines?$/.test(tx(t))) set(t.parentNode.children.length === 1 ? t.parentNode : t, "vti"); continue; }
      set(x, "liens"); if (L.length === 2 && L.every(q) && L.every(a => a.parentNode === x)) L.forEach(a => set(a, q(a)));
    }
  }
  function profScan(full) {
    const P = WCSP === "profile" && document.querySelector('[data-wcs-t="prof"]'); if (!P) return profOff(); if (full) PRSD = WCSix = null; if (!WCSix) WCSix = siteIndex();
    if (!PRSD) { const X = profChiffres(); PRSD = pstatDefs(X.L, X.H, X); }
    const tel = innerWidth < 500, V = tel && P.querySelector('[data-wcs-t="vcs"]'), nv = siteCols("profil"), de = document.documentElement;
    if (V) { const w = (V.clientWidth - 7 * (nv - 1)) / nv; for (const [k, v] of [["--wcs-pn", String(nv)], ["--wcs-ph", Math.floor(w * 1.4) + "px"]]) if (de.style.getPropertyValue(k) !== v) de.style.setProperty(k, v); } // hauteur écrite : Safari donne 0 à une case sans contenu dans le flux
    const h = siteHost("wcx-ps"), S = profSlots(), t = `<div class="pq">${S.map((k, i) => { const d = PRSD[k] || PRSD.v; return `<button data-a="psopen" data-long="psconf" data-i="${i}" class="${PRSO === i ? "on" : ""}" aria-expanded="${PRSO === i}" title="${esc(d.n)}"><b${d.big.length > 7 ? ' class="lg"' : ""}>${d.big}</b><span>${PSL[k] || esc(d.lbl)}</span></button>`; }).join("")}</div>${PRSO != null && !PRSC ? (([ti, h]) => `<div class="pqc psd"><h4>${ti}</h4>${h}<small>Appui long sur un bloc : changer la stat</small></div>`)(psDet(S[PRSO])) : ""}${PRSO != null && PRSC ? `<div class="pqc"><small>Afficher dans ce bloc</small><div class="row">${Object.keys(PRSD).map(k => `<button class="chip${S[PRSO] === k ? " on" : ""}" data-a="psset" data-v="${k}">${esc(PRSD[k].n)}</button>`).join("")}</div></div>` : ""}<a class="plien" href="/settings">${ico('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>')}<b>Réglages de WikiUI</b><i>›</i></a>${V ? `<div class="pvt"><b>Vitrines</b><div class="dens">${[1, 2, 3, 4].map(c => `<button class="${nv === c ? "on" : ""}" data-a="sitecols" data-k="profil" data-v="${c}" aria-label="${c} par ligne" aria-pressed="${nv === c}">${IC.dens(c)}</button>`).join("")}</div></div>` : ""}`;
    if (h.className !== "wcx-in wcx-ps") h.className = "wcx-in wcx-ps"; if (h._h !== t) { h._h = t; h.innerHTML = t; } if (h.parentNode !== P) P.appendChild(h);
    for (const x of P.querySelectorAll("h3")) { const el = !x.closest(".wcx-in") && x.closest('[class*="glow-"]'); if (el && P.contains(el)) try { siteDress(el, full, { big: tel && nv === 1 && !!el.closest('[data-wcs-t="vcs"]'), other: false, prof: true }); } catch (e) { const d = el.querySelector(":scope>.wcx-in"); if (d) d.remove(); el.removeAttribute("data-wcs-card"); } }
  }
  function profOff() { const h = SITEH.find(x => x._c === "wcx-ps"); if (!h || !h.isConnected) return; const P = h.parentNode; h.remove(); PRSO = PRSD = null; for (const x of P.querySelectorAll(".wcx-in:not(.wcx-tt)")) { delete x.parentNode._wcs; x.parentNode.removeAttribute("data-wcs-card"); x.remove(); } }
