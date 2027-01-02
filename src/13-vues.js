  /* ---------- vues de WikiUI dans la Collection de WikiMasters (0.50) ----------
     UI.wv = { id : vue choisie, d : réglages pas encore enregistrés (ou null), g : groupe ouvert (ou null) } ; absent = Collection normale du site (pilule « Toutes »).
     Vue directe : quand la page /collection demande ses cartes (/api/my-collection et /stats), WikiUI répond avec celles de la vue, prises dans la copie synchronisée (DB), 50 par page. Le site les dessine lui-même :
     ce sont ses vraies cartes et ses vrais boutons. Seulement les cartes du joueur, seulement sur /collection, seulement avec une vue ; ✕ (UI.off) rend la page normale. Aucune requête n'est envoyée à la place.
     UI.wv.f = groupes repliés : cartes cachées tout de suite, et plus servies au chargement suivant (WVF = repliés au moment du chargement, pour que les pages ne bougent pas en cours de route).
     Choisir une vue recharge la page : le site redemande alors ses cartes tout seul. Recherche, rareté et étiquette du site s'appliquent par-dessus la vue ; le tri est celui de la vue.
     WVS = pages servies depuis le chargement ; WVE = exemplaire exact de chaque carte affichée ; WBACK = écran de WikiUI ouvert depuis cette page (panneau Affichage, file de prix), on y revient en le fermant. */
  let WVF = null;
  /* changer de vue sans recharger (essai, 0.68, accord de Gabriel, 31/12) : on demande à la navigation interne du site (Next.js, window.next.router) de quitter la Collection puis d'y revenir ; elle la reconstruit et redemande ses cartes, auxquelles wvFetch répond.
     Aucun geste simulé, aucune action de jeu. Pendant ce temps, un écran d'attente garde l'en-tête en place. Si une étape manque (navigation absente, page gardée en mémoire, pas de demande), rechargement classique, et pause avant le prochain essai (wcx:doux = { at, n } : 10 min, puis 1 h, puis 24 h ; oubliée au premier succès).
     0.71 (Gabriel, 31/12) : en-tête et Navbar restent à l'écran, inchangés (l'en-tête est une copie, la Navbar une copie figée, wvFige) ; le menu et la barre du haut du site ne sont jamais couverts. L'attente dure au moins WVMIN, et ne finit que si tout est en place : bonnes cartes, stables, premières images chargées.
     WVD = 0 au repos, 1 en train de quitter, 2 en train de revenir ; WVQ = dernière demande de cartes du site */
  let WVD = 0, WVQ = 0, WVA = 0; // WVA : dernière réponse du site lui-même (vue « Toutes »)
  const wvDur = () => { if (/^\/collection\/?$/.test(location.pathname)) location.reload(); else location.assign("/collection"); };
  const WVMIN = 1000, douxNon = () => { const x = load("doux", null); return !!(x && x.at) && Date.now() - x.at < Math.min(864e5, 6e5 * 6 ** (x.n - 1)); }, douxRate = () => { const x = load("doux", null); store("doux", { at: Date.now(), n: ((x && x.at && x.n) || 0) + 1 }); };
  /* pilule choisie allumée tout de suite, sans attendre les cartes */
  const wvMarque = h => { const id = UI.wv ? UI.wv.id : "tous"; for (const c of h.querySelectorAll('.views [data-a="wvset"],.views [data-a="prepgo"]')) c.classList.toggle("on", c.dataset.a === "prepgo" ? id === PREPV : c.dataset.id === id); };
  /* copie figée d'éléments du site, à la même place : styles calculés recopiés, dans un shadow root, donc insensible à ce que la page devient */
  const FIGP = "display position top right bottom left box-sizing width height min-width min-height padding-top padding-right padding-bottom padding-left margin-top margin-right margin-bottom margin-left flex-direction flex-wrap flex-grow flex-shrink flex-basis align-items align-content align-self justify-content justify-items justify-self grid-template-columns grid-template-rows row-gap column-gap order overflow-x overflow-y opacity visibility z-index color background-color background-image background-position background-size background-repeat border-top-width border-right-width border-bottom-width border-left-width border-top-style border-right-style border-bottom-style border-left-style border-top-color border-right-color border-bottom-color border-left-color border-top-left-radius border-top-right-radius border-bottom-right-radius border-bottom-left-radius box-shadow font-family font-size font-weight font-style line-height letter-spacing text-align text-transform white-space text-overflow transform transform-origin clip-path mask-image mask-position mask-size mask-repeat -webkit-mask-image -webkit-mask-position -webkit-mask-size -webkit-mask-repeat -webkit-backdrop-filter backdrop-filter filter fill stroke stroke-width stroke-linecap stroke-linejoin".split(" ");
  function wvFige(L) {
    const H = document.createElement("div"), R = H.attachShadow({ mode: "open" }), sty = (e, c) => { let t = ""; for (const k of FIGP) { const v = c.getPropertyValue(k); if (v) t += k + ":" + v + ";"; } e.style.cssText = t + "transition:none;animation:none"; };
    const psd = (x, q, par) => { const c = getComputedStyle(x, q), k = c.content; if (!k || k === "none" || k === "normal" || c.display === "none") return; const s = document.createElement("span"); sty(s, c); s.textContent = k.replace(/attr\(([\w-]+)\)/g, (_, a) => '"' + (x.getAttribute(a) || "") + '"').replace(/^"|"$/g, ""); par.appendChild(s); };
    const cop = x => {
      const c = getComputedStyle(x); if (c.display === "none") return null; if (x.namespaceURI === "http://www.w3.org/2000/svg") { const s = x.cloneNode(true); sty(s, c); return s; }
      const d = document.createElement("div"); sty(d, c);
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(x.tagName)) { const vide = x.tagName === "INPUT" && !x.value; d.textContent = x.tagName === "SELECT" ? (x.selectedOptions[0] || {}).text || "" : x.value || x.placeholder || ""; d.style.display = "block"; d.style.overflow = "hidden"; d.style.whiteSpace = "nowrap"; d.style.lineHeight = x.clientHeight + "px"; if (vide) { const q = getComputedStyle(x, "::placeholder"); d.style.color = q.color; d.style.fontSize = q.fontSize; } return d; }
      psd(x, "::before", d); for (const n of x.childNodes) { if (n.nodeType === 3) d.appendChild(document.createTextNode(n.nodeValue)); else if (n.nodeType === 1) { const y = cop(n); if (y) d.appendChild(y); } } psd(x, "::after", d); return d;
    };
    for (const x of L) { if (!x || !x.isConnected) continue; try { for (const a of x.getAnimations({ subtree: true })) try { a.finish(); } catch (e) {} } catch (e) {} const r = x.getBoundingClientRect(); if (!r.width || !r.height) continue; const d = cop(x); if (!d) continue; d.style.cssText += `;position:fixed;left:${r.left}px;top:${r.top}px;right:auto;bottom:auto;width:${r.width}px;height:${r.height}px;min-width:0;min-height:0;box-sizing:border-box;margin:0;transform:none`; R.appendChild(d); }
    return H;
  }
  async function wvDoux() {
    if (WVD) return; const R = window.next && window.next.router, main = document.querySelector("main"), old = (DOCK && DOCK.P) || (main && main.firstElementChild); if (!R || typeof R.replace !== "function" || !old || LARG >= 500 || douxNon()) return wvDur(); const t0 = performance.now(), avait = !!DOCK;
    const att = async (f, ms) => { for (const t = performance.now(); performance.now() - t < ms;) { if (f()) return true; await new Promise(r => setTimeout(r, 30)); } return false; };
    const V = document.querySelector(".wcx-vw"), C = hote(); C.className = "wcx-in wcx-tr"; C.innerHTML = '<i class="los"></i>'; if (V) { const r = V.getBoundingClientRect(), k = V.cloneNode(true); k.style.cssText = `position:absolute;inset:0 0 auto;height:${Math.round(r.bottom)}px;margin:0;box-sizing:border-box;padding-top:${getComputedStyle(V).paddingTop}`; k.classList.remove("att"); k.classList.add("fig"); wvMarque(k); C.prepend(k); const a = V.querySelector(".views"), b = k.querySelector(".views"); document.body.appendChild(C); if (a && b) b.scrollLeft = a.scrollLeft; } else document.body.appendChild(C);
    const bg = vbgStyle((wvView() || {}).bg); if (bg) C.style.cssText = bg; try { if (DOCK) { const F = wvFige([DOCK.D, document.querySelector('[data-wcs-pp="bas"]'), document.querySelector('main [data-wcs-d="sel"]')]); F.className = "fige"; C.appendChild(F); } } catch (e) {}
    const fin = () => { WVD = 0; document.documentElement.removeAttribute("data-wcs-vr"); for (const h of WVH) h.classList.remove("att"); C.classList.add("fin"); setTimeout(() => C.remove(), 180); };
    try {
      WVD = 1; WVS = []; WVF = null; WVC = null; WVE = null; WVT = 0; R.replace("/pulls"); if (!await att(() => !old.isConnected && !/^\/collection/.test(location.pathname), 3000)) throw 0;
      WVD = 2; const t = Date.now(); WVQ = 0; R.replace("/collection"); if (!await att(() => WVQ >= t && /^\/collection/.test(location.pathname), 4000)) throw 0;
      // le site peut remontrer un instant ses anciennes cartes (0.68.1) : on attend celles qu'on vient de servir, ou sa propre réponse pour « Toutes »
      const v = !!wvOn(), vues = () => [...document.querySelectorAll("main [data-wcs-card]")].filter(x => x.querySelector(":scope>.wcx-in")), tit = x => { const h = [...x.querySelectorAll("h3")].find(y => !y.closest(".wcx-in")); return h ? h.textContent.trim() : ""; };
      const bon = () => { const E = vues(); return v ? !!WVS.length && (WVS[0].t.length ? E.length === WVS[0].t.length && E.every((x, i) => tit(x) === WVS[0].t[i]) : !E.length) : WVA >= t && E.length > 0; };
      // prêt = bonnes cartes depuis 150 ms, en-tête et Navbar revenus, images visibles chargées (2 s au plus pour ces deux points)
      let s = 0; const pret = () => { const h = WVH.find(x => x._c === "wcx-vw"); return (!V || h && h.isConnected) && (!avait || DOCK && DOCK.D.isConnected) && vues().every(x => { const r = x.getBoundingClientRect(); return r.top > innerHeight || [...x.querySelectorAll(":scope>.wcx-in img")].every(i => i.complete); }); };
      WCSdirty = true; if (!await att(() => { const n = performance.now(); s = bon() ? s || n : 0; return s && n - s >= 150 && n - t0 >= WVMIN && (pret() || n - s > 2000); }, 7000)) throw 0;
      siteScan(true); { const a = C.querySelector(".views"), h = WVH.find(x => x._c === "wcx-vw"), b = h && h.querySelector(".views"); if (a && b) b.scrollLeft = a.scrollLeft; } await new Promise(r => setTimeout(r, 50)); try { localStorage.removeItem(K + "doux"); } catch (e) {} fin();
      // filet : si la page se vide ou si les cartes restent masquées juste après, rechargement classique, et pause avant le prochain essai
      const n = v ? WVS[0].t.length : 1; if (n) (async () => { let mal = 0; for (let i = 0; i < 12; i++) { await new Promise(r => setTimeout(r, 250)); if (WVD || UI.off || UI.open || !/^\/collection/.test(location.pathname)) return; const x = document.querySelector("main [data-wcs-card]"); mal = x && x.offsetHeight && getComputedStyle(x).visibility === "visible" ? 0 : mal + 1; if (mal >= 3) { douxRate(); return wvDur(); } } })();
      return true;
    } catch (_) { douxRate(); wvDur(); }
  }
  const WVPERS = [50, 100, 200], wvPer = () => WVPERS.includes(UI.wvper) ? UI.wvper : 100; let WVS = [], WVE = null, WVP = load("wvpend", []), WVT = 0;
  const wvLarge = () => LARG >= 500, wvPage = () => !UI.off && (WVD === 2 || /^\/collection\/?$/.test(location.pathname));
  /* la vue à montrer, ou null (Collection normale) */
  function wvView(w) { w = w || UI.wv; if (!w) return null; if (w.id === PREPV) return Object.keys(PREP).length || WVS.length ? { id: PREPV, name: "À lancer", group: "none", cols: (UI.site || {}).collection || 4 } : null; /* vidée pendant la visite : gardée jusqu'au rechargement */ const s = VIEWS.find(x => x.id === w.id); return !s || (s.id === "tous" && !w.d) ? null : w.d ? Object.assign({}, w.d, { id: s.id, name: s.name, icon: s.icon, disp: s.disp }) : s; }
  const wvOn = () => wvPage() ? wvView() : null;
  /* cartes de la vue, dans l'ordre ; groupes à la suite, une carte présente dans plusieurs groupes n'y est qu'une fois (le site n'accepte pas deux fois la même) */
  function wvCalc() {
    const v = wvOn(); if (!v) return null; if (!WVF) WVF = (UI.wv.f || []).slice(); const key = JSON.stringify([UI.wv.id, UI.wv.g, v, WVF]); if (WVC && WVC.key === key) return WVC;
    const L = v.id === PREPV ? preps().map(([id]) => prepE(id)) : listFor(Object.assign({}, v, { q: "" })), D2 = LASTDUP, G = v.group && v.group !== "none" ? groupsFor(v, L) : null, g = G && UI.wv.g != null ? G.find(x => x[2] === UI.wv.g) : null, lab = new Map(), out = [], ST = [];
    const pl = G && !g && G.some(x => !WVF.includes(x[2])) ? WVF : []; // tout replié : on sert tout, caché dans la page
    if (g) { out.push(...g[1]); ST.push([g, 0]); for (const e of g[1]) lab.set(e.id, g[2]); } else if (G) { for (const x of G) { ST.push([x, out.length]); if (!pl.includes(x[2])) for (const e of x[1]) if (!lab.has(e.id)) { lab.set(e.id, x[2]); out.push(e); } } } else out.push(...L);
    return WVC = { key, v, L: out, n: L.length, G, g: g ? g[2] : null, lab, ST, pl, dup: D2 };
  }
  function wvFilter(C, q) {
    const R = (q.get("rarity") || "").split(",").filter(Boolean), T = q.get("tag_id"), s = (q.get("q") || "").trim().toLowerCase();
    const B = C.L.filter(e => (!T || (e.tags || []).some(t => t.id === T)) && (!s || (e.card.wikipedia_title + " " + (e.card.category || "")).toLowerCase().includes(s)));
    return [B, R.length ? B.filter(e => R.includes(rarOf(e))) : B];
  }
  const wvTag = t => { const x = TAGS.find(y => y.id === t.id) || t; return { id: t.id, user_id: x.user_id || uid(), name: t.name, color: t.color, created_at: x.created_at || "2026-01-01T00:00:00+00:00" }; };
  const wvEntry = e => Object.assign({ id: e.id, card: Object.assign({}, e.card, { rarity: rarOf(e), lang: (String(e.card.wikipedia_url || "").match(/\/\/(\w+)\.wikipedia/) || [0, "fr"])[1], created_at: e.obtained_at }), tags: (e.tags || []).map(wvTag), count: e.count || 1, card_id: e.card.id, starred: !!e.starred, user_id: e.user_id || uid(), is_shiny: !!e.is_shiny, obtained_at: e.obtained_at }, e.snapshot_rarity ? { snapshot_rarity: e.snapshot_rarity } : {});
  /* Collection du site ouverte : copie mise à jour une fois par chargement */
  function wvSync() { if (WVT) return; WVT = Date.now(); if (!all().length) setTimeout(() => sync(true), 3000); else if (saleDue() || Date.now() - (META.syncedAt || 0) > 15 * 60e3) setTimeout(() => sync(false), 3000); }
  /* appelé par notre window.fetch ; null = la demande part normalement */
  function wvFetch(url, input, init) {
    const m = url.match(/^(?:https?:\/\/[^/]+)?\/api\/my-collection(\/stats)?(?:\?|$)/); if (!m || String((init && init.method) || (input && input.method) || "GET").toUpperCase() !== "GET") return null; if (!m[1]) WVQ = Date.now(); if (!wvOn()) return xvFetch(m, url, input, init);
    const q = new URL(url, location.href).searchParams; if (q.get("owned_by") || q.get("wishlisted_by")) return null;
    const sg = (init && init.signal) || (input && typeof input === "object" && input.signal) || null;
    return (async () => {
      for (let i = 0; !dbReady && i < 300; i++) await new Promise(r => setTimeout(r, 50)); // 15 s : une collection de plus de 10 000 cartes peut être longue à lire
      if (sg && sg.aborted) throw new DOMException("Aborted", "AbortError");
      const C = dbReady && all().length ? wvCalc() : null; if (!C) return nativeFetch(input, init);
      const [B, L] = wvFilter(C, q); let j;
      const per = wvPer(); if (m[1]) { const c = {}; for (const e of B) { const r = rarOf(e); c[r] = (c[r] || 0) + 1; } j = { total: Math.ceil(L.length / per) * 50 - (L.length % per && L.length <= 50 ? 50 - L.length : 0), totalUnique: new Set(L.map(e => e.card.id)).size, rarityCounts: c, tagOptions: allTags().map(t => Object.assign(wvTag(t), { cardCount: t.n })) }; }
      else {
        const pg = Math.max(0, +q.get("page") || 0), S = L.slice(pg * per, pg * per + per);
        WVS = [{ at: pg * per, ids: S.map(e => e.id), t: S.map(e => e.card.wikipedia_title), n: L.length, tot: C.L.length }, ...WVS].slice(0, 6); wvSync();
        const st = new Set(S.map(e => e.card.id).concat(S.map(e => e.id)));
        j = { collection: S.map(wvEntry), total: null, rarityCounts: {}, tagOptions: [], pendingTradeCardIds: WVP.filter(x => st.has(x)) };
      }
      return new Response(JSON.stringify(j), { status: 200, headers: { "Content-Type": "application/json" } });
    })();
  }
  /* actions faites sur le site (étoile, étiquettes) dont on connaît la forme : la copie suit, sinon la vue montrerait l'ancien état */
  function wvMut(url, init, p) {
    const m = url.match(/\/rest\/v1\/(user_cards|user_card_tags)\?(.*)$|\/rest\/v1\/(user_card_tags)$/), M = String((init && init.method) || "GET").toUpperCase(); if (!m || !/^(PATCH|POST|DELETE)$/.test(M)) return;
    const q = new URLSearchParams(m[2] || ""), ids = k => (String(q.get(k) || "").match(/[0-9a-f-]{36}/g) || []); let b = null; try { b = JSON.parse((init && init.body) || "null"); } catch (e) {}
    p.then(r => { if (!r.ok) return; let n = 0;
      if (m[1] === "user_cards" && M === "PATCH" && b && typeof b.starred === "boolean") for (const id of ids("id")) if (DB[id]) { DB[id].starred = b.starred; n++; }
      if ((m[1] || m[3]) === "user_card_tags") {
        if (M === "POST") for (const x of [].concat(b || [])) { const e = x && DB[x.user_card_id], t = e && (TAGS.find(y => y.id === x.tag_id) || allTags().find(y => y.id === x.tag_id)); if (t && !(e.tags || []).some(y => y.id === t.id)) { e.tags = [...(e.tags || []), { id: t.id, name: t.name, color: t.color }]; n++; } }
        if (M === "DELETE") { const T = ids("tag_id"); for (const id of ids("user_card_id")) if (DB[id] && T.length) { DB[id].tags = (DB[id].tags || []).filter(y => !T.includes(y.id)); n++; } }
      }
      if (n) saveCards(); }).catch(() => {});
  }
  const wvPend = j => { if (j && Array.isArray(j.pendingTradeCardIds) && JSON.stringify(j.pendingTradeCardIds) !== JSON.stringify(WVP)) { WVP = j.pendingTradeCardIds; store("wvpend", WVP); } };
  /* changer de vue : la page se recharge, sauf si rien ne change dans les cartes */
  const wvSig = w => { const v = wvView(w); if (!v) return ""; const o = {}; for (const k of Object.keys(v).sort()) if (!VMETA.includes(k) && !["cols", "per", "bg", "fold", "id"].includes(k)) o[k] = v[k]; return JSON.stringify([v.id, o, w && w.g != null ? w.g : null]); };
  function wvGo(w, sig0) {
    const a = sig0 != null ? sig0 : wvSig(UI.wv); if (w && !wvView(w)) w = null; if (w) UI.wv = w; else delete UI.wv; saveUI(); WVC = null;
    if (a === wvSig(UI.wv)) { siteScan(true); return; }
    for (const h of WVH) { h.classList.add("att"); if (h._c === "wcx-vw") wvMarque(h); } const go = () => wvDoux(); Promise.race([SAVEP ? idbSet("cards", DB) : Promise.resolve(), new Promise(r => setTimeout(r, 900))]).then(go, go); // SAVEP : copie pas encore enregistrée
  }
  /* écrans de WikiUI ouverts par-dessus la page */
  function wvOpen(f) { WBACK = { sig: wvSig(UI.wv), w: clone(UI.wv || null), cols: UI.site && UI.site.collection }; PFL = null; UI.view = UI.wv && VIEWS.some(x => x.id === UI.wv.id) ? UI.wv.id : "tous"; DRAFT = UI.wv && UI.wv.d ? { id: UI.view, v: clone(UI.wv.d) } : null; designOpen = false; ficheId = null; sheet = null; f(); UI.open = true; render(); }
  function wvEnd() {
    const b = WBACK, w = b.w && b.w.id === PREPV && UI.view === "tous" && !dirty() ? b.w : { id: UI.view, d: dirty() ? clone(DRAFT.v) : null, g: null }; if (UI.wv && UI.wv.id === w.id && UI.wv.g != null && (wvView(w) || {}).group === JSON.parse(b.gr || '""')) w.g = UI.wv.g; if (UI.wv && UI.wv.id === w.id && UI.wv.f && (wvView(w) || {}).group === JSON.parse(b.gr || '""')) w.f = UI.wv.f;
    WBACK = null; sheet = null; actSheet = null; tagSheet = thSheet = null; qMode = false; ficheId = null; DRAFT = null; SEL = null; UI.open = false; saveUI(); render(); dockBtn(); wvGo(w, b.re ? "\u0000" : b.sig);
  }
  /* ✕ du panneau : rien n'est appliqué (ce qui a été enregistré avec 💾 ou ＋ reste) */
  function wvx() { const w = WBACK.w; if (UI.view === (w ? w.id : "tous") && dirty()) DRAFT = w && w.d ? { id: UI.view, v: clone(w.d) } : null; if ((UI.site || {}).collection !== WBACK.cols) { UI.site = Object.assign({}, UI.site, { collection: WBACK.cols }); siteScan(true); } sheet = null; render(); }
  /* éléments à nous dans la page : mêmes écouteurs que #wcx */
  function wvHost(cls) {
    let h = WVH.find(x => x._c === cls); if (h) return h; h = hote(); h._c = cls; WVH.push(h); return h;
  }
  const wvPut = (h, html) => { const c = "wcx-in " + h._c + (lefty() ? " lefty" : ""); if (h.className.replace(" att", "") !== c) h.className = c; if (h._h === html) return; const X = [...h.querySelectorAll(".views")].map(x => x.scrollLeft); h._h = html; h.innerHTML = html; h.querySelectorAll(".views").forEach((x, i) => { if (X[i] != null) x.scrollLeft = X[i]; else { const o = x.querySelector(".chip.on"); if (o) x.scrollLeft = Math.max(0, o.offsetLeft - 60); } }); };
  /* cartes cochées avec Sélectionner */
  const wvSel = () => WVE ? [...WVE].filter(([el]) => el.isConnected && el.parentNode.querySelector(':scope>[class*="ring-4"]')).map(([, id]) => id).filter(id => DB[id]) : [];
  function wvOff() { for (const h of WVH) h.remove(); WVE = null; const de = document.documentElement; for (const x of document.querySelectorAll("[data-wcs-vp],[data-wcs-vf]")) { x.removeAttribute("data-wcs-vp"); x.removeAttribute("data-wcs-vf"); } for (const a of ["wv", "en", "ow", "wg", "lg"]) de.removeAttribute("data-wcs-" + a); for (const x of document.querySelectorAll("[data-wcs-vd]")) x.removeAttribute("data-wcs-vd"); for (const x of document.querySelectorAll("[data-wcs-gf]")) x.removeAttribute("data-wcs-gf"); for (const x of document.querySelectorAll("[data-wcs-go]")) { x.removeAttribute("data-wcs-go"); x.style.removeProperty("order"); } const s = document.getElementById("wcx-wvbg"); if (s) s.remove(); }
  /* en-tête (titre, compte, vues) d'un seul bloc uni, collé en haut ; groupes en bandeaux dans la grille ; « Aller à » dans la barre */
  /* Vue choisie mais page servie par le site (0.67.1, Gabriel, 31/12) : sur iPhone, l'app Userscripts peut lancer WikiUI après la demande de cartes du site, qui affiche alors toute la collection à son tri.
     On recharge une fois à sa place, cartes masquées ; deux essais au plus en 30 s, puis bouton Actualiser. Rend vrai si la page est ratée. */
  function wvRate() {
    let t = null; try { t = JSON.parse(sessionStorage.getItem("wcx:rate") || "null"); } catch (_) {} if (!t || Date.now() - t.at > 3e4) t = { n: 0, at: Date.now() };
    if (wvRate.on) return true; if (t.n >= 2) return true; t.n++; try { sessionStorage.setItem("wcx:rate", JSON.stringify(t)); } catch (_) { return true; }
    wvRate.on = true; document.documentElement.setAttribute("data-wcs-vr", ""); wvDoux().then(ok => { if (!ok) return; wvRate.on = false; document.documentElement.removeAttribute("data-wcs-vr"); }); return true;
  }
  function wvScan(k, z, S) {
    const lg = wvLarge(), tl = k === "collection" && lg && z.querySelector('[data-wcs-el="titre"]'), P = k === "collection" && wvPage() && dbReady && (DOCK ? DOCK.P : tl && tl.parentNode); if (!P) { if (WVH.some(h => h.isConnected) || WVE) wvOff(); return; }
    wvSync(); const C = wvCalc(), v = C && C.v, de = document.documentElement; if (de.hasAttribute("data-wcs-wv") !== !!C) de.toggleAttribute("data-wcs-wv", !!C);
    // exemplaire exact de chaque carte : la page servie qui a les mêmes titres, dans le même ordre
    const E = [...S], T = E.map(x => { const h = [...x.querySelectorAll("h3")].find(y => !y.closest(".wcx-in")); return h ? h.textContent.trim() : ""; }), pg = C && WVS.find(s => s.t.length === T.length && s.t.every((t, i) => t === T[i])); WVE = new Map(); const rate = !!C && E.length > 0 && !WVS.length && !WVD && wvRate();
    if (pg) E.forEach((el, i) => WVE.set(el, pg.ids[i])); else if (!C) E.forEach(el => { const s = siteRead(el), e = s && siteEntry(s); if (e && e.id) WVE.set(el, e.id); });
    de.toggleAttribute("data-wcs-en", true); if (de.hasAttribute("data-wcs-lg") !== lg) de.toggleAttribute("data-wcs-lg", lg); if (lg) { if (!P.hasAttribute("data-wcs-vp")) P.setAttribute("data-wcs-vp", ""); lgFiltres(P); } de.toggleAttribute("data-wcs-ow", !!all().length); const GR = !!(C && C.G); if (de.hasAttribute("data-wcs-wg") !== GR) de.toggleAttribute("data-wcs-wg", GR);
    // bandeaux de groupe : posés à la fin de la grille, mis à leur place par « order » ; un groupe commencé avant cette page y est rappelé
    const gridEl = E.length && E[0].parentNode.parentNode, GB = wvHost("wcx-gb"); if (!GR || !pg || !gridEl) { GB.remove(); for (const x of document.querySelectorAll("[data-wcs-go]")) { x.removeAttribute("data-wcs-go"); x.removeAttribute("data-wcs-gf"); x.style.removeProperty("order"); } }
    else {
      const n0 = pg.at, n1 = n0 + pg.ids.length, F = C.g != null ? [] : UI.wv.f || [], fin = n1 >= pg.n, B = [];
      C.ST.forEach(([x, s], i) => { const e = i + 1 < C.ST.length ? C.ST[i + 1][1] : C.L.length; if (pg.n !== C.L.length ? pg.ids.some(id => C.lab.get(id) === x[2]) : (s >= n0 && s < n1) || (s < n0 && e > n0) || (s === n1 && fin)) B.push([x, Math.max(0, pg.n !== C.L.length ? pg.ids.findIndex(id => C.lab.get(id) === x[2]) : s - n0)]); });
      E.forEach((el, i) => { const p = el.parentNode, f = F.includes(C.lab.get(pg.ids[i])); if (p.style.order !== String(2 * i + 1)) p.style.order = 2 * i + 1; if (!p.hasAttribute("data-wcs-go")) p.setAttribute("data-wcs-go", ""); if (p.hasAttribute("data-wcs-gf") !== f) p.toggleAttribute("data-wcs-gf", f); });
      wvPut(GB, B.map(([x, o]) => { const f = F.includes(x[2]); return `<button class="bgrp${f ? " f" : ""}" style="order:${2 * o}" data-a="wvf" data-k="${esc(x[2])}" aria-expanded="${!f}">${esc(x[0])} <small>${nf(x[1].length)}</small>${IC.group}</button>`; }).join("")); if (GB.parentNode !== gridEl) gridEl.appendChild(GB);
    }
    const id = v ? v.id : "tous", mod = UI.wv && UI.wv.d, sel = de.hasAttribute("data-wcs-sb") ? [] : wvSel(), stale = rate || pg && pg.tot !== C.L.length;
    const chips = `${sel.length ? `<button class="chip qchip" data-a="wvq">₩ Ajouter à la file de prix · ${sel.length}</button>` : ""}${sel.some(x => PREP[x]) ? `<button class="chip qchip" data-a="prepout">Retirer de À lancer</button>` : ""}${stale ? revBtn("wvre", "Actualiser", "La liste a changé : actualiser la page") : ""}${QUEUE.length ? `<button class="chip qchip" data-a="wvqo">₩ File de prix · ${QUEUE.length}</button><button class="chip" data-a="qclear" aria-label="Vider la file de prix" title="Vider la file de prix">✕</button>` : ""}${prepPill(id === PREPV)}${VIEWS.map(x => viewChip(x, x.id === id, x.id === id && mod).replace('data-a="view"', 'data-a="wvset"').replace("</button>", (x.id === id && C && !rate ? `<small>${nf(C.n)}</small>` : "") + "</button>") + (x.id === id && mod ? revBtn("wvrev", "Revenir", "Revenir aux réglages enregistrés") : "")).join("")}`;
    // vue sans aucune carte : notre message à la place de « Ouvrez un paquet ! »
    const N = wvHost("wcx-vide"), vd = !!C && !E.length && !WVD && WVS.length > 0 && !WVS[0].t.length && [...P.children].find(x => !x.contains(DOCK && DOCK.D) && /^Aucune carte/.test(x.textContent.trim())); for (const x of document.querySelectorAll("[data-wcs-vd]")) if (x !== vd) x.removeAttribute("data-wcs-vd");
    if (!vd) N.remove(); else { topAttr(vd, "data-wcs-vd", ""); wvPut(N, `<div class="empty"><p>${v.id === PREPV ? "Plus rien à lancer" : WVS[0].tot ? "Aucune carte trouvée" : "Aucune carte dans cette vue"}</p><p class="sm">${WVS[0].tot ? "Change la recherche." : v.id === PREPV ? "Choisis une autre vue en haut." : "Choisis une autre vue en haut, ou change les filtres."}</p></div>`); if (N.parentNode !== P) P.appendChild(N); }
    const V = wvHost("wcx-vw"), tot = all().length; wvPut(V, `<div class="hd"><div class="tt"><b>Collection</b>${tot ? "" : "<small>pas encore synchronisée</small>"}</div></div>${lg ? `<div class="vrow"><div class="views">${chips}</div><button class="btn ghost" data-a="wvpan">${IC.menu}Filtres</button></div>` : `<div class="views">${chips}</div>`}`); if (V.parentNode !== P) P.appendChild(V);
    if (lg) lgCale(V, P); else topCale(V, P, DOCK.S);
    const A = wvHost("wcx-al"); if (!GR || lg) A.remove(); else { wvPut(A, `<div class="hrow"><h4>Aller à</h4><button class="ic" data-a="wval" aria-label="Fermer">${IC.x}</button></div><div class="row"><button class="chip${C.g == null ? " on" : ""}" data-a="wvg">Tous les groupes</button>${C.G.slice(0, 200).map(([t, a, x]) => `<button class="chip${C.g === x ? " on" : ""}" data-a="wvg" data-k="${esc(x)}">${esc(t)}<small>${nf(a.length)}</small></button>`).join("")}</div><p class="sm">Pour une page précise : <b>Page…</b>, dans la barre.</p>`); if (A.parentNode !== DOCK.D) DOCK.D.appendChild(A); }
    const bg = v ? vbgStyle(v.bg) : ""; let st = document.getElementById("wcx-wvbg"); if (!bg) { if (st) st.remove(); } else { if (!st) { st = document.createElement("style"); st.id = "wcx-wvbg"; document.head.appendChild(st); } const t = `html[data-wcs=collection][data-wcs-wv][data-wcs-wv] main{${bg}}`; if (st.textContent !== t) st.textContent = t; } de.toggleAttribute("data-wcs-wb", !!bg);
  }
  /* ordinateur (0.53) : le même bloc, sur toute la largeur, sous le menu du site s'il reste en haut ; ◈ WikiUI, le titre et le vrai bouton Sélectionner partagent la première ligne */
  function lgCale(V, P) {
    let S = topScroll(P); const doc = !S; if (doc) S = document.scrollingElement; const sr = doc ? { left: 0, top: 0 } : S.getBoundingClientRect(), W = S.clientWidth, pr = P.getBoundingClientRect(), cp = getComputedStyle(P), pl = parseFloat(cp.paddingLeft) || 0, pR = parseFloat(cp.paddingRight) || 0;
    const men = [...document.querySelectorAll("header,nav")].filter(x => !x.closest(".wcx-in,#wcx") && /fixed|sticky/.test(getComputedStyle(x).position)).map(x => x.getBoundingClientRect()).filter(r => r.top <= sr.top + 1 && r.width > innerWidth * .6 && r.height < 140).reduce((a, r) => Math.max(a, r.bottom), sr.top), pt = doc ? 0 : parseFloat(getComputedStyle(S).paddingTop) || 0, y0 = Math.max(0, Math.round(men - sr.top)), f = root.querySelector(".fabs");
    topVar(V, "--wcs-hl", Math.round(sr.left - pr.left - pl) + "px"); topVar(V, "--wcs-hr", Math.round(pr.right - pR - sr.left - W) + "px"); topVar(V, "--wcs-hs", y0 - pt + "px"); topVar(V, "--wcs-hi", Math.max(16, Math.round(pr.left + pl - sr.left)) + "px");
    topVar(document.documentElement, "--wcs-fy", Math.round(Math.max(V.getBoundingClientRect().top, sr.top + y0) + 12) + "px"); topVar(V, "--wcs-hf", (f ? Math.round(f.getBoundingClientRect().width) + 14 : 0) + "px"); topVar(document.documentElement, "--wcs-fx0", Math.max(16, Math.round(pr.left + pl)) + "px"); topVar(P, "--wcs-hh", V.offsetHeight + "px"); topVar(P, "--wcs-hs", y0 - pt + "px");
  }
  /* filtres du site remplacés par les nôtres : seulement des blocs reconnus (étiquette, tri, raretés) ; la recherche et les pages restent */
  function lgFiltres(P) {
    const L = [...P.querySelectorAll('button[aria-label="Filtrer par étiquette"],button[aria-label="Trier la collection"]')].map(b => { let e = b; while (e.parentElement !== P && !e.parentElement.querySelector("input") && !e.parentElement.querySelector("[data-wcs-r]")) e = e.parentElement; return e; }), r = P.querySelector("[data-wcs-r]"); if (r) L.push(r.parentNode);
    for (const x of P.querySelectorAll("[data-wcs-vf]")) if (!L.includes(x)) x.removeAttribute("data-wcs-vf"); if (all().length) for (const x of L) if (x !== P && !x.querySelector('[class*="glow-"]') && !x.hasAttribute("data-wcs-vf")) x.setAttribute("data-wcs-vf", "");
  }
  /* toute la vue (0.53) : quand la page entière est prise, « Toute la vue » ouvre nos actions groupées pour toutes les cartes des groupes ouverts, pages suivantes comprises */
  const wvVue = () => { const C = wvCalc(); if (!C) return []; const F = C.g != null ? [] : UI.wv.f || []; return C.L.filter(e => !F.includes(C.lab.get(e.id))); };
  /* proposée aussi dès que la page prise dépasse un envoi du site (RMAX, 0.78) : nos actions, elles, envoient par paquets de 100 */
  const wvReste = n => { const C = WCS && WCS.k === "collection" && wvCalc(), t = C ? wvVue().length : 0; return (t > n || n > RMAX) && document.querySelector("[data-wcs-s=page][data-wcs-on]") ? `<button class="btn ghost vt" data-a="wvall">Toute la vue · ${nCart(t)}</button>` : ""; };
  /* vues dans un échange (0.53), onglet « Mes cartes » : UI.xv = { ami : id de vue }. Nous répondons à la demande de cartes du site avec celles de la vue ; il ne redemande rien tant qu'un de ses réglages ne change pas : on le dit au joueur, sans simuler de geste. XVA = vue choisie, pas encore affichée */
  let XVA = false; const xvVues = () => VIEWS.filter(v => v.id !== "tous"), xvId = z => { const v = (UI.xv || {})[amiName(z)]; return VIEWS.some(x => x.id === v) ? v : "tous"; };
  function xvFetch(m, url, input, init) {
    if (UI.off || innerWidth >= 500 || !/^\/trades(\/|$)/.test(location.pathname) || !UI.xv || !Object.keys(UI.xv).length) return null; { const q = new URL(url, location.href).searchParams; if (q.get("owned_by") || q.get("wishlisted_by")) return null; } // cartes de l'ami, souhaits : réponse du site
    return (async () => {
      let z = null; for (let i = 0; i < 16 && !(z = sitePanel()); i++) await new Promise(r => setTimeout(r, 50)); const id = z && xvId(z), v = id && id !== "tous" && VIEWS.find(x => x.id === id);
      for (let i = 0; !dbReady && i < 100; i++) await new Promise(r => setTimeout(r, 50)); if (!v || !dbReady || !all().length) { XVA = false; return nativeFetch(input, init); }
      const q = new URL(url, location.href).searchParams, [B, L] = wvFilter({ L: listFor(Object.assign({}, v, { q: "" })) }, q), pg = Math.max(0, +q.get("page") || 0), S = L.slice(pg * 50, pg * 50 + 50), st = new Set(S.map(e => e.card.id).concat(S.map(e => e.id))), c = {}; for (const e of B) { const r = rarOf(e); c[r] = (c[r] || 0) + 1; } XVA = false;
      const j = m[1] ? { total: L.length, totalUnique: new Set(L.map(e => e.card.id)).size, rarityCounts: c, tagOptions: allTags().map(t => Object.assign(wvTag(t), { cardCount: t.n })) } : { collection: S.map(wvEntry), total: null, rarityCounts: {}, tagOptions: [], pendingTradeCardIds: WVP.filter(x => st.has(x)) };
      return new Response(JSON.stringify(j), { status: 200, headers: { "Content-Type": "application/json" } });
    })();
  }
  function xvPut(z, T, B) { // rangée des vues sous le titre ; rend sa hauteur
    const h = siteHost("wcx-xv"); if (/border-b-2/.test(T.children[1].className) || !xvVues().length || !all().length) { h.remove(); return 0; }
    const id = xvId(z), t = `<div class="views">${VIEWS.map(x => viewChip(x, x.id === id, false).replace('data-a="view"', 'data-a="xvset"')).join("")}</div>`; if (h.className !== "wcx-in wcx-xv") h.className = "wcx-in wcx-xv"; if (h._h !== t) { const s = h.querySelector(".views"), l = s ? s.scrollLeft : 0; h._h = t; h.innerHTML = t; h.querySelector(".views").scrollLeft = l; } if (h.parentNode !== z) z.insertBefore(h, B); return h.offsetHeight;
  }
  function xvSet(id) { const z = sitePanel(), a = z && amiName(z); if (!a || id === xvId(z)) return; UI.xv = Object.assign({}, UI.xv, { [a]: id }); saveUI(); XVA = true; siteScan(); toast(`${mB((VIEWS.find(x => x.id === id) || {}).name || "Toutes")}\nTouche ${a}, puis Mes cartes : tes cartes s'affichent`, 3600); }
  const wvRe = () => { WVF = null; for (const h of WVH) h.classList.add("att"); location.reload(); };
  /* « Tout sélectionner » du site prend toutes les cartes qu'il a chargées, même cachées dans un groupe replié (0.51.1). On ne simule aucun geste : on fait en sorte qu'il ne les ait pas.
     ☑ touché alors que des cartes sont cachées : la page redemande d'abord ses cartes ; « Tout sélectionner » touché quand il en reste : retenu, avec un message. */
  const wvCache = () => document.querySelectorAll("[data-wcs-gf]").length;
  function wvGarde(ev) {
    const t = ev.target, b = t && t.closest && t.closest("button"); if (!b || b.closest(".wcx-in") || !document.documentElement.hasAttribute("data-wcs-wg") || !wvCache()) return;
    const sel = b.getAttribute("data-wcs-d") === "sel" && !/^Quitter/.test(b.textContent.trim()) && document.querySelector("[data-wcs-go]:not([data-wcs-gf])"), tout = /^Tout sélectionner/i.test(b.textContent.trim()) && b.closest('[data-wcs-el="selbar"]'); if (!sel && !tout) return;
    ev.preventDefault(); ev.stopImmediatePropagation(); if (tout) return toast("Des groupes repliés sont encore chargés : quitte la sélection et relance-la pour ne prendre que les groupes ouverts"); try { sessionStorage.setItem("wcx:wvsel", "1"); } catch (_) {} wvRe();
  }
  document.addEventListener("click", wvGarde, true);
  try { if (sessionStorage.getItem("wcx:wvsel")) { sessionStorage.removeItem("wcx:wvsel"); setTimeout(() => toast("Groupes ouverts seulement : touche ☑ pour sélectionner"), 1200); } } catch (_) {}
  /* étoile touchée sur la carte du site : la copie suit */
  function wvStar(el, o, s) {
    const key = sKey(s.t, s.r, s.a, s.d); if (s.star != null && o.wk === key && o.ws != null && o.ws !== s.star) { const id = WVE && WVE.get(el), e = id && DB[id]; if (e && e.card.wikipedia_title === s.t && !!e.starred !== s.star) { e.starred = s.star; saveCards(); } } o.wk = key; o.ws = s.star;
  }
  function wvAct(a, el) {
    if (a === "wvset") { const id = el.dataset.id; wvGo(id === "tous" ? null : { id, d: null, g: null }); }
    if (a === "wvrev") { toast("Réglages enregistrés de la vue rétablis"); wvGo(Object.assign({}, UI.wv, { d: null })); }
    if (a === "wvg") wvGo(Object.assign({}, UI.wv, { g: el.dataset.k == null ? null : el.dataset.k }));
    if (a === "wvre") wvDoux();
    if (a === "wval") alSet(false);
    if (a === "wvf") { const k = el.dataset.k, C = wvCalc(); if (!C) return; if (C.g != null) return wvGo(Object.assign({}, UI.wv, { g: null })); const F = new Set(UI.wv.f || []); F.has(k) ? F.delete(k) : F.add(k); UI.wv.f = [...F]; saveUI(); if (WVF && WVF.includes(k) && !F.has(k) && (C.pl.includes(k) || !wvSel().length)) wvRe(); else siteScan(); } // groupe replié au chargement : la page redemande ses cartes, celles des groupes ouverts seulement
    if (a === "wvpan") { if (wvLarge() && el) { const r = el.getBoundingClientRect(); topVar(document.documentElement, "--wcs-px", Math.max(12, Math.round(innerWidth - r.right)) + "px"); topVar(document.documentElement, "--wcs-py", Math.round(r.bottom + 8) + "px"); } dockOpen(false); wvOpen(() => { sheet = true; WBACK.gr = JSON.stringify((wvView() || {}).group || ""); }); dockBtn(); }
    if (a === "wvqo") { qClean(); if (QUEUE.length) wvOpen(() => { qMode = true; ficheId = QUEUE[0]; WBACK.gr = JSON.stringify((wvView() || {}).group || ""); }); }
    if (a === "wvall") { const ids = wvVue().map(e => e.id); wvOpen(() => { SEL = new Set(ids); actSheet = { mode: "" }; WBACK.re = true; WBACK.gr = JSON.stringify((wvView() || {}).group || ""); }); }
    if (a === "wvq") { const n0 = QUEUE.length; for (const id of wvSel()) if (!QUEUE.includes(id)) QUEUE.push(id); saveQ(); toast(`₩ ${nCart(QUEUE.length - n0)} de plus dans la file de prix\nOuvre-la dans la rangée des vues`); siteScan(true); }
  }
