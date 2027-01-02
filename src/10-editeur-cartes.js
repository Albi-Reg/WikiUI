  /* ---------- panneau Design des cartes / mode développeur ---------- */
  /* chemins des réglages : Z.x taille affichée, T.x typo, F.x fond, R.x cadre (dans l'apparence de dRar, en brouillon) ; sinon réglage commun, enregistré tout de suite */
  const lkPart = (L, a) => a === "R" ? L.cadre : a === "F" ? L.fond : a === "T" ? L.typo : a === "Z" ? L[dSize] : null;
  let dFin = ""; // finition en cours de réglage ; vide = la rareté dRar
  const EL = () => mixLook(LK(dRar), dFin && FK(dFin)); // apparence complète affichée dans l'aperçu
  function getD(p) { const [a, b] = p.split("."), o = b && lkPart(EL(), a); if (o) return o[b]; if (b && D[a] && typeof D[a] === "object") return D[a][b]; return D[a]; }
  /* modifier l'apparence de la rareté affichée : toujours dans un brouillon ; revenu à l'identique, il disparaît */
  function edit(fn) {
    if (dFin) { // finition : on n'y garde que ce qui vient d'être changé, le reste continue de suivre la rareté
      const a = EL(), b = clone(a), f = finBy(dFin), F = clone(FDR[dFin] || f.look); fn(b);
      for (const z of ["big", "mini"]) for (const k of new Set([...Object.keys(a[z]), ...Object.keys(b[z])])) if (k !== "frame" && !same(a[z][k], b[z][k])) (F[z] = F[z] || {})[k] = b[z][k] === undefined ? false : b[z][k];
      for (const k of ["typo", "fond"]) if (!same(a[k], b[k])) F[k] = b[k];
      if (same(F, f.look)) delete FDR[dFin]; else { FDR[dFin] = F; DRN = true; }
      saveFDR(); applyDesignSoon(); edPatch(); return;
    }
    const L = DR[dRar] || clone(D.look[dRar]); fn(L);
    if (same(L, D.look[dRar])) delete DR[dRar]; else { DR[dRar] = L; DRN = true; }
    saveDR(); applyDesignSoon(); edPatch();
  }
  function dset(p, v, t) {
    if (t === "n") v = +v; else if (t === "b") v = v === true || v === "true";
    const [a, b] = p.split(".");
    if (b && "RFTZ".includes(a)) { edit(L => { lkPart(L, a)[b] = v; if (p === "Z.zoom" && v === 1) delete lkPart(L, a)[b]; if (a === "T") L.typo.preset = ""; }); return; }
    if (b && D[a] && typeof D[a] === "object") D[a][b] = v; else D[a] = v;
    saveDesign(); applyDesignSoon();
  }
  /* un réglage de l'éditeur ne redessine que l'éditeur, sur place (0.58.2) : ni les étiquettes, ni les thèmes, ni le reste de la page */
  const EDL = new Set(["dimg", "dset", "dtab", "dpref", "dtx", "dqk", "dmat", "favc0", "dsize", "drar", "dfin", "dbdg", "dtst", "dfav", "favk", "lksave", "lkreset"]);
  /* écran « Cartes » (0.75) : ouvert et quitté par le même bouton, à côté de ◈ ; la page du site reste dessous, au même endroit */
  const edCartes = () => !!(UI.open && designOpen === "cartes");
  function cartesVa(on) {
    if (on === edCartes()) return; if (on && (UI.open || !dbReady)) return;
    if (on) { const b = root.querySelector(".fabs").getBoundingClientRect().bottom; topVar(root, "--edy", Math.round(b + 10) + "px"); ficheId = null; sheet = null; SMP = {}; } else root.querySelector(".app").innerHTML = "";
    designOpen = on ? "cartes" : false; UI.open = on; render(); if (on) finVoir();
  }
  function edLeger(a) {
    if (!EDL.has(a) || !edOn) return false; const o = $R(".ced"); if (!o) return false; const t = document.createElement("div"); t.innerHTML = cardsHTML(); morph(o, t.firstElementChild);
    // un champ déjà touché garde sa propre valeur : on la remet à celle du réglage affiché
    for (const x of o.querySelectorAll("input[type=range],input[type=color],input.hex,select")) { const v = x.tagName === "SELECT" ? ([...x.options].find(y => y.hasAttribute("selected")) || {}).value : x.getAttribute("value"); if (v != null && x.value !== v) x.value = v; }
    if (/^(dfin|dtab|drar)$/.test(a)) finVoir(); if (a === "dtab" && dTab) { const s = o.querySelector(".csec .sec.op"), z = o.querySelector(".csecs"); if (s) z.scrollTop += s.getBoundingClientRect().top - z.getBoundingClientRect().top; } return true;
  }
  let DRN = false; // un brouillon a changé depuis l'ouverture de l'éditeur
  /* l'aperçu montre les brouillons tant que l'écran des cartes est ouvert ; ailleurs, les cartes gardent l'apparence enregistrée */
  function edSync() {
    const on = edCartes(); if (on === edOn) { if (DRET && edOu() !== DOU) applyDesign(); return; }
    edOn = on; const n = RAR.filter(r => DR[r]).reverse().concat(D.fins.filter(f => FDR[f.id]).map(f => f.nom)); if (n.length || DRET) applyDesign();
    if (!on && DRN && n.length) toast(`Affichage des cartes : modifs pas enregistrées (${n.map(esc).join(", ")})`);
    DRN = false;
  }
  /* 💾 : appui long = l'onglet affiché, copié dans toutes les raretés (jamais toute l'apparence : les cadres resteraient les mêmes partout) */
  const TABN = { img: "Images", elem: "Éléments et texte", cadre: "Cadre", fond: "Fond" }, FTAB = "fin"; // Options : seulement quand on règle un style
  const ZTAB = { img: ["img", "fit", "anc", "zoom", "bg", "scrim"], elem: ["title", "desc", "nsz", "stat", "tag", "dlh", "fav", "favc", "tags", "tstyle", "price", "rarb", "rbk", "bq", "qbk", "bv", "vbk", "sts"] };
  function copyTab(tab, from, to) {
    for (const z of ["big", "mini"]) for (const k of ZTAB[tab] || []) if (from[z][k] === undefined) delete to[z][k]; else to[z][k] = from[z][k];
    if (tab === "elem") { to.typo = clone(from.typo); to.fond.paper = from.fond.paper; to.fond.ink = from.fond.ink; }
    if (tab === "fond") to.fond = clone(from.fond); if (tab === "cadre") to.cadre = clone(from.cadre);
  }
  const drPrune = () => { for (const r of Object.keys(DR)) if (same(DR[r], D.look[r])) delete DR[r]; saveDR(); };
  function lkSave() { if (dFin) { if (!FDR[dFin]) return; finBy(dFin).look = FDR[dFin]; delete FDR[dFin]; saveDesign(); saveFDR(); applyDesign(); toast(`${dFin === SHY ? "Apparence" : "Finition"} ${mB(finBy(dFin).nom)} enregistrée`); return; } if (!DR[dRar]) return; D.look[dRar] = DR[dRar]; delete DR[dRar]; saveDesign(); saveDR(); applyDesign(); toast(`Apparence ${mB(RN[dRar])} enregistrée\n${nCart(all().filter(e => rarOf(e) === dRar).length)}`); }
  function lkSaveAll() {
    if (dFin) return; if (!TABN[dTab]) { toast("Ouvre d'abord un titre\nl'appui long le copie dans les 6 raretés"); return; }
    if (!confirm(`Appliquer ${TABN[dTab]} de ${dRar} (grande carte et vignette) aux 6 raretés ?${dTab === "cadre" ? "\nToutes les raretés auront le même cadre." : ""}`)) return;
    const src = clone(LK(dRar)); for (const r of RAR) { copyTab(dTab, src, D.look[r]); if (DR[r]) copyTab(dTab, src, DR[r]); }
    drPrune(); saveDesign(); applyDesign(); toast(`${TABN[dTab]} : même réglage pour les 6 raretés`);
  }
  function lkReset() {
    if (dFin) {
      const f = finBy(dFin), o = FINS[dFin] && finDef(dFin).look;
      if (FDR[dFin]) { if (!confirm(`Annuler les modifs pas enregistrées de cette finition ?\n\n${f.nom}`)) return; delete FDR[dFin]; saveFDR(); applyDesign(); toast(`Modifs annulées : ${mB(f.nom)}`); return; }
      if (!o) { toast("Rien à annuler : cette finition est enregistrée telle quelle"); return; }
      if (same(f.look, o)) { toast(`${mB(f.nom)} a déjà son apparence d'origine`); return; }
      if (!confirm(`Remettre cette finition à son apparence d'origine ?\n\n${f.nom}${dFin === SHY ? "" : "\n\nSes liens et son nom ne changent pas."}`)) return; f.look = o; saveDesign(); applyDesign(); toast(`${mB(f.nom)} : apparence d'origine remise`); return;
    }
    if (DR[dRar]) { if (!confirm(`Annuler les modifs pas enregistrées de ${dRar} ?`)) return; delete DR[dRar]; saveDR(); applyDesign(); toast(`Modifs annulées : ${mB(RN[dRar])}`); return; }
    if (same(D.look[dRar], defLook(dRar))) { toast(`${dRar} a déjà l'apparence WikiUI d'origine`); return; }
    if (!confirm(`Remettre ${dRar} à l'apparence WikiUI d'origine ?`)) return; D.look[dRar] = defLook(dRar); saveDesign(); applyDesign(); toast(`${mB(RN[dRar])} : apparence d'origine remise`);
  }
  function lkResetAll() {
    if (dFin) { // appui long sur un style : l'origine tout de suite, modifs comprises ; un style créé n'en a pas
      const f = finBy(dFin), o = FINS[dFin] && finDef(dFin).look; if (!o || same(f.look, o)) { lkReset(); return; }
      if (!confirm(`Remettre ce style à son apparence d'origine ?\n\n${f.nom}${dFin === SHY ? "" : "\n\nSes liens et son nom ne changent pas."}`)) return; delete FDR[dFin]; saveFDR(); f.look = o; saveDesign(); applyDesign(); toast(`${mB(f.nom)} : apparence d'origine remise`); return;
    }
    if (!confirm("Remettre les 6 raretés à l'apparence WikiUI d'origine ? Tes réglages d'affichage des cartes seront effacés.")) return;
    for (const r of RAR) D.look[r] = defLook(r); D.pre = {}; DR = {}; saveDR(); saveDesign(); applyDesign(); toast("Apparence WikiUI d'origine pour les 6 raretés");
  }
  /* nouvelle finition : copie complète de ce qui est affiché (tous les onglets sauf le cadre), à renommer et à lier dans l'onglet Finition */
  function finNew() {
    const L = clone(EL()), look = { fond: L.fond, typo: L.typo };
    const def = { img: "auto", fit: "auto", anc: "center", zoom: 1, bg: "", scrim: "1", favc: "", tstyle: "line", rbk: false, qbk: false, vbk: false, sts: "all" };
    for (const s of ["big", "mini"]) { const z = look[s] = {}, on = s === "mini" ? D.badges.mini : D.badges.big; for (const k of Object.values(ZTAB).flat()) { const v = L[s][k] !== undefined ? L[s][k] : k === "bq" || k === "bv" ? bmode(L[s], k, on) : def[k]; if (v !== undefined) z[k] = v; } }
    let n = 1; const nom = () => "Ma finition" + (n > 1 ? " " + n : ""); while (D.fins.some(f => f.nom === nom())) n++;
    const f = { id: "x" + Date.now().toString(36), nom: nom(), look: finLook(look), tags: [], themes: [] };
    D.fins.push(f); saveDesign(); dFin = f.id; dTab = FTAB; applyDesign(); setTimeout(finVoir); toast(`Finition créée : ${mB(f.nom)}\ndonne-lui un nom`);
  }
  function finDel(id) {
    const f = finBy(id); if (!f || FINS[id]) return; const L = Object.keys(CS).filter(c => CS[c].fin === id);
    if (!confirm(`Supprimer cette finition ?\n\n${f.nom}${L.length ? `\n\n${nCart(L.length)} l'ont choisie : elles reprennent l'apparence par défaut.` : ""}`)) return;
    for (const c of L) { delete CS[c].fin; if (!Object.keys(CS[c]).length) delete CS[c]; } saveCS();
    D.fins = D.fins.filter(x => x !== f); delete FDR[id]; saveFDR(); saveDesign(); dFin = ""; if (dTab === FTAB) dTab = "img"; applyDesign(); toast(`Finition ${mB(f.nom)} supprimée`);
  }
  /* pastille d'une finition, à ses couleurs */
  const finSw = F => { const t = F.fond.tex === "rarete" ? "" : texLayer(F.fond); return `background:${t ? t + "," : ""}${F.fond.alpha < 0.5 ? (lum(F.fond.ink) > 0.5 ? "#4B5563" : "#DCE3EA") : F.fond.alpha < 0.9 ? "linear-gradient(120deg,#FFC9E6,#CDE6FF,#D8FFD0,#FFF0C2)" : METAUX.has(matOf(F.fond)) ? metalCSS(F.fond.paper) : F.fond.paper};color:${F.fond.ink}`; };
  /* pilule d'un style (0.76) : ceux d'origine gardent le décor de leur ancien préréglage, même retouchés ; un style créé = son emoji, sinon une pastille au fond et à la texture du style */
  const finPast = F => { const f = F.fond, t = f.tex === "none" ? "" : texLayer({ ...f, tex: /^(rarete|courbes)$/.test(f.tex) ? "lignes" : f.tex, texO: f.tex === "grain" ? .7 : 2, texS: Math.min(1.2, f.texS) }); return finSw({ fond: { ...f, tex: "none" } }).replace(/^background:/, "background:" + (t ? t + "," : "")); };
  const finFace = f => { if (FINS[f.id]) return { c: " fp fp-" + f.id, h: esc(f.nom) }; const m = f.nom.match(EMO), n = m ? f.nom.replace(m[0], "").trim() : f.nom; return { c: "", h: (m ? `<i class="em">${m[0]}</i>` : `<i style="${esc(finPast(FK(f.id)))}"></i>`) + esc(n) }; };
  /* police perso : toutes les apparences qui l'utilisent suivent son réglage (ou reviennent à « Actuel » si elle est supprimée) */
  function fontLooks(to) { for (const L of [...Object.values(D.look), ...Object.values(DR), ...D.fins.map(f => f.look), ...Object.values(FDR)]) if (L.typo && L.typo.preset === "Ma police") L.typo = Object.assign({ preset: to }, TPRE[to]); saveDesign(); saveDR(); saveFDR(); applyDesign(); }
  let dRaf = 0;
  const applyDesignSoon = () => { if (dRaf) return; dRaf = requestAnimationFrame(() => { dRaf = 0; applyDesign(); }); };
  const dfmt = (v, st, p) => p === "Z.zoom" ? Math.round(v * 100) + " %" : p === "Z.desc" && +v >= TXTMAX ? "Tout" : (+v).toFixed(st < 0.1 ? 2 : st < 1 ? 1 : 0);
  const drng = (p, l, min, max, st, u) => `<label class="rng"><span>${l}</span><input type="range" min="${min}" max="${max}" step="${st}" value="${getD(p)}" data-dp="${p}" data-t="n"><b>${dfmt(getD(p), st, p)}${u || ""}</b></label>`;
  const dchip = (p, v, l, t, on) => `<button class="chip${(on != null ? on : String(getD(p)) === String(v)) ? " on" : ""}" data-a="dset" data-p="${p}" data-v="${v}" data-t="${t || ""}">${l}</button>`;
  const QUICK = ["#FFFFFF", "#FBFAF7", "#F2EDE2", "#E9C46A", "#D98C5C", "#B8BEC6", "#7CC8FF", "#8CF0B4", "#FF7EB6", "#1D2B4A", "#14121C", "#000000"];
  const dcol = (p, l) => `<div class="col"><input type="color" value="${getD(p)}" data-dp="${p}" aria-label="${l}"><span>${l}</span><input class="hex" value="${getD(p)}" data-hex="${p}" maxlength="7" autocapitalize="off" spellcheck="false" aria-label="${l} en hexadécimal"><div class="qk">${QUICK.map(c => `<button style="background:${c}" data-a="dset" data-p="${p}" data-v="${c}" aria-label="${c}"></button>`).join("")}</div></div>`;
  const QK6 = ["#FFFFFF", "#F2EDE2", "#E9C46A", "#D98C5C", "#7CC8FF", "#14121C"], QK12 = [...QK6, ...QUICK.filter(c => !QK6.includes(c))]; let dQk = ""; // couleur dont les teintes sont dépliées
  const dcol2 = (p, l) => `<div class="col2"><div><input type="color" value="${getD(p)}" data-dp="${p}" aria-label="${l}"><span>${l}</span><input class="hex" value="${getD(p)}" data-hex="${p}" maxlength="7" autocapitalize="off" spellcheck="false" aria-label="${l} en hexadécimal"></div><div class="qk">${(dQk === p ? QK12 : QK6).map(c => `<button style="background:${c}" data-a="dset" data-p="${p}" data-v="${c}" aria-label="${c}"></button>`).join("")}<button class="pl" data-a="dqk" data-v="${p}" aria-expanded="${dQk === p}" aria-label="${dQk === p ? "Moins" : "Plus"} de teintes">${dQk === p ? "−" : "＋"}</button></div></div>`;
  const dsel = (p, opts, l, t) => `<select class="dsel" data-dp="${p}" data-t="${t || ""}" aria-label="${l}">${opts.map(([v, x]) => `<option value="${esc(v)}" ${String(getD(p)) === String(v) ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>`;
  let SFAV = true; // aperçu avec ou sans favori (non enregistré)
  let SAMPLE = "real"; // carte d'exemple de l'aperçu (Développeur > Outils)
  const SAMPLES = [["real", "Vraie carte"], ["long", "Textes longs"], ["max", "Stats et prix max"], ["noimg", "Sans image"], ["short", "Minimale"]];
  const SVGI = p => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const FMI = { auto: SVGI('<rect x="5" y="3" width="14" height="18" rx="2"/><rect x="7.5" y="5.5" width="9" height="8" rx="1" fill="currentColor" stroke="none"/><path d="M8 16.5h8M8 18.5h5"/>'), half: SVGI('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M5 12h14V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z" fill="currentColor" stroke="none"/><path d="M8 15.5h8M8 18h5"/>'), full: SVGI('<rect x="5" y="3" width="14" height="18" rx="2" fill="currentColor"/><path d="M8 16.5h8M8 18.5h5" stroke="#111316"/>') };
  const FTI = { auto: SVGI('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8.5 15.5l3.5-8 3.5 8M9.8 12.8h4.4"/>'), cover: SVGI('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 15l5-5 4 4 3-3 6 6" /><circle cx="16" cy="9" r="1.5" fill="currentColor"/>'), contain: SVGI('<rect x="3" y="5" width="18" height="14" rx="2" stroke-dasharray="2 2.2"/><rect x="7" y="7.5" width="10" height="9" rx="1"/><path d="M7 14l3-3 2.5 2.5L17 9"/>') };
  const ANI = { top: "↑", center: "", bottom: "↓" };
  /* réglages de l'image sous une carte (0.79) : ⋯ déplie le panneau ; on essaie sur la carte, 💾 garde pour CETTE carte seulement, ↺ annule l'essai, sinon rend la carte à son style.
     Pour toute une rareté ou un style : l'écran des cartes > Images */
  const BGN = { flou: "Image floue", uni: "Couleur unie", non: "Transparent" };
  const imgVu = e => { const z = LKE(e).big, c = csOf(e.card.id) || {}, fit = c.fit || z.fit || "auto", bg = c.bg || z.bg || ""; return { img: [c.img, z.img].find(x => FMI[x]) || "auto", fit, anc: c.anc || z.anc || "center", zoom: +(c.zoom || z.zoom) || 1, bg: bg || (fit === "auto" && (+(c.zoom || z.zoom) || 1) >= 1 && imgAuto(e.card.image_url) ? "uni" : "flou"), bgc: bg === "uni" && c.bg === "uni" && c.bgc || "" }; };
  function imgMet(e, fn) { const id = e.card.id, z = LKE(e).big, o = IMR && IMR.id === id ? { ...IMR.o } : csImg(id); fn(o);
    if (o.img === (z.img || "auto")) delete o.img; if (o.fit === "auto") delete o.anc; if (o.fit && o.fit === (z.fit || "auto") && (o.fit === "auto" || o.anc === (z.anc || "center"))) { delete o.fit; delete o.anc; }
    if (o.zoom && o.zoom === (+z.zoom || 1)) delete o.zoom; if (o.bg && o.bg !== "uni" || !o.bg) delete o.bgc; if (o.bg && o.bg === z.bg && !o.bgc) delete o.bg;
    IMR = same(o, csImg(id)) ? null : { id, o }; }
  function imgGarde(id, o) { const c = { ...CS[id] }; for (const k of IMK) delete c[k]; Object.assign(c, o); if (Object.keys(c).length) CS[id] = c; else delete CS[id]; IMR = null; saveCS(); }
  function imgQuitte(id) { if (IMR && IMR.id !== id) { IMR = null; toast("Réglages de l'image pas enregistrés"); } } // carte quittée : l'essai est abandonné
  function ficheImg(a, d) {
    const e = ficheId ? DB[ficheId] || carteVue() : carteVue(); if (!e) return; const id = e.card.id, V = imgVu(e);
    if (a === "imo") IMO = !IMO;
    else if (a === "imsave") { if (!IMR) return; imgGarde(id, IMR.o); toast(`Image réglée : ${mCard(e)}`); }
    else if (a === "imreset") { if (IMR) IMR = null; else { imgGarde(id, {}); toast(`Comme son style : ${mCard(e)}`); } }
    else imgMet(e, o => {
      if (d.k === "img") o.img = d.v;
      if (d.k === "fit") { const A = ["center", "top", "bottom"]; o.anc = d.v !== "auto" && V.fit === d.v ? A[(A.indexOf(V.anc) + 1) % 3] : "center"; o.fit = d.v; } // retoucher le cadrage choisi : centre, haut, bas
      if (d.k === "zoom") o.zoom = Math.round(Math.min(1.5, Math.max(.7, V.zoom + +d.v)) * 10) / 10;
      if (d.k === "bg") o.bg = d.v;
      if (d.k === "bgc") { o.bg = "uni"; if (d.v) o.bgc = d.v; else delete o.bgc; } });
  }
  function ficheImgCtl(e) {
    const own = Object.keys(csImg(e.card.id)).length > 0, es = !!IMR;
    return `<button class="fic${own || es ? " own" : ""}" data-a="imo" aria-expanded="${IMO}" aria-label="Réglages de l'image">${SVGI('<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></g>')}</button>`
      + (IMO || es ? `<button class="fic ic${es ? " own" : ""}" data-a="imsave"${es ? "" : " disabled"} aria-label="Enregistrer pour cette carte">${IC.disk}</button><button class="fic ic" data-a="imreset"${es || own ? "" : " disabled"} aria-label="${es ? "Annuler l'essai" : "Comme son style"}">${IC.undo}</button>` : "");
  }
  function ficheImgPan(e) {
    if (!IMO || FED || !hasImg(e)) return ""; const V = imgVu(e), b = (k, v, h, al, on, c) => `<button class="${c || "ri"}${on ? " on" : ""}" data-a="im" data-k="${k}" data-v="${v}" aria-pressed="${!!on}" aria-label="${al}">${h}</button>`;
    const P = V.bg === "uni" ? palette(e.card.image_url) : null, pas = (v, h, off) => `<button class="rz" data-a="im" data-k="zoom" data-v="${v}"${off ? " disabled" : ""} aria-label="${v < 0 ? "Réduire" : "Agrandir"}">${h}</button>`;
    return `<div class="fri"><div>${[["auto", "L'image remplit la place libre"], ["half", "Demi-carte"], ["full", "Full art"]].map(([k, l]) => b("img", k, FMI[k], l, V.img === k)).join("")}</div>
      <div>${[["auto", "Cadrage auto"], ["cover", "Remplit"], ["contain", "S'adapte"]].map(([k, l]) => b("fit", k, FTI[k] + (k !== "auto" && V.fit === k && ANI[V.anc] ? `<b>${ANI[V.anc]}</b>` : ""), l + (k !== "auto" && V.fit === k ? { top: ", calé en haut", center: ", centré", bottom: ", calé en bas" }[V.anc] : ""), V.fit === k)).join("")}</div>
      <div>${pas(-.1, "−", V.zoom <= .7)}<span>${Math.round(V.zoom * 100)} %</span>${pas(.1, "+", V.zoom >= 1.5)}</div>
      <div>${Object.entries(BGN).map(([k, l]) => b("bg", k, `<i class="bg-${k}"${k === "uni" && (V.bgc || bordDe(e.card.image_url)) ? ` style="background:${V.bgc || bordDe(e.card.image_url)}"` : ""}></i>`, l, V.bg === k)).join("")}</div>
      ${P ? `<div class="rc">${b("bgc", "", `<i style="background:${P.b}"></i>Auto`, "Couleur des bords", !V.bgc, "ra")}${[...new Set([...P.l, ...(V.bgc ? [V.bgc] : [])])].map(c => b("bgc", c, `<i style="background:${c}"></i>`, "Fond " + c, V.bgc === c, "rp")).join("")}</div>` : ""}</div>`;
  }
  function sampleFor(r) {
    const b = sampleBase(r); if (SAMPLE === "real") return b;
    const tg = [{ id: "s1", name: "Exemple", color: "#38bdf8" }, { id: "s2", name: "Très longue étiquette 🎉", color: "#f472b6" }, { id: "s3", name: "Art", color: "#a3e635" }, { id: "s4", name: "Histoire", color: "#fb923c" }, { id: "s5", name: "Sciences 🔬", color: "#c084fc" }];
    const c = Object.assign({}, b.card, { id: "sample-" + SAMPLE });
    if (SAMPLE === "long") Object.assign(c, { wikipedia_title: "Liste des monuments historiques de la commune de Saint-Rémy-de-Provence (Bouches-du-Rhône)", category: "article de liste de Wikimédia consacré à un ensemble très étendu de bâtiments, d'objets et de lieux protégés au titre des monuments historiques" });
    if (SAMPLE === "max") Object.assign(c, { atk: 10000, def: 10000, q_score: 100, pageviews: 999999 });
    if (SAMPLE === "noimg") c.image_url = null;
    if (SAMPLE === "short") Object.assign(c, { wikipedia_title: "Ré", category: "" });
    return Object.assign({}, b, { id: "sample-" + SAMPLE, card: c, starred: SAMPLE !== "short", count: SAMPLE === "max" ? 3 : 1, tags: SAMPLE === "short" ? [] : SAMPLE === "long" ? tg : tg.slice(0, 2), _price: SAMPLE === "max" ? 12918 : SAMPLE === "short" ? 0 : 509 });
  }
  /* carte tirée au hasard dans la collection, une par rareté, gardée tant que le Profil reste ouvert ; de préférence avec image et prix connu */
  let SMP = {};
  function sampleBase(r) {
    const s = SMP[r] && DB[SMP[r]]; if (s && rarOf(s) === r) return s;
    const L = all().filter(e => rarOf(e) === r), I = L.filter(hasImg), P = I.filter(priceOf), G = P.length ? P : I.length ? I : L, x = G[Math.floor(Math.random() * G.length)];
    if (x) SMP[r] = x.id;
    return x || { id: "demo", count: 1, starred: true, tags: [{ id: "x", name: "Exemple", color: "#38bdf8" }], card: { id: "demo", atk: 8421, def: 6120, rarity: r, q_score: 64, pageviews: 12000, category: "exemple de catégorie", image_url: null, wikipedia_title: "Carte d'exemple" } };
  }
  function badgeDevHTML() {
    const cs = all().map(e => e.card), out = [];
    for (const [k, l, f, u] of [["q", "Qualité", c => c.q_score, ""], ["v", "Popularité (vues/mois)", c => c.pageviews, ""]]) {
      const xs = cs.map(f).filter(x => x != null).sort((a, b) => a - b), pc = q => xs.length ? xs[Math.min(xs.length - 1, Math.floor(xs.length * q))] : null;
      const cnt = {}; xs.forEach(x => { const t = tierOf(k, x); cnt[t] = (cnt[t] || 0) + 1; });
      out.push(`<div class="grp"><span>Badges · ${l}</span>
        <div class="bdist">${RAR.map((r, i) => `<div><i class="bdg bt-${r}">${IC[k]}<b>${r}</b></i><input type="number" inputmode="numeric" ${i ? `value="${D.badges[k][i - 1]}" data-bth="${k}.${i - 1}"` : 'value="0" disabled'} aria-label="Seuil ${RN[r]}"><small>${cnt[r] || 0} carte${(cnt[r] || 0) > 1 ? "s" : ""}${xs.length ? " · " + Math.round((cnt[r] || 0) / xs.length * 100) + " %" : ""}</small></div>`).join("")}</div>
        <p class="sm">Seuil = valeur minimale du palier. Ta collection (${xs.length} cartes) : médiane ${nf(pc(.5))} · 25 % sous ${nf(pc(.25))} · 75 % sous ${nf(pc(.75))} · 90 % sous ${nf(pc(.9))} · 97 % sous ${nf(pc(.97))} · max ${nf(xs[xs.length - 1])}.</p></div>`);
    }
    return out.join("") + `<div class="row"><button class="btn ghost" data-a="bdreset">Seuils d'origine</button></div>`;
  }
  /* panneau joueurs : réglages simples, le reste du design est fixé côté développeur */
