  /* ---------- Réglages > Thèmes ---------- */
  const themeCount = th => { const k = (th.kw || []).map(kwRe).filter(Boolean); if (!k.length) return 0; let n = 0; for (const e of all()) { const x = cardText(e.card); if (k.some(r => r.test(x))) n++; } return n; };
  const themeCards = th => { const k = (th.kw || []).map(kwRe).filter(Boolean); return all().filter(e => { const x = cardText(e.card); return k.some(r => r.test(x)); }); };
  function themesHTML() {
    const TH = UI.themes || [];
    const am = UI.automode || "case";
    return `<p class="sm">Un thème range automatiquement toutes les cartes dont le titre ou la catégorie contient un de ses mots-clés, y compris les prochaines. Il sert au regroupement <b>Thème</b> et aux filtres. Gardé sur cet appareil.</p>
      <h5>Étiquettes auto à l'ouverture d'un paquet</h5><div class="row">${[["1", "Appliquer"], ["0", "Suggérer"]].map(([k, l]) => `<button class="chip${(UI.autoapply !== false) === (k === "1") ? " on" : ""}" data-a="autoapply" data-v="${k}">${l}</button>`).join("")}</div>
      <p class="sm">${UI.autoapply !== false ? "L'étiquette est posée quand tu passes à la carte suivante. Touche son bouton pour ne pas la poser. Les cartes passées avec <b>Encore N cartes</b> ne reçoivent rien." : "Rien n'est posé tout seul : touche son bouton pour poser l'étiquette proposée."} Dans la fiche d'une carte, elle est toujours seulement proposée.</p>
      <h5>Carte dans plusieurs thèmes à étiquette auto</h5><div class="row">${[["case", "Au cas par cas"], ["prio", "Priorité"], ["all", "Toutes"]].map(([k, l]) => `<button class="chip${am === k ? " on" : ""}" data-a="automode" data-v="${k}">${l}</button>`).join("")}</div>
      <p class="sm">${am === "case" ? "Une seule étiquette pré-cochée (celle du thème le plus haut dans la liste) ; touche une autre proposition pour la choisir à sa place." : am === "prio" ? "Seule l'étiquette du thème le plus haut dans la liste est retenue." : "Les étiquettes de tous les thèmes de la carte sont retenues ensemble."}${am !== "all" ? " Ordre de priorité : le numéro du thème." : ""}</p>
      <div class="tmg thl">${TH.map(t => `<div class="trow${THEDIT === t.id ? " ed" : ""}" style="--c:${esc(t.color || "#888")}"><i class="em" data-a="thedit" data-id="${t.id}">${esc(t.emo || "◆")}</i><span data-a="thedit" data-id="${t.id}">${esc(t.name)}</span><small>${themeCount(t)}</small></div>${THEDIT === t.id ? themeEditHTML(t) : ""}`).join("") || '<p class="sm">Aucun thème pour l\'instant.</p>'}</div>
      <div class="tnew"><input type="text" class="nth" data-c="nth" placeholder="Nouveau thème (ex. Football)" maxlength="40"><button class="btn" data-a="thnew">Créer</button></div>${amisHTML()}`;
  }
  let THDR = null; // emoji / nom en cours de saisie (gardés si autre chose redessine le panneau)
  /* cartes qui portent l'étiquette auto d'un thème sans en faire partie (ni d'un autre thème qui pose la même) */
  const thOut = t => { if (!t.auto) return []; const same = (UI.themes || []).filter(x => x.auto === t.auto); return all().filter(e => (e.tags || []).some(g => g.id === t.auto) && !themesOf(e.card).some(x => same.includes(x))); };
  function themeEditHTML(t, mots) { // mots : ceux de la carte affichée, proposés en premier, juste sous l'étiquette automatique (Gabriel, 29/12)
    const d = THDR && THDR.id === t.id ? THDR : t, i = (UI.themes || []).indexOf(t);
    const tags = allTagsUse().sort((a, b) => a.name.localeCompare(b.name, "fr"));
    return `<div class="tedit thed" style="--c:${esc(t.color || "#888")}"><div class="tedb">
      ${edTete("th", t.id, i, (UI.themes || []).length, d.emo || "", d.name, t.color, "Nom du thème", 40)}
      <h5>Étiquette automatique</h5>
      <div class="row thar"><select class="fsel thauto" aria-label="Étiquette du thème"><option value="">Aucune étiquette auto</option>${tags.map(x => `<option value="${x.id}" ${t.auto === x.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select><button class="btn ghost" data-a="thauto" data-id="${t.id}">Appliquer auto</button>${t.auto ? `<button class="btn dz" data-a="thautox" data-id="${t.id}">Retirer</button>` : ""}</div>
      <h5>Mots-clés · <b class="thn">${themeCount(t)}</b> carte${themeCount(t) > 1 ? "s" : ""}</h5>
      ${mots || ""}
      <div class="tnew"><input type="text" class="thkw" data-c="thkw" data-id="${t.id}" placeholder="Ajouter un mot-clé" maxlength="40"><button class="btn" data-a="thkwadd" data-id="${t.id}">Ajouter</button></div>
      <div class="row">${(t.kw || []).map((w, k) => `<button class="chip bw" data-a="thkwdel" data-id="${t.id}" data-k="${k}">${esc(kwNom(w))} ✕</button>`).join("") || '<span class="sm">Ajoute des mots : footballeur, stade, Coupe du monde…</span>'}</div>
      <p class="sm kwh">ⓘ Mots entiers, pluriel compris : <b>acteur</b> trouve <b>acteurs</b>, pas <b>tracteur</b>. Ajoute <b>*</b> à la fin pour un début de mot : <b>act*</b> trouve acteur, actrice, activiste.</p>
      ${t.auto && tagById(t.auto) ? (() => { const n = themeCards(t).filter(e => autoOk(e, t.auto)).length; return `<p class="sm"><b>${esc(tagById(t.auto).name)}</b> ${UI.autoapply !== false ? "est posée sur les nouvelles cartes du thème à l'ouverture d'un paquet, sauf si tu l'exclus" : "est proposée sur les nouvelles cartes du thème à l'ouverture d'un paquet"}.</p>${n ? `<div class="row"><button class="btn ghost" data-a="thapply" data-id="${t.id}">Appliquer aux ${n} carte${n > 1 ? "s" : ""} déjà en collection</button></div>` : ""}${(() => { const m = thOut(t).length; return m ? `<div class="row"><button class="btn dz" data-a="thclean" data-id="${t.id}">Retirer ${esc(tagById(t.auto).name)} des ${m} carte${m > 1 ? "s" : ""} hors thème</button></div>` : ""; })()}`; })() : ""}</div>
      <div class="tedf"><button class="ic dz" data-a="thdel" data-id="${t.id}" aria-label="Supprimer le thème" title="Supprimer le thème">${IC.trash}</button><span class="sp"></span><button class="ic sv" data-a="thsave" data-id="${t.id}" aria-label="Enregistrer" title="Enregistrer">${IC.disk}</button><button class="ic" data-a="thedit" data-id="" aria-label="Fermer" title="Fermer">${IC.x}</button></div></div>`;
  }
  function tagsMgmtHTML() {
    const mode = tordMode(), first = UI.tagfirst !== false;
    const list = tagOrder(allTagsUse(), null);
    const sel = TEDIT && list.find(t => t.id === TEDIT);
    return `<div class="tfix"><div class="tord1"><span>Ordre</span><select class="fsel tosel" data-c="tagord" aria-label="Ordre des étiquettes">${TORDS.map(([k, l]) => `<option value="${k}" ${mode === k ? "selected" : ""}>${l}</option>`).join("")}</select>
        <label class="ck"><input type="checkbox" data-c="tagfirst" ${first ? "checked" : ""}>Utilisés en tête</label></div>
      ${sel ? tagEditHTML(sel, list) : ""}</div>
      <div class="tmg fl${mode === "mine" ? " dd" : ""}">${list.map(t => { const [ic, lb] = tagFace(t.name); return `<span class="tpl${TEDIT === t.id ? " ed" : ""}" data-a="tedit" data-id="${t.id}" style="--c:${esc(t.color)}">${ic === "#" ? "" : `<i>${esc(ic)}</i>`}<span>${esc(lb)}</span><small>${t.n}</small></span>`; }).join("")}</div>
      <div class="tnew"><input type="text" class="ntag" data-c="ntag" placeholder="Nouvelle étiquette" maxlength="48"><button class="btn" data-a="newtag">Créer</button></div>
      ${(UI.themes || []).length ? `<div class="tnew"><select class="nthsel" aria-label="Créer une étiquette à partir d'un thème"><option value="">À partir d'un thème…</option>${themeOpts()}</select><button class="btn ghost" data-a="th2tag">Créer</button></div>` : ""}${rsvHTML()}`;
  }
  /* fond de la vue (habillage + couleurs) */
  const VBG = { "": ["Aucun", []], uni: ["Uni", ["#1D2B4A"]], rayures: ["Rayures", ["#F5B544", "#E8743B"]], nuit: ["Nuit étoilée", ["#1E1B2B", "#FFFFFF"]], degrade: ["Dégradé", ["#1D2B4A", "#5B2A4A"]], pois: ["Pois", ["#14121C", "#F5B544"]] };
  if (!load("nuit60v", false)) { let ch = false; for (const v of VIEWS) if (v.bg && v.bg.k === "nuit" && v.bg.c && /^#14121c$/i.test(v.bg.c[0] || "")) { v.bg.c[0] = VBG.nuit[1][0]; ch = true; } if (ch) store("views", VIEWS); store("nuit60v", true); } // 0.60 : même changement pour les vues déjà réglées
  function vbgStyle(bg) {
    if (!bg || !VBG[bg.k]) return "";
    const c = VBG[bg.k][1].map((d, i) => (bg.c && /^#[0-9a-f]{6}$/i.test(bg.c[i] || "") ? bg.c[i] : d)), [a, b] = c;
    const img = bg.k === "rayures" ? `repeating-linear-gradient(135deg,${a} 0 22px,${b} 22px 44px)`
      : bg.k === "nuit" ? `radial-gradient(1.2px 1.2px at 18px 24px,${b},transparent),radial-gradient(1px 1px at 70px 90px,${b},transparent),radial-gradient(1.6px 1.6px at 130px 40px,${b},transparent),radial-gradient(1px 1px at 160px 150px,${b},transparent),radial-gradient(1.3px 1.3px at 40px 140px,${b},transparent),radial-gradient(1px 1px at 110px 170px,${b}aa,transparent),radial-gradient(120% 80% at 50% 0%,${b}14,transparent)`
      : bg.k === "degrade" ? `linear-gradient(165deg,${a},${b})`
      : bg.k === "pois" ? `radial-gradient(${b} 2px,transparent 2.6px)` : `linear-gradient(${a},${a})`;
    const base = bg.k === "nuit" || bg.k === "pois" ? `,linear-gradient(${a},${a})` : ""; // la 1re couleur passe en calque d'image
    const size = bg.k === "nuit" ? "190px 190px,190px 190px,190px 190px,190px 190px,190px 190px,190px 190px,100% 100%,100% 100%" : bg.k === "pois" ? "22px 22px,100% 100%" : "auto";
    return `--vb:${a};background-color:#111316;background-image:${img}${base};background-size:${size}`; // couleur de fond sombre : c'est elle que Safari reprend autour de sa barre d'adresse
  }
  /* couleur de la barre de Safari : sombre tant que WikiUI est ouverte, rendue au site à la fermeture */
  let TCM = null, TCO;
  function themeColor(on) {
    if (on) { if (!TCM) { TCM = document.querySelector('meta[name="theme-color"]'); TCO = TCM ? TCM.getAttribute("content") : null; if (!TCM) { TCM = document.createElement("meta"); TCM.name = "theme-color"; TCM.dataset.wcx = "1"; document.head.appendChild(TCM); } } TCM.setAttribute("content", "#111316"); return; }
    if (!TCM) return; if (TCM.dataset.wcx) TCM.remove(); else if (TCO != null) TCM.setAttribute("content", TCO); TCM = null;
  }
  function vbgHTML(v) {
    const bg = v.bg || { k: "" }, cur0 = VBG[bg.k] ? bg.k : "", cols = VBG[cur0][1];
    return `<h4><i>${IC.img}</i>Fond de la vue</h4><div class="row">${Object.entries(VBG).map(([k, [l]]) => `<button class="chip vbgc${cur0 === k ? " on" : ""}" data-a="vbg" data-v="${k}" style="${k ? vbgStyle({ k }) + ";color:#F2EFE8;text-shadow:0 1px 3px #000" : ""}">${l}</button>`).join("")}</div>
      ${cols.length ? `<div class="row vbgcol">${cols.map((d, i) => { const c = (bg.c && bg.c[i]) || d; return `<label class="cp on" style="background:${esc(c)}" aria-label="Couleur ${i + 1}"><input type="color" data-c="vbgc" data-i="${i}" value="${esc(c)}"></label>`; }).join("")}<button class="chip" data-a="vbgreset">Couleurs d'origine</button></div>` : ""}`;
  }
  function interfaceHTML() {
    return `<h4>Main</h4><div class="row">${[["right", "Droitier"], ["left", "Gaucher"]].map(([k, l]) => `<button class="chip${(UI.hand || "right") === k ? " on" : ""}" data-a="hand" data-v="${k}">${l}</button>`).join("")}</div>
      <p class="sm">Gaucher : colonne d'étiquettes et boutons à gauche, barres du bas inversées.</p>
      <h4>Fiche carte</h4><p class="sm fnote">Elle se personnalise sur place : ouvre une carte, puis touche <i>${IC.edit}</i> en haut de la fiche.</p>`;
  }
  /* icônes des pilules de l'éditeur (0.76) */
  const SVGP = (p, w) => `<svg viewBox="0 0 24 24" width="${w || 15}" height="${w || 15}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const PI = { A: '<path d="M6 19 12 5l6 14M8.2 14h7.6"/>', W: '<path d="M4 6l4 12 4-9 4 9 4-12M3 11h18"/>', star: '<path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z"/>', dia: '<path d="M12 3l7 9-7 9-7-9z"/>', frame: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><rect x="8.5" y="6.5" width="7" height="11" rx="1"/>', l1: '<rect x="3" y="9" width="18" height="6" rx="3"/>', l2: '<rect x="3" y="4.5" width="18" height="6" rx="3"/><rect x="3" y="13.5" width="12" height="6" rx="3"/>', num: '<path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16"/>', all: '<path d="M12 2.8 19.5 5.5V11c0 5-3.3 8.6-7.5 10.2C7.8 19.6 4.5 16 4.5 11V5.5Z"/>', v1: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M5.5 17h13"/>', v2: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M5 12h14v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" fill="currentColor"/>', auto: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8.5 15.5l3.5-8 3.5 8M9.8 12.8h4.4"/>', cover: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 15l5-5 4 4 3-3 6 6"/>', contain: '<rect x="3" y="5" width="18" height="14" rx="2" stroke-dasharray="2 2.5"/><rect x="8" y="8.5" width="8" height="7" rx="1"/>', font: '<path d="M4 19 9 6l5 13M5.7 15h6.6M19 9v8M15 13h8"/>', q: '<path d="M12 2.5l2.4 1.8 3-.2.9 2.9 2.4 1.8-1 2.8 1 2.8-2.4 1.8-.9 2.9-3-.2L12 20.7l-2.4-1.8-3 .2-.9-2.9-2.4-1.8 1-2.8-1-2.8L5.7 7l.9-2.9 3 .2z"/><path d="M8.5 11.8l2.4 2.4 4.6-4.8"/>', v: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>' };
  const pil = (on, attr, ic, l, al) => `<button class="chip ip${on ? " on" : ""}" ${attr} aria-pressed="${!!on}"${al ? ` aria-label="${al}"` : ""}>${PI[ic] ? SVGP(PI[ic]) : ic || ""}${l ? `<span>${l}</span>` : ""}</button>`;
  const brow = (l, h) => `<div class="row brow"><span class="bl">${l}</span>${h}</div>`;
  const bdg = (k, v, ic, l, on, al) => pil(on, `data-a="dbdg" data-k="${k}" data-v="${v}"`, ic, l, al), dimg = (k, v, ic, l, on, al) => pil(on, `data-a="dimg" data-k="${k}" data-v="${v}"`, ic, l, al);
  const noir = (k, o) => `<button class="ck${o ? " on" : ""}" data-a="dbdg" data-k="${k}" data-v="t" aria-pressed="${!!o}"><i></i>Noir</button>`;
  let dTx = "titres"; const TXT = [["titres", "Titres"], ["textes", "Textes"], ["etiq", "Étiquettes"], ["stats", "Stats"]];
  /* Éléments et texte (0.76) : rareté, prix, favoris, couleurs, puis quatre onglets */
  function elemHTML() {
    const L = EL(), z = L[dSize], fc = L.big.favc, fcu = favPerso(fc), on = dSize === "mini" ? D.badges.mini : D.badges.big, fk = (v, ic, l) => pil(v ? favHas(z, v) : !z.fav, `data-a="favk" data-v="${v}"`, ic, l, v ? "" : "Aucun repère");
    const pol = (p, l, al) => `<label>${l}${dsel(p, Object.keys(FONTS).map(f => [f, f]), al)}</label>`, qv = (k, bk, ic) => { const m = bmode(z, k, on); return bdg(k, "off", EYEOFF, "", m === "off", "Masqué") + bdg(k, "icon", ic, "", m === "icon", "Icône") + bdg(k, "full", ic, "+ lettre", m === "full", "Icône et lettre") + noir(bk, z[bk]); };
    const sts = z.sts || "all", tst = k => z.tags && (z.tstyle || "line") === k, T = { titres: () => `<div class="duo">${pol("T.title", "Police", "Police du titre")}<label>Graisse${dsel("T.weight", [[500, "Medium"], [600, "Semi-gras"], [700, "Gras"], [800, "Extra-gras"], [900, "Black"]], "Graisse du titre", "n")}</label></div>
      <div class="duo"><div class="row">${dchip("T.upper", false, "Normal", "b")}${dchip("T.upper", true, "MAJUSCULES", "b")}</div><label class="btn ghost pol">${SVGP(PI.font)}${FONT ? "Changer…" : "Police perso…"}<input type="file" data-c="font" accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2" hidden></label></div>${FONT ? `<div class="row"><button class="chip" data-a="fontdel">Supprimer ${esc(FONT)}</button></div>` : ""}
      ${drng("Z.nsz", "Taille", 0.8, 2.2, 0.05)}${drng("Z.title", "Lignes", 1, 3, 1)}${drng("T.track", "Interlettrage", -0.05, 0.2, 0.01, "em")}`,
      textes: () => `<div class="duo">${pol("T.body", "Police", "Police du texte")}<span></span></div>${FONT ? `<div class="row"><button class="chip${UI.fontAll ? " on" : ""}" data-a="fontall">${esc(FONT)} aussi pour le texte</button></div>` : ""}${drng("Z.desc", "Lignes du résumé", 0, dSize === "big" ? TXTMAX : 3, 1)}${drng("Z.dlh", "Interlignage", 1, 1.7, 0.05)}`,
      etiq: () => `<div class="row">${pil(!z.tags, 'data-a="dset" data-p="Z.tags" data-v="false" data-t="b"', EYEOFF, "", "Masquées")}${[["dots", '<span class="eo dt3"><i></i><i></i><i></i></span>', "", "Pastilles"], ["icons", `<span class="eo">${IC.smile}</span>`, "", "Icônes"], ["line", "l1", "1 ligne"], ["all", "l2", "Toutes"]].map(([k, ic, l, al]) => pil(tst(k), `data-a="dtst" data-v="${k}"`, ic, l, al)).join("")}</div>${drng("Z.tag", "Taille", 0.4, 1.2, 0.05)}`,
      stats: () => brow("Stats", dimg("sts", "off", EYEOFF, "", sts === "off", "Masquées") + dimg("sts", "num", "num", "Chiffres", sts === "num") + dimg("sts", "all", "all", "Tout", sts === "all")) + brow("Qualité", qv("bq", "qbk", "q")) + brow("Popularité", qv("bv", "vbk", "v")) + `<div class="duo">${pol("T.num", "Police des chiffres", "Police des chiffres")}<span></span></div>${drng("Z.stat", "Taille", 0.7, 1.8, 0.05)}` };
    return brow("Rareté", bdg("rarb", "f", EYEOFF, "", z.rarb === false, "Masquée") + bdg("rarb", "t", "A", "Lettre", z.rarb !== false) + noir("rbk", z.rbk))
      + brow("Prix", bdg("price", "f", EYEOFF, "", z.price === false, "Masqué") + bdg("price", "t", "W", "Affiché", z.price !== false))
      + brow("Favoris", fk("", EYEOFF, "") + fk("star", "star", "Étoile") + fk("dia", "dia", "Losange") + fk("frame", "frame", "Cadre"))
      + (favHas(z, "frame") ? brow("", `<button class="chip cpr${!fcu ? " on" : ""}" data-a="favc0" aria-pressed="${!fcu}"><i style="background:${FAVGOLD}"></i>Doré</button><label class="chip cpr cpl${fcu ? " on" : ""}"><i style="background:${fcu ? nacre(fc) : "conic-gradient(#ff7a7a,#ffd36e,#8ff0a4,#7cc8ff,#c59bff,#ff7a7a)"}"></i>Ma couleur<input type="color" data-c="favc" value="${fcu ? fc : "#19b5a5"}" aria-label="Couleur du cadre des favoris"></label>`) : "")
      + `<div class="duo cou">${dcol2("F.ink", "Texte")}${dcol2("F.paper", "Fond")}</div><div class="tabs txt">${TXT.map(([v, l]) => `<button data-a="dtx" data-v="${v}" aria-pressed="${dTx === v}">${l}</button>`).join("")}</div>${T[dTx]()}`;
  }
  const PTABS = [["img", "Images"], ["elem", "Éléments et texte"], ["cadre", "Cadre"], ["fond", "Fond"], [FTAB, "Options"]];
  const SECI = { img: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M3 17l5.5-4.5 4 3 3-2.5 5.5 4"/>', elem: '<path d="M4 7V5h10v2M9 5v13M7 18h4M15 12h6M15 15.5h6M15 19h4"/>', cadre: PI.frame, fond: '<path d="M12 3s6.5 6.6 6.5 11.2A6.5 6.5 0 0 1 12 21a6.5 6.5 0 0 1-6.5-6.8C5.5 9.6 12 3 12 3z"/><path d="M9 14.5a3 3 0 0 0 3 3"/>', [FTAB]: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', dev: '<path d="M14.5 6.5a4 4 0 0 1 5-1l-2.6 2.6 1.9 1.9 2.6-2.6a4 4 0 0 1-5.4 4.9L8.5 19.8a2 2 0 0 1-2.9-2.9l7.5-7.5a4 4 0 0 1 1.4-2.9z"/>' };
  function cadreHTML() {
    const k = LK(dRar).cadre, arc = k.style === "arc";
    return `<h4>Préréglages</h4><div class="cpl12">${[[CADRE_PRE, CADRE_NOM, ""], [CADRE_ANC, CADRE_ANCN, "a"]].map(([L, N, p]) => Object.entries(L).reverse().map(([v, c]) => `<button class="chip cpr${same(k, c) ? " on" : ""}" data-a="dpref" data-k="cadre" data-v="${p + v}"><i style="background:${frameGrad(c)}"></i>${N[v]}</button>`).join("")).join("")}</div>
      <h4>Style</h4><div class="row">${Object.entries(RST).map(([v, l]) => dchip("R.style", v, l)).join("")}</div>
      <div class="cols">${k.style === "uni" ? dcol("R.mid", "Couleur") : dcol("R.dark", arc ? "Couleur 1" : "Sombre") + dcol("R.mid", arc ? "Couleur 2" : "Moyen") + dcol("R.light", arc ? "Couleur 3" : "Clair")}</div>${k.style === "uni" ? "" : drng("R.angle", "Angle", 0, 360, 5, "°")}${k.style === "meandres" ? drng("R.den", "Densité des méandres", 0, 5, 1) : ""}
      <h4>Brillance</h4><div class="row">${dchip("R.anim", true, "Animée", "b")}${dchip("R.anim", false, "Fixe", "b")}<span class="sp"></span><button class="chip${k.spark ? " on" : ""}" data-a="dset" data-p="R.spark" data-v="${!k.spark}" data-t="b">✦ Étincelles</button></div>${k.anim ? drng("R.speed", "Vitesse (s)", 1, 14, 0.5) : ""}${drng("R.halo", "Halo", 0, 1, 0.05)}`;
  }
  function fondHTML() {
    const F = EL().fond, m = matOf(F), px = v => `background:${v === "none" ? "" : texLayer({ tex: /^(rarete|courbes)$/.test(v) ? "points" : v, texO: v === "grain" ? .7 : 2, texS: 1, ink: "#F2EFE8" }) + ","}var(--w-bouton)`;
    return `<h4>Matériau</h4><div class="row mat">${Object.entries(MATN).map(([v, l]) => `<button class="chip cpr${m === v ? " on" : ""}" data-a="dmat" data-v="${v}" aria-pressed="${m === v}"><i style="background:${v === "papier" ? FOND_PRE.standard.paper : v === "verre" ? "linear-gradient(145deg,#8a93a0,#3b424c 55%,#6d7683)" : metalCSS(MATS[v].paper)}"></i>${l}</button>`).join("")}</div>${METAUX.has(m) ? "" : drng("F.alpha", "Opacité", 0, 1, 0.05)}${F.glass ? drng("F.blur", "Flou du verre", 0, 1, 0.05) : ""}
      <h4>Texture</h4><div class="row">${Object.entries(TEX).map(([v, l]) => `<button class="chip cpr${F.tex === v ? " on" : ""}" data-a="dset" data-p="F.tex" data-v="${v}" aria-pressed="${F.tex === v}">${v === "none" ? "" : v === "rarete" || v === "courbes" ? `<i class="sv">${SVGP('<path d="M2 8c4-5 7 4 11 0s6-2 9 0M2 14c4-5 7 4 11 0s6-2 9 0M2 20c4-5 7 4 11 0s6-2 9 0"/>', 13)}</i>` : `<i style="${esc(px(v))}"></i>`}${l}</button>`).join("")}</div>${F.tex === "none" ? "" : drng("F.texO", "Intensité", 0, 1, 0.05) + drng("F.texS", "Échelle", 0.4, 3, 0.1)}${F.tex === "rarete" ? `<p class="sm">Méandres prend la teinte du cadre de chaque rareté.</p>` : ""}
      <h4>Brillance</h4><div class="row">${Object.entries(SHI).map(([v, l]) => dchip("F.shine", v, l)).join("")}</div>${F.shine === "none" ? "" : `${F.shine === "paillettes" ? "" : drng("F.shO", "Intensité", 0, 1, 0.05)}<div class="row2">${dsel("F.blend", Object.entries(BLEND), "Mélange")}${dsel("F.anim", [[true, "Animée"], [false, "Fixe"]], "Animation", "b")}</div>`}
      <h4>Effet sur l'image</h4><div class="row">${dchip("F.img", false, "Image intacte", "b")}${dchip("F.img", true, "Appliquer à l'image", "b")}</div>${F.img ? drng("F.imgI", "Intensité", 0, 1, 0.05) : ""}`;
  }
  /* colonne des actions, à droite de l'aperçu : taille affichée, ★, puis en bas 💾 et ↺ (raretés : rarCol, à gauche) */
  const SZI = { big: '<rect x="5" y="2.5" width="14" height="19" rx="2.2"/><path d="M8.5 16h7M8.5 18.5h4.5"/>', mini: '<rect x="4" y="2.5" width="6.8" height="8.8" rx="1.4"/><rect x="13.2" y="2.5" width="6.8" height="8.8" rx="1.4"/><rect x="4" y="12.7" width="6.8" height="8.8" rx="1.4"/><rect x="13.2" y="12.7" width="6.8" height="8.8" rx="1.4"/>' };
  const RESI = '<path d="M4 4v5.5h5.5"/><path d="M4.6 9.5A8 8 0 1 1 4 13"/>';
  function sideHTML() {
    const m = dSize === "mini", d = dFin ? !!FDR[dFin] : !!DR[dRar], nm = dFin ? esc(finBy(dFin).nom) : RN[dRar];
    return `<div class="dside dacts"><button class="ic" data-a="dsize" data-v="${m ? "big" : "mini"}" aria-label="${m ? "Vignette affichée : passer à la grande carte" : "Grande carte affichée : passer à la vignette"}">${SVGI(SZI[dSize])}</button>
      <button class="ic${SFAV ? " fv" : ""}" data-a="dfav" aria-pressed="${SFAV}" aria-label="Aperçu en favori">${SVGI(`<path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z"${SFAV ? ' fill="currentColor"' : ""}/>`)}</button><span class="sp"></span>
      <button class="ic sv${d ? " on" : ""}" data-a="lksave" ${dFin ? "" : `data-long="lksaveall" `}aria-label="Enregistrer pour ${nm}${dFin ? "" : " (appui long : le titre ouvert, pour toutes les raretés)"}">${SVGI('<path d="M4 4h12.5L20 7.5V20H4z"/><path d="M8 4v5h7V4M7.5 20v-6h9v6"/>')}</button>
      <button class="ic" data-a="lkreset" data-long="lkresetall" aria-label="${(d ? "Annuler les modifs de " : "Apparence d'origine pour ") + nm}${dFin ? FINS[dFin] ? " (appui long : apparence d'origine)" : "" : " (appui long : toutes les raretés)"}">${SVGI(RESI)}</button></div>`;
  }
  /* colonne des raretés, à gauche de l'aperçu */
  const rarCol = () => `<div class="dside drars"><button class="chip${dFin === SHY ? " on" : ""}${FDR[SHY] ? " mod" : ""}" data-a="dfin" data-v="${SHY}" title="Légendaire shiny" aria-label="Légendaire shiny${FDR[SHY] ? ", modifs pas enregistrées" : ""}">L✦</button>${RAR.slice().reverse().map(r => `<button class="chip${dFin !== SHY && dRar === r ? " on" : ""}${DR[r] ? " mod" : ""}" data-a="drar" data-v="${r}" title="${RN[r]}"${DR[r] ? ` aria-label="${RN[r]}, modifs pas enregistrées"` : ""}>${r}</button>`).join("")}</div>`;
  /* rangée des styles (finitions) sous l'aperçu ; elle défile, ＋ reste au bout */
  const finRow = () => `<div class="dfins"><div class="dfs">${finsV().map(f => { const k = finFace(f); return `<button class="chip fro${k.c}${dFin === f.id ? " on" : ""}${FDR[f.id] ? " mod" : ""}" data-a="dfin" data-v="${f.id}"${FDR[f.id] ? ` aria-label="${esc(f.nom)}, modifs pas enregistrées"` : ""} aria-pressed="${dFin === f.id}">${k.h}</button>`; }).join("")}</div><button class="chip fro add" data-a="finnew" title="Nouveau style" aria-label="Nouveau style, à partir de l'aperçu">＋</button></div>`;
  const finVoir = () => { rowVoir(".dfs"); rowVoir(".cpl12"); }, rowVoir = q => { const r = root && root.querySelector(".ced " + q), c = r && r.querySelector(".chip.on"); if (c) { const a = c.offsetLeft - r.offsetLeft; if (a < r.scrollLeft + 20 || a + c.offsetWidth > r.scrollLeft + r.clientWidth - 20) r.scrollLeft = a - (r.clientWidth - c.offsetWidth) / 2; } }; // le style choisi reste en vue
  /* Options : nom, liens automatiques, priorité */
  function finTabHTML() {
    const V = finsV(), f = finBy(dFin), i = V.indexOf(f), F = FK(dFin), n = all().filter(e => finOf(e) === dFin).length, on = Object.keys(CS).filter(c => CS[c].fin === dFin).length;
    const tg = allTagsUse().sort((a, b) => a.name.localeCompare(b.name, "fr")), TH = UI.themes || [];
    const link = (k, L, nom, vide, choix) => `<h4>${nom}</h4>${f[k].length ? `<div class="row">${f[k].map(id => { const x = L.find(t => t.id === id); return `<button class="chip tagc on" style="${tcol(x && x.color)}" data-a="finunl" data-k="${k}" data-id="${esc(id)}" aria-label="Retirer le lien">${x ? esc((x.emo ? x.emo + " " : "") + x.name) : "introuvable"} ✕</button>`; }).join("")}</div>` : ""}
      ${L.length ? `<select class="fsel finl" data-c="finlk" data-k="${k}" aria-label="${choix}"><option value="">${choix}</option>${L.filter(t => !f[k].includes(t.id)).map(t => `<option value="${esc(t.id)}">${esc((t.emo ? t.emo + " " : "") + t.name)}</option>`).join("")}</select>` : `<p class="sm">${vide}</p>`}`;
    const own = [["Images", "img"], ["Éléments et texte", "elem"]].filter(([, t]) => ZTAB[t].some(k => (F.big && F.big[k] !== undefined) || (F.mini && F.mini[k] !== undefined)) || t === "elem" && F.typo).map(x => x[0]);
    return `<div class="tnew finn"><input type="text" class="finnom" data-c="finnom" value="${esc(f.nom)}" maxlength="24" aria-label="Nom de la finition">${FINS[dFin] ? "" : `<button class="ic dz" data-a="findel" aria-label="Supprimer la finition" title="Supprimer la finition">${IC.trash}</button>`}</div>
      <p class="sm"><b>${nf(n)}</b> carte${n > 1 ? "s" : ""} ${n > 1 ? "portent" : "porte"} cette finition${on ? `, dont ${nf(on)} choisie${on > 1 ? "s" : ""} une par une` : ""}.</p>
      ${link("tags", tg, "Étiquettes liées", "Aucune étiquette pour l'instant.", "Lier une étiquette…")}
      ${link("themes", TH, "Thèmes liés", "Aucun thème pour l'instant : crée-les dans Réglages > Thèmes.", "Lier un thème…")}
      <div class="row thpr"><span class="bl">Priorité n° ${i + 1} / ${V.length}</span><button class="chip" data-a="finmv" data-d="-1" ${i ? "" : "disabled"} aria-label="Plus prioritaire">↑</button><button class="chip" data-a="finmv" data-d="1" ${i < V.length - 1 ? "" : "disabled"} aria-label="Moins prioritaire">↓</button></div>
      <p class="sm">Une carte liée prend la finition d'office. Qui l'emporte : le choix fait dans la fiche, puis une étiquette, puis un thème, puis la rareté. Si plusieurs finitions conviennent, la plus prioritaire gagne.</p>
      <p class="sm">Réglé par cette finition : Fond${own.length ? ", " + own.join(", ") : ""}. Le reste suit la rareté de la carte ; le cadre la suit toujours.</p>`;
  }
  const edNote = () => dFin ? (dFin === SHY ? "" : "Style ") + finBy(dFin).nom + (dFin === SHY ? "" : " · " + dRar) + (FDR[dFin] ? ", pas enregistré" : "") : RN[dRar] + (DR[dRar] ? ", pas enregistré" : "");
  /* pendant qu'un curseur glisse, rien n'est redessiné : seuls la colonne et le mot d'état suivent */
  function edPatch() { const e = root && root.querySelector(".ced"); if (!e) return; const s = e.querySelector(".dacts"), r = e.querySelector(".drars"), n = e.querySelector(".ednote"), c = dFin && e.querySelector(".dfs .fro.on"); if (s) s.outerHTML = sideHTML(); if (r) r.outerHTML = rarCol(); if (n) n.textContent = edNote(); if (c) { const i = c.querySelector("i:not(.em)"); if (i) i.style.cssText = finPast(FK(dFin)); c.classList.toggle("mod", !!FDR[dFin]); } }
  function cardsHTML() {
    const e0 = sampleFor(dRar), e = { ...e0, starred: SFAV, is_shiny: dFin === SHY }, z = EL()[dSize]; if (dFin && !finBy(dFin)) dFin = "";
    const PT = PTABS.filter(t => t[0] === "cadre" ? !dFin : t[0] === FTAB ? dFin && dFin !== SHY : true);
    if (![...PT, ...DEV_TABS].some(t => t[0] === dTab)) dTab = ""; // aucun titre ouvert
    let body = "";
    if (dTab === "img") { const ft = z.fit || "auto", fm = ["auto", "half", "full"].includes(z.img) ? z.img : "auto", sc = String(z.scrim || "1");
      body = `<div class="cf"><div><h4>Cadrage</h4><div class="row">${[["auto", "Auto"], ["cover", "Remplit"], ["contain", "S'adapte"]].map(([k, l]) => dimg("fit", k, k, l, ft === k)).join("")}</div></div><div><h4>Format</h4><div class="row">${[["auto", "L'image remplit la place libre"], ["half", "Demi-carte"], ["full", "Full art"]].map(([k, al]) => dimg("img", k, FMI[k], "", fm === k, al)).join("")}</div></div></div>
      ${ft === "auto" ? `<p class="sm">L'image remplit le cadre, calée vers le haut. Un logo ou un blason à fond transparent reste entier.</p>` : brow("Calage", [["top", "Haut"], ["center", "Centre"], ["bottom", "Bas"]].map(([k, l]) => dimg("anc", k, "", l, (z.anc || "center") === k)).join(""))}
      ${brow("Voile full art", dimg("scrim", "0", EYEOFF, "", sc === "0", "Aucun voile") + dimg("scrim", "1", "v1", "Léger", sc === "1") + dimg("scrim", "2", "v2", "Fort", sc === "2"))}`; }
    if (dTab === "elem") body = elemHTML();
    if (dTab === "cadre") body = cadreHTML();
    if (dTab === FTAB) body = finTabHTML();
    if (dTab === "fond") body = fondHTML();
    if (!body && dTab && DEV) body = devTabBody();
    /* aperçu et styles fixes ; seuls les titres repliables défilent, un seul ouvert à la fois (l'appui long sur 💾 porte sur lui) */
    return `<div class="ced"><div class="edt"><h2>Cartes</h2><span class="ednote">${esc(edNote())}</span></div>
      <div class="dprev">${rarCol()}<div class="dbox"><div class="dcard${dSize === "mini" ? " small" : ""}">${card(e, dSize === "mini", dFin)}</div></div>${sideHTML()}</div>${finRow()}
      <div class="csecs">${[...PT, ...DEV_TABS].map(([v, l]) => `<div class="csec"><button class="sec${dTab === v ? " op" : ""}${v === "dev" ? " dv" : ""}" data-a="dtab" data-v="${v}" aria-expanded="${dTab === v}"><span><i class="si">${SVGP(SECI[v], 19)}</i>${l}</span>${IC.group}</button><div class="ctab"${dTab === v ? "" : " hidden"}>${dTab === v ? body : ""}</div></div>`).join("")}</div></div>`;
  }
  function playerDesignHTML() {
    return `<div class="design rg"><header class="hd"><button class="ic" data-a="dclose" aria-label="Fermer">${IC.x}</button><div class="tt"><b>Réglages</b><small>WikiUI</small></div></header>
      <div class="dbody">${rsec("tags", "Étiquettes", tagsMgmtHTML)}${rsec("themes", "Thèmes", themesHTML)}${rsec("ui", "Interface", interfaceHTML)}</div></div>`;
  }
