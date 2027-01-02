  /* ---------- chiffres du joueur, synchro et rubriques : communs au Profil du site (13-profil-site.js) et à Paramètres (13-parametres.js) ---------- */
  const SYNCI = () => syncing ? `<i class="los"></i>` : `<svg class="sy" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.5-5.8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M18 2.5v4h-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  /* stats proposées pour les 4 blocs du profil (choix dans les détails d'un bloc) */
  function pstatDefs(L, H, o) {
    const pct = n => o.tot ? Math.round(n / o.tot * 100) + " % de la collection" : "";
    let val = 0, nval = 0, fav = 0, tagged = 0; const by = {};
    for (const e of L) { const n = e.count || 1, p = priceOf(e); if (p && p.avg) { val += p.avg * n; nval++; } if (e.starred) fav++; if ((e.tags || []).length) tagged++; const r = rarOf(e); by[r] = (by[r] || 0) + n; }
    const nt = allTagsUse().length, extra = o.tot - o.uniq, STK = ico('<rect x="3" y="6" width="12" height="15" rx="2"/><path d="M8 6V4.5A1.5 1.5 0 0 1 9.5 3h9A1.5 1.5 0 0 1 20 4.5v12a1.5 1.5 0 0 1-1.5 1.5H15"/>');
    const D0 = {
      w: { n: "Wikibidous", ic: IC.price, big: o.a.balance != null ? nf(o.a.balance) : "—", lbl: "wikibidous", sub: o.mx != null ? `max ${nf(o.mx)} · moy. ${nf(o.avg)}` : "" },
      c: { n: "Cartes au total", ic: STK, big: nf(o.tot), lbl: "cartes au total", sub: `${nf(o.uniq)} uniques` },
      u: { n: "Cartes uniques", ic: STK, big: nf(o.uniq), lbl: "cartes uniques", sub: `sur ${nf(o.tot)} au total` },
      p: { n: "Paquets", ic: IC.recent, big: nf(o.packs), lbl: "paquets ouverts", sub: o.a.packsTotal != null ? "" : "comptés par la surcouche" },
      d: { n: "Cartes par jour", ic: IC.rarity, big: o.days ? (Math.round(o.tot / o.days * 10) / 10).toLocaleString("fr-FR") : "—", lbl: "cartes par jour", sub: o.days ? `sur ${nf(o.days)} jours` : "" },
      v: { n: "Valeur estimée", ic: IC.price, big: nf(Math.round(val)), lbl: "W de valeur estimée", sub: `${nf(nval)} cartes au prix connu` },
      f: { n: "Favoris", ic: IC.staro, big: nf(fav), lbl: "favoris", sub: pct(fav) },
      x: { n: "Doublons", ic: IC.pages, big: nf(extra), lbl: "exemplaires en trop", sub: `${nf(L.filter(e => (e.count || 1) > 1).length)} cartes ×2 et plus` },
      t: { n: "Étiquettes", ic: IC.tag, big: nf(nt), lbl: "étiquettes", sub: `${nf(tagged)} cartes étiquetées` }
    };
    for (const r of ["L", "UR", "SR", "R"]) D0["r" + r] = { n: "Cartes " + r, ic: IC.rarity, big: nf(by[r] || 0), lbl: `cartes ${RN[r].toLowerCase()}`, sub: pct(by[r] || 0) };
    return D0;
  }
  const psyncHTML = t => `<div class="psync">${t ? `<div class="seth"><h2>${t}</h2>` : ""}<span class="sm">${syncing ? `${syncing.full ? "Synchro complète" : "Synchro"}… page ${syncing.page} · ${syncing.n} cartes` : META.syncedAt ? "Collection synchronisée " + ago(META.syncedAt) : "Collection pas encore synchronisée"}</span>${t ? "</div>" : ""}<button class="ic psy" data-a="sync" data-long="fullsync" aria-label="Synchroniser (appui long : synchro complète)">${SYNCI()}</button></div>`;
  const rubsHTML = () => rsec("tags", "Étiquettes", tagsMgmtHTML) + rsec("themes", "Thèmes par mots-clés", themesHTML);
  function profChiffres() {
    const L = all(), tot = L.reduce((a, e) => a + (e.count || 1), 0), uniq = new Set(L.map(e => e.card.id)).size;
    const ts = L.map(e => Date.parse(e.obtained_at)).filter(x => x > 0), first = ts.length ? Math.min(...ts) : 0, days = first ? Math.max(1, Math.round((Date.now() - first) / 864e5)) : 0;
    const H = load("balh", []).map(x => x.b), a = ACC || {}, mx = H.length ? Math.max(...H) : null, avg = H.length ? Math.round(H.reduce((p, x) => p + x, 0) / H.length) : null;
    const packs = a.packsTotal ?? load("packsOpened", 0);
    return { L, H, tot, uniq, days, mx, avg, packs, a };
  }
  const designHTML = () => `<div class="design rg edc">${cardsHTML()}</div>`; // écran des cartes
  /* ===== onglets développeur de l'éditeur « Affichage des cartes » (retirés quand DEV = false) ===== */
  const DEV_TABS = DEV ? [["dev", "Outils"]] : [];
  function devTabBody() {
    let body = "";
    if (dTab === "dev") body = `<div class="grp"><span>Carte d'exemple de l'aperçu</span><div class="row">${SAMPLES.map(([k, l]) => `<button class="chip${SAMPLE === k ? " on" : ""}" data-a="dsample" data-v="${k}">${l}</button>`).join("")}</div><p class="sm">Pour tester les cas extrêmes ; s'applique à toutes les raretés de l'aperçu, rien n'est enregistré.</p></div>` + accHTML() + netHTML() + badgeDevHTML() + `<div class="grp"><span>CSS libre</span><textarea class="css" data-dp="css" spellcheck="false" placeholder="#wcx .cd.r-SR{--frame:linear-gradient(115deg,#8A5E12,#FFF4C8,#7A5210)}">${esc(D.css || "")}</textarea>
      <p class="sm">S'ajoute après tous les réglages. Classes : #wcx .cd (carte), .pp (intérieur), .r-C .r-PC .r-R .r-SR .r-UR .r-L (raretés, variable --frame), .f-r-C … .f-r-L (fond de la rareté), .f-standard .f-relief .f-negatif .f-poly .f-verre .f-letterpress .f-nuit (style propre à une carte), .nm (nom), .im (image), .sb (stats), .sh (calque de brillance), .cd.mini (vignettes).</p></div>
      <div class="grp"><span>Partager ce design</span><button class="btn dcopy" data-a="dcopy">Copier l'apparence de ${dRar}</button><div class="row"><button class="btn" data-a="dexport" data-v="file">Exporter wcx-design.json</button><button class="btn ghost" data-a="dexport" data-v="copy">Copier le code</button><button class="btn ghost" data-a="dimport">Importer…</button></div>
      <p class="sm">Envoie le fichier à Claude pour en faire le design par défaut de la prochaine version.</p><input class="dfile" type="file" accept="application/json,.json" hidden></div>
      <div class="row"><button class="btn danger" data-a="dreset">Revenir au design livré</button></div>`;
    return body;
  }
  function exportDesign(how) {
    const txt = JSON.stringify(D, null, 2);
    if (how === "copy") { (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast("Code du design copié"), () => prompt("Copie ce code :", txt)); return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "application/json" })); a.download = "wcx-design.json"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast("wcx-design.json exporté");
  }

