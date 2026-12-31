  /* ---------- fenêtre « Mettre aux enchères » du site (0.63) ----------
     Structure relevée le 29/12 sur le téléphone de Gabriel. Rien n'est déplacé : rôles data-wcs-v sur les éléments du site, placés par une grille CSS ; − mise +, Annuler, Lancer et les durées restent les VRAIS boutons.
     Notre bloc (.wcx-ve, sans boîte propre) ajoute la carte, le commerce, l'info et « À lancer ». Un élément inconnu, une carte absente de WikiUI ou un ordinateur : fenêtre laissée telle quelle.
     VEND = { P : panneau, R : éléments reconnus, id : exemplaire, dep : commerce déplié } */
  let VEND = null;
  function vendLit() {
    const inp = [...document.querySelectorAll('input[aria-label="Mise de départ"]')].find(x => !root.contains(x) && ghVu(x)), P = inp && inp.closest(".sheet-panel"); if (!P) return null;
    const K = [...P.children].filter(x => !x.classList.contains("wcx-in")), B = (x, re) => [...x.querySelectorAll("button")].filter(b => re.test(b.textContent.trim()));
    const R = { inp, x: K.find(k => k.matches('button[aria-label="Fermer"]')), h: K.find(k => k.querySelector("h2") && /^Mettre aux ench/i.test(k.querySelector("h2").textContent.trim())), c: K.find(k => k.querySelector('[class*="glow-"]')), f: K.find(k => k.contains(inp)), a: K.find(k => B(k, /^Lancer l.ench/i).length === 1), g: K.find(k => !k.textContent.trim() && !k.querySelector("button,input") && k.tagName === "DIV") };
    if (!R.x || !R.h || !R.c || !R.f || !R.a || R.f.children.length !== 2 || R.a.children.length !== 2) return null;
    R.fr = inp.parentNode; const S = [...R.fr.children], bt = S.filter(k => k.tagName === "BUTTON"); [R.mo, R.pl] = bt; R.w = S.find(k => k !== inp && k.tagName !== "BUTTON"); R.mg = R.fr.parentNode; R.du = [...R.f.children].find(k => k !== R.mg);
    if (bt.length !== 2 || S.length > 4 || R.mg.parentNode !== R.f || !R.du) return null;
    R.dz = [...R.du.children].find(k => k.querySelector("button")); if (!R.dz || B(R.dz, /^\d+\s*(min|h)$/i).length !== R.dz.children.length) return null;
    R.la = B(R.a, /^Lancer l.ench/i)[0]; R.an = [...R.a.children].find(k => k !== R.la); if (!R.la || R.an.tagName !== "BUTTON" || !/^Annuler/i.test(R.an.textContent.trim())) return null;
    if (K.some(k => k.tagName !== "P" && ![R.x, R.h, R.c, R.f, R.a, R.g].includes(k))) return null; return { P, R, dep: false };
  }
  const vendOK = V => V && ["inp", "mo", "pl", "la", "an", "dz"].every(k => V.R[k].isConnected);
  function vendOff() {
    if (!VEND) return; const h = SITEH.find(x => x._c === "wcx-ve"); if (h) { h.remove(); h._h = null; }
    for (const x of document.querySelectorAll("[data-wcs-v]")) x.removeAttribute("data-wcs-v"); document.documentElement.removeAttribute("data-wcs-ve"); VEND = null; fabX();
  }
  function vendScan() {
    if (!root || !dbReady) return; if (UI.off || UI.open || innerWidth >= 500) return vendOff();
    if (!vendOK(VEND)) { const v = vendLit(), s = v && sellRead(), id = s && s.id; if (VEND && !(v && id)) return vendOff(); if (!v || !id) return; if (VEND && VEND.id === id) { v.dep = VEND.dep; v.att = VEND.att; } else v.att = 1; VEND = Object.assign(v, { id }); SELLW = s; }
    if (!document.getElementById("wcx-site")) siteStyle(); const { P, R, id, dep } = VEND, e = DB[id] || (ASIDE[id] || {}).e; if (!e) return vendOff();
    const set = (el, v) => { if (el && el.getAttribute("data-wcs-v") !== v) el.setAttribute("data-wcs-v", v); }, de = document.documentElement; de.toggleAttribute("data-wcs-ve", true); de.toggleAttribute("data-wcs-g", lefty());
    set(P, "panel" + (dep ? " dep" : "") + (VEND.att ? " att" : "")); set(P.parentNode, "ov"); set(R.g, "poignee"); for (const k of ["x", "h", "c", "w"]) set(R[k], "nul"); for (const k of ["f", "mg", "fr", "du", "a"]) set(R[k], "cont");
    for (const z of [R.mg, R.du]) for (const l of z.children) if (l.tagName === "LABEL") set(l, "nul");
    set(R.dz, "dz"); for (const b of R.dz.children) set(b, /bg-\[var\(--color-accent\)\]/.test(b.className) ? "du on" : "du"); set(R.mo, "mo"); set(R.pl, "pl"); set(R.inp, "inp"); set(R.an, "an"); set(R.la, "la");
    /* enchères en cours et limite : une seule info ; tout autre message du site reste affiché à sa place */
    const m = R.h.textContent.match(/(\d+)\s*\/\s*(\d+)/), M = [...P.children].filter(k => k.tagName === "P"), li = M.filter(k => /limite atteinte/i.test(k.textContent)), lim = !!li.length || !!m && +m[1] >= +m[2]; let msg = false;
    for (const k of M) { const n = li.includes(k) && m; set(k, n ? "nul" : "msg"); if (!n) msg = true; }
    const T = ficheMkt(e, { pm: true }), D = T.b.pdate.s, A = T.b.avg.s, G = T.b.got.s, ok = sellSame(), box = p => ico('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="' + p + '"/>', 22);
    const com = dep ? comHTML(e, T, { mkt: [] }).replace('data-a="info"', 'data-a="vinfo"') : `<button class="finfo n3" data-a="vinfo" aria-expanded="false"><span class="fl"><small>${D[0]}</small>${D[1]}</span><span class="fc av">${A[1]}<small>${A[0]} ▾</small></span><span class="fr"><small>${G[0]}</small>${G[1]}</span></button>`;
    const html = `<div class="vz"><div class="vcd">${card(e, false)}</div>${dep ? `<b class="vt">${esc(e.card.wikipedia_title)}</b>` : ""}</div><div class="vc">${com}</div>${m && !msg ? `<p class="vn${lim ? " lim" : ""}"><b>${m[1]} / ${m[2]}</b> enchère${+m[1] > 1 ? "s" : ""}${lim ? ", limite atteinte" : " en cours"}</p>` : msg ? "" : '<p class="vn"> </p>'}<i class="vi vw">W</i><i class="vi va">${IC.undo}</i><i class="vi vg${R.la.disabled ? " no" : ""}">${IC.gavel}</i><button class="vp${ok ? " ok" : ""}" data-a="prepadd" aria-pressed="${ok}" aria-label="${ok ? "Notée dans la liste À lancer, retirer" : "Noter dans la liste À lancer"}">${box(ok ? "M8.5 12l2.5 2.5 4.5-5" : "M12 8.5v7M8.5 12h7")}</button>`;
    const H = siteHost("wcx-ve"); if (H.className !== "wcx-in wcx-ve") H.className = "wcx-in wcx-ve"; if (H._h !== html) { H._h = html; const t = document.createElement("div"); t.className = H.className; t.innerHTML = html; morph(H, t); /* morph recopie aussi les attributs : sans cette classe, le bloc perdait tous ses styles (0.72) */ }
    if (H.parentNode !== P) { P.appendChild(H); fabX(); } if (VEND.att === 1) { VEND.att = 2; vendMontre(H); }
  }
  /* Ouverture sans saut (0.72, Gabriel, 31/12 : sur iPhone, la carte apparaissait un instant en texte brut). Le contenu reste caché (« att », règle de la feuille principale) tant que les styles de notre bloc ne sont pas appliqués, deux images de suite, et que l'image de la carte n'est pas chargée. 1,2 s au plus. */
  function vendMontre(H) {
    const t0 = performance.now(); let n = 0;
    const suite = () => {
      if (!VEND || !VEND.att) return; const c = H.isConnected && H.querySelector(".vcd"), z = H.querySelector(".vz"), ok = c && getComputedStyle(H).display === "contents" && getComputedStyle(z).display === "grid" && c.offsetWidth > 60 && [...c.querySelectorAll("img")].every(i => i.complete); n = ok ? n + 1 : 0;
      if (n < 2 && performance.now() - t0 < 1200) return document.hidden ? setTimeout(suite, 200) : requestAnimationFrame(suite);
      VEND.att = 0; try { vendScan(); } catch (e) { vendOff(); }
    }; requestAnimationFrame(suite);
  }
  /* habillée dans la même image que son ouverture : le site l'ajoute d'un bloc */
  const vendObs = () => new MutationObserver(M => { if (UI.off || UI.open || vendOK(VEND) || !M.some(m => [...m.addedNodes].some(x => x.nodeType === 1 && !x.closest("#wcx,.wcx-in"))) || !document.querySelector('input[aria-label="Mise de départ"]')) return; try { vendScan(); } catch (e) { vendOff(); } }).observe(document, { childList: true, subtree: true });
  /* Enchère acceptée par WikiMasters : retour direct à la Collection, sans le panneau « Enchère lancée » (Gabriel, 29/12). Le site ignore les gestes simulés : la page est donc RECHARGÉE, puis remise à la même hauteur.
     Sans dépendre de VEND (0.66.1) : réseau lent, le site redessine sa fenêtre pendant l'envoi et elle n'est plus reconnue. Rechargement seulement sur /collection et en page 1 ; partout ailleurs (paquet, page 2 ou plus, Marché), ghPose. */
  const VRET = "wcx:vendu", vendDefil = () => { const g = document.querySelector("main [data-wcs-card]"); return g && (topScroll(g.parentNode) || document.scrollingElement); };
  const vendPage = () => { const m = ((document.querySelector("main") || document.body).textContent.match(/Page\s+(\d+)\s*\/\s*\d+/) || [])[1]; return +m || 1; };
  function vendRetour(id) {
    if (UI.off || UI.open || innerWidth >= 500) return; const x = ASIDE[id], S = vendDefil(); if (!x) return;
    if (!/^\/collection(\/|$)/.test(location.pathname) || vendPage() !== 1) return ghPose(x); // page 2 ou plus : le site rouvrirait la 1re
    try { sessionStorage.setItem(VRET, JSON.stringify({ at: Date.now(), y: S ? S.scrollTop : 0, t: x.e.card.wikipedia_title, px: x.px || 0, fin: x.dur ? saleTime(x) : "" })); } catch (_) { return; }
    document.documentElement.setAttribute("data-wcs-vl", ""); const go = () => location.reload(); Promise.race([SAVEP ? idbSet("cards", DB) : Promise.resolve(), new Promise(r => setTimeout(r, 900))]).then(go, go);
  }
  /* Fenêtres masquées après une enchère (0.67, Gabriel, 30/12 : retrouver tout de suite le paquet, la page de la Collection ou le Marché). Recharger ferait perdre le paquet en cours, et le vrai « Fermer » ne peut pas être touché à sa place :
     les fenêtres du site (fiche et « Enchère lancée ») restent ouvertes pour lui, mais invisibles et sans prise au doigt (data-wcs-gh). Elles partent quand le site change de page ou de carte. Au moindre doute, elles réapparaissent : on retombe sur l'écran normal du site.
     GH = { O : fenêtres masquées, t : titre vendu, at, vu : « Enchère lancée » affichée } */
  let GH = null; const ghVu = x => !x.closest("[data-wcs-gh]"), ghLance = o => /^Enchère lancée/i.test(((o.querySelector("h2") || {}).textContent || "").trim()), ghFiche = o => !!o.querySelector('[role="tablist"][aria-label="Vue de la carte"]');
  const ghTitre = o => { const h = [...o.querySelectorAll("h2,h3")].find(x => !x.closest(".wcx-in")); return h ? h.textContent.trim() : ""; };
  const ghMontre = o => { if (!o || !GH) return; o.removeAttribute("data-wcs-gh"); GH.O = GH.O.filter(x => x !== o); if (!GH.O.length) ghFin(); };
  function ghFin() { if (!GH) return; for (const o of document.querySelectorAll("[data-wcs-gh]")) o.removeAttribute("data-wcs-gh"); document.documentElement.removeAttribute("data-wcs-gl"); GH = null; }
  function ghPose(x) {
    const O = [...document.querySelectorAll(".sheet-overlay")].filter(o => !root.contains(o)), m = document.querySelector("main"); if (!O.length || !m || m.closest("[inert]") || O.some(o => o.contains(m))) return; ghFin();
    GH = { O, t: x.e.card.wikipedia_title, at: Date.now(), vu: false }; for (const o of O) o.setAttribute("data-wcs-gh", "");
    if ([document.body, document.documentElement].some(b => b.style.overflow === "hidden" || b.style.overflowY === "hidden")) document.documentElement.setAttribute("data-wcs-gl", ""); // défilement de la page bloqué par la fenêtre
    if (getComputedStyle(m).pointerEvents === "none") return ghFin(); // page tenue inactive par le site : fenêtres laissées
    vendOff(); toast("🔒 " + mB("En vente") + "\n" + mB(GH.t) + (x.px ? " · " + mW(x.px) : "") + (x.dur ? "\n" + saleTime(x) : "")); siteScan(true); for (const t of [60, 200, 500]) setTimeout(() => { if (GH) siteScan(false); }, t);
  }
  function ghSuit() { // à chaque passage
    if (!GH) return; if (UI.off) return ghFin(); const age = Date.now() - GH.at; GH.O = GH.O.filter(o => o.isConnected);
    for (const o of document.querySelectorAll(".sheet-overlay")) if (!GH.vu && age < 6e3 && ghLance(o) && !GH.O.includes(o)) { o.setAttribute("data-wcs-gh", ""); GH.O.push(o); }
    if (GH.O.some(ghLance)) GH.vu = true; if (!GH.O.length) return age > 1500 || GH.vu ? ghFin() : undefined;
    if (!GH.vu && age > 5e3) return ghFin(); // l'écran attendu n'est jamais venu
    if (GH.vu) for (const o of [...GH.O]) if (GH && !ghLance(o) && !(ghFiche(o) && ghTitre(o) === GH.t)) ghMontre(o); // le site s'en sert pour autre chose
  }
  /* carte touchée dans la page : sa fiche doit s'ouvrir. Le site réutilise la fenêtre masquée, on la rend ; si ce n'est pas la bonne carte, tout est rendu. Même chose quand on remet en vente depuis cette fiche. */
  document.addEventListener("click", ev => {
    if (!GH || !ev.target.closest) return; const c = ev.target.closest("[data-wcs-card]"), b = ev.target.closest("button");
    if (c && ghVu(c) && !c.closest(".sheet-overlay") && !(b && c.contains(b))) { const h = [...c.querySelectorAll("h3")].find(x => !x.closest(".wcx-in")), t = h ? h.textContent.trim() : ""; setTimeout(() => { if (!GH) return; const F = GH.O.find(ghFiche); if (!F) return; if (ghTitre(F) === t) { ghMontre(F); siteScan(true); } else { ghFin(); siteScan(true); } }, 350); }
    else if (b && b.closest(".sheet-overlay") && /ench/i.test(b.textContent)) setTimeout(() => { if (GH) { ghFin(); siteScan(true); } }, 350);
  }, true);
  (() => {
    let v = null; try { v = JSON.parse(sessionStorage.getItem(VRET) || "null"); sessionStorage.removeItem(VRET); } catch (_) {} if (!v || Date.now() - v.at > 30e3) return;
    let stop = false; const fin = () => { stop = true; }; for (const n of ["touchstart", "wheel", "keydown"]) document.addEventListener(n, fin, { once: true, passive: true, capture: true });
    let n = 0, dit = false; const t = setInterval(() => { if (!dit && root) { dit = true; toast("🔒 " + mB("En vente") + "\n" + mB(v.t) + (v.px ? " · " + mW(v.px) : "") + (v.fin ? "\n" + v.fin : "")); } if (stop || ++n > 80) return clearInterval(t); if (!v.y) { if (dit) clearInterval(t); return; }
      const S = vendDefil(); if (S && S.scrollHeight - S.clientHeight >= v.y - 2) { S.scrollTop = v.y; clearInterval(t); } }, 100); // le doigt a priorité
  })();
  document.addEventListener("click", () => { for (const t of [40, 160, 400]) setTimeout(() => { try { vendScan(); } catch (e) { vendOff(); } }, t); }, true); // la fenêtre s'ouvre toujours sur un toucher : pas d'attente visible
