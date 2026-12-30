  /* ---------- barre de menu du site en verre dépoli (0.68, Gabriel, 31/12) ----------
     Même couleur sur toutes les pages, et la page passe dessous. Le menu du site est un bloc normal, sous la page : il est fixé en bas (data-wcs-mn), la page s'agrandit d'autant et la même hauteur est ajoutée au bas de la zone qui défile (data-wcs-ms), donc rien n'est caché en fin de page.
     data-wcs-mg sur <html> = verre posé. Après la pose, tout est mesuré : si le menu a bougé ou si la page ne s'est pas agrandie, on garde seulement la couleur (data-wcs-mg="c"). Menu déjà fixe : le verre seul ("f"). Téléphone seulement. */
  let MENU = null; // { N : menu, m : page, S : zone qui défile, path, non : pose refusée sur ce menu }
  const menuNav = () => [...document.querySelectorAll("nav")].find(x => { if (x.closest(".wcx-in,#wcx")) return false; const r = x.getBoundingClientRect(); return r.width > LARG * .9 && r.height > 36 && r.height < 140 && r.top > innerHeight * .6 && x.querySelectorAll("a[href],button").length >= 3; });
  function menuOff() {
    const de = document.documentElement; if (!MENU && !de.hasAttribute("data-wcs-mg")) return; de.removeAttribute("data-wcs-mg"); de.style.removeProperty("--wcs-mh"); MENU = null;
    for (const x of document.querySelectorAll("[data-wcs-mn],[data-wcs-ms]")) { x.removeAttribute("data-wcs-mn"); x.removeAttribute("data-wcs-ms"); x.style.removeProperty("--wcs-mp"); x.style.removeProperty("--wcs-mz"); }
  }
  /* zone qui défile jusqu'au menu : la page elle-même, ou un bloc de la page qui descend aussi bas qu'elle */
  function menuZone(m) {
    if (/auto|scroll/.test(getComputedStyle(m).overflowY)) return m; const b = m.getBoundingClientRect().bottom; let e = m;
    for (let i = 0; i < 6; i++) { e = [...e.children].find(x => !x.classList.contains("wcx-in") && Math.abs(x.getBoundingClientRect().bottom - b) < 2 && x.offsetWidth > LARG * .9); if (!e) return m; if (/auto|scroll/.test(getComputedStyle(e).overflowY)) return e; }
    return m;
  }
  function menuScan() {
    if (UI.off || LARG >= 500) return menuOff(); const de = document.documentElement;
    if (MENU && MENU.N.isConnected && MENU.m.isConnected && MENU.S.isConnected && (MENU.path === location.pathname || MENU.S === MENU.m && MENU.def)) { MENU.path = location.pathname; return; }
    const non = MENU && MENU.N.isConnected && MENU.non; menuOff(); const N = menuNav(), m = document.querySelector("main"); if (!N || !m) return;
    topAttr(N, "data-wcs-mn", ""); const c = getComputedStyle(N), z = +c.zIndex || 0, r = N.getBoundingClientRect(); MENU = { N, m, S: m, path: location.pathname, non, def: /auto|scroll/.test(getComputedStyle(m).overflowY) }; topVar(N, "--wcs-mz", String(Math.max(48, Math.min(z, 49)))); const fx = c.position === "fixed"; topAttr(de, "data-wcs-mg", fx ? "f" : "c"); if (non || fx || m.contains(N)) return;
    const S = MENU.S = menuZone(m), pb = parseFloat(getComputedStyle(S).paddingBottom) || 0, y = S.scrollTop, b0 = m.getBoundingClientRect().bottom;
    topVar(de, "--wcs-mh", Math.round(r.height) + "px"); topVar(S, "--wcs-mp", pb + "px"); topAttr(S, "data-wcs-ms", ""); topAttr(de, "data-wcs-mg", "");
    const a = N.getBoundingClientRect(), b = m.getBoundingClientRect().bottom;
    if (Math.abs(a.top - r.top) > 1 || Math.abs(a.left - r.left) > 1 || Math.abs(a.width - r.width) > 1 || Math.abs(b - b0 - r.height) > 2) { topAttr(de, "data-wcs-mg", "c"); S.removeAttribute("data-wcs-ms"); S.style.removeProperty("--wcs-mp"); MENU.S = m; MENU.non = true; }
    if (S.scrollTop !== y) S.scrollTop = y; dockCale();
  }
