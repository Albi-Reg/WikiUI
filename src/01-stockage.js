  /* ---------- stockage local (sur cet appareil, dans ce navigateur) ---------- */
  const K = "wcx:";
  const load = (k, d) => { try { const v = localStorage.getItem(K + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const store = (k, v) => { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch (e) { console.warn("[WikiUI] stockage plein ?", e); } };

  /* la collection (plusieurs milliers de cartes) dépasse la place de localStorage : elle va dans IndexedDB */
  let DB = {}, dbReady = false;
  const idbOuvre = () => new Promise((res, rej) => { const q = indexedDB.open("wikiui", 1); q.onupgradeneeded = () => q.result.createObjectStore("kv"); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  /* PROVISOIRE (0.59, à retirer à la version suivante) : reprise, une seule fois, de la base d'avant la séparation des projets. L'ancienne base n'est ni modifiée ni créée.
     En cas d'échec, rien n'est écrit dans la nouvelle (sinon une collection vide cacherait l'ancienne) : nouvel essai à l'accès suivant. */
  const idbLit = (d, f) => new Promise((res, rej) => { const t = d.transaction("kv"), q = f(t.objectStore("kv")); t.oncomplete = () => res(q.result); t.onerror = t.onabort = () => rej(t.error); });
  const idbAncienne = () => new Promise((res, rej) => { const q = indexedDB.open("wikicollector"); let neuve = false; q.onupgradeneeded = () => { neuve = true; q.transaction.abort(); }; q.onsuccess = () => res(q.result); q.onerror = () => neuve ? res(null) : rej(q.error); });
  async function idbReprise() {
    const n = await idbOuvre();
    try {
      if (await idbLit(n, s => s.get("reprise"))) return;
      const a = await idbAncienne(), l = [];
      if (a) try { if (a.objectStoreNames.contains("kv")) for (const k of await idbLit(a, s => s.getAllKeys())) l.push([k, await idbLit(a, s => s.get(k))]); } finally { a.close(); }
      await new Promise((res, rej) => { const t = n.transaction("kv", "readwrite"), s = t.objectStore("kv"); l.forEach(([k, v]) => s.put(v, k)); s.put(1, "reprise"); t.oncomplete = res; t.onerror = t.onabort = () => rej(t.error); });
    } finally { n.close(); }
  }
  let idbP = null;
  const idb = () => (idbP || (idbP = idbReprise().catch(e => { idbP = null; throw e; }))).then(idbOuvre);
  async function idbGet(k) { const d = await idb(); return new Promise(res => { const t = d.transaction("kv").objectStore("kv").get(k); t.onsuccess = () => res(t.result); t.onerror = () => res(undefined); }); }
  async function idbSet(k, v) { const d = await idb(); return new Promise(res => { const t = d.transaction("kv", "readwrite"); t.objectStore("kv").put(v, k); t.oncomplete = () => res(true); t.onerror = () => res(false); }); }
  const slim = e => ({ id: e.id, user_id: e.user_id, count: e.count, starred: e.starred, is_shiny: e.is_shiny, obtained_at: e.obtained_at, snapshot_rarity: e.snapshot_rarity, tags: (e.tags || []).map(t => ({ id: t.id, name: t.name, color: t.color })), card: { id: e.card.id, atk: e.card.atk, def: e.card.def, rarity: e.card.rarity, q_score: e.card.q_score, category: e.card.category, image_url: e.card.image_url, hide_image: e.card.hide_image, sens: sensRaw(e.card), pageviews: e.card.pageviews, wikipedia_url: e.card.wikipedia_url, wikipedia_title: e.card.wikipedia_title } });
  let saveT;
  let META = load("meta", { syncedAt: 0, total: null });
  let PRICES = load("prices", {});       // card id -> { RAR: {avg, n, week, at} }
  let WVC = null, WBACK = null, SAVEP = false; const WVH = []; // vues dans la Collection du site (13-vues.js)
  let VIEWS = load("views", [{ id: "tous", name: "Toutes", group: "none", sort: "recent", rar: [], tags: [], fav: false, priced: false, cols: 3, q: "", img: "all", fold: [], per: 100 }]);
  let UI = load("ui", { view: "tous", open: false });
  /* 0.51.1 : Ma collection (écran de WikiUI) ne s'ouvre plus que par un appui long sur le bouton Collection du site, et ne revient au rechargement que dans cet onglet, tant qu'on ne l'a pas fermée. Sans ce repère, un panneau ouvert pendant un rechargement la rouvrait à la place de la page. */
  try { if (sessionStorage.getItem("wcx:coll") !== "1") UI.open = false; } catch (e) { UI.open = false; }
  delete UI.colsite; delete UI.fea; // 0.55 : l'enchère suit la barre d'action de la fiche
  /* Interface développeur (appui long sur ⚙). Mettre à false au lancement officiel : tout ce qui en dépend disparaît. */
  const DEV = true;
  let PAGE = {}, SELALL = false;
  for (const v of VIEWS) { if (v.per === 0) v.per = 500; if (v.per === 25) v.per = 50; if (v.group === "category") v.group = "scat"; } // 0.9 : plus de mode infini ; 0.14 : plus de catégorie exacte
  let QUEUE = load("pq", []), qMode = false; const saveQ = () => store("pq", QUEUE);
  let CS = load("cardstyle", {}); const saveCS = () => store("cardstyle", CS);
  for (const k of Object.keys(CS)) { const o = CS[k]; if (o && o.frame) { delete o.frame; if (!Object.keys(o).length) delete CS[k]; } } // 0.7 : plus de cadre par carte // style propre à une carte (clé : id de la carte) // page affichée par vue (non mémorisée) ; nombre de cartes déjà dévoilées en mode infini

