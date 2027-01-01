  /* ---------- rubriques de WikiUI dans la page Paramètres de WikiMasters (0.51) ----------
     SETH : notre bloc, en tête de la page (Étiquettes, Thèmes par mots-clés, synchro ; les cartes se règlent dans leur écran, 0.75). Une rubrique se déplie sur place (UI.rset, repliées au départ).
     Mêmes rubriques que le Profil de WikiUI, mêmes actions : $R(sélecteur) cherche dans ce bloc quand il est affiché, sinon dans #wcx.
     Sections du site : reconnues à leur aria-labelledby ; seul leur ordre change (CSS). Rien n'est déplacé dans la page. */
  let SETH = null; const SETS = { "preferences-heading": "pref", "sensitive-heading": "sens", "account-heading": "compte", "help-heading": "aide", "billing-heading": "boutique" };
  const setOn = () => !!(SETH && SETH.isConnected && !UI.open), $R = s => (setOn() && SETH.querySelector(s)) || root.querySelector(s);
  const setSecs = m => [...m.querySelectorAll("section[aria-labelledby]")].filter(x => SETS[x.getAttribute("aria-labelledby")]);
  function setMarks(m, h1) {
    try { sensLire(m.querySelector('section[aria-labelledby="sensitive-heading"]')); } catch (_) {}
    const S = setSecs(m), M = new Map([[h1, "h1"]]); let C = S[0].parentNode; while (C !== m && !S.every(x => C.contains(x))) C = C.parentNode;
    const env = new Set(); let un = true; for (const x of S) for (let p = x.parentNode; p !== C && un; p = p.parentNode) { env.add(p); if ([...p.children].some(y => !y.classList.contains("wcx-in") && !S.some(z => y.contains(z)))) un = false; } // blocs qui ne contiennent que des sections : sans effet sur l'ordre
    if (un) { M.set(C, "sets"); for (const p of env) M.set(p, "env"); let av = true; for (const x of C.children) { if (S.some(z => x.contains(z))) av = false; else if (!M.has(x) && !x.classList.contains("wcx-in")) M.set(x, av ? "avant" : "apres"); } } else C = S[0].parentNode;
    for (const x of S) { M.set(x, SETS[x.getAttribute("aria-labelledby")]); const t = wmTit(x); if (t) { M.set(t, "stit"); if (M.get(x) === "pref" && t.nextElementSibling && t.nextElementSibling.tagName === "P") M.set(t.nextElementSibling, "sphr"); } }
    for (const x of document.querySelectorAll("[data-wcs-t]")) if (!M.has(x)) x.removeAttribute("data-wcs-t"); for (const [x, v] of M) if (x.getAttribute("data-wcs-t") !== v) x.setAttribute("data-wcs-t", v);
    if (!SETH) SETH = siteHost("wcx-set"); if (!SETH.isConnected || SETH.parentNode !== C) { if (un) C.appendChild(SETH); else C.insertBefore(SETH, S[0]); if (!SETH.firstElementChild) setRender(); } // retiré par le site : remis tel quel, avec la saisie en cours
    wmMarks(S, C, un);
  }
  /* chapitres du site (0.77) : même menu repliable que le nôtre, en gris. WMO = chapitres ouverts (UI.wms, repliés au départ). Dans chaque section, une ligne à nous (.wcx-sr, dernier enfant, affichée en premier) ; le reste est caché en CSS tant que data-wcs-so manque. Le contenu n'est ni déplacé ni recréé */
  const WMK = ["pref", "sens", "compte", "aide", "boutique"], WMI = { pref: () => IC.sliders, sens: () => IC.eye, compte: () => IC.user, aide: () => IC.help, boutique: () => IC.bag }; let WMH = "";
  const wmTit = x => { const t = document.getElementById(x.getAttribute("aria-labelledby")); return t && x.contains(t) ? t : x.querySelector("h2,h3"); };
  function wmMarks(S, C, un) {
    const K = x => SETS[x.getAttribute("aria-labelledby")], W = siteHost("wcx-wm"), L = WMK.map(k => S.find(x => K(x) === k)).filter(Boolean);
    if (location.hash !== WMH) { WMH = location.hash; const h = WMH.length > 1 && document.getElementById(decodeURIComponent(WMH.slice(1))), x = h && S.find(y => y === h || y.contains(h)); if (x) UI.wms = Object.assign({}, UI.wms, { [K(x)]: true }); } // lien direct vers un chapitre : il s'ouvre
    if (W.className !== "wcx-in wcx-wm") W.className = "wcx-in wcx-wm"; if (!W.firstChild) W.innerHTML = "<h2>WikiMasters</h2>"; if (W.parentNode !== C) { if (un) C.appendChild(W); else C.insertBefore(W, S[0]); }
    for (const x of S) {
      const k = K(x), op = !!(UI.wms || {})[k], H = siteHost("wcx-sr-" + k), t = wmTit(x), h = `<button class="sec${op ? " op" : ""}" data-a="wmsec" data-v="${k}" aria-expanded="${op}"><span><i class="si">${WMI[k]()}</i>${esc(((t && t.textContent) || "").trim() || "Réglages")}</span>${IC.group}</button>`;
      if (H.className !== "wcx-in wcx-sr") H.className = "wcx-in wcx-sr"; if (H._h !== h) { H._h = h; H.innerHTML = h; } topAttr(x, "data-wcs-sr", un ? "" : "s"); topAttr(x, "data-wcs-so", op ? "" : null); topAttr(x, "data-wcs-sd", x === L[L.length - 1] ? "" : null); if (H.parentNode !== x) x.appendChild(H);
    }
  }
  function wmOff() { for (const h of SITEH) if (/^wcx-(wm|sr-)/.test(h._c)) h.remove(); for (const a of ["sr", "so", "sd"]) for (const x of document.querySelectorAll(`[data-wcs-${a}]`)) x.removeAttribute("data-wcs-" + a); WMH = ""; }
  function setOff() { if (!SETH || !SETH.isConnected) return; wmOff(); SETH.remove(); SETH.innerHTML = ""; TEDIT = THEDIT = null; edSync(); }
  function setRender() {
    if (!setOn() || !dbReady) return; edSync(); SETH.className = "wcx-in wcx-set" + (lefty() ? " lefty" : "");
    const t = document.createElement("div"); t.innerHTML = `<div class="design prof rg"><div class="dbody">${psyncHTML("", "WikiUI")}${rubsHTML()}</div></div>`;
    const o = SETH.firstElementChild; if (o) designPut(o, t.firstElementChild); else SETH.appendChild(t.firstElementChild);
  }
