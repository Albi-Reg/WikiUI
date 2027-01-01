// Écran « Cartes » (0.75) : bouton à côté de ◈, ouverture et sortie au même endroit, colonnes, rangée des styles, titres repliables. Usage : node tests/cartes.mjs [dossier de captures]
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import fs from "node:fs";
import { installMaquette, NOW } from "./maquette.mjs";
const OUT = process.argv[2] || "tests/out/cartes"; fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(); let ko = 0; const ok = (t, c, x = "") => { if (!c) ko++; console.log((c ? "✓ " : "✕ ") + t, x); };
for (const [nom, vp, hand] of [["iphone", { width: 393, height: 852 }, "right"], ["petit", { width: 375, height: 620 }, "left"], ["large", { width: 1280, height: 800 }, "right"]]) {
  const tel = nom !== "large", ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: tel, hasTouch: true, locale: "fr-FR" }); await installMaquette(ctx);
  await ctx.addInitScript(h => { if (!localStorage.getItem("wcx:ui")) localStorage.setItem("wcx:ui", JSON.stringify({ view: "tous", open: false, hand: h })); }, hand);
  await ctx.addInitScript(fs.readFileSync("wikiui.user.js", "utf8"));
  const p = await ctx.newPage(), err = []; p.on("pageerror", e => err.push(String(e))); p.on("dialog", d => d.accept()); await p.clock.setFixedTime(NOW);
  const w = (n = 300) => p.waitForTimeout(n), tap = async s => { await p.locator("#wcx " + s).first().tap(); await w(); }, N = s => p.locator("#wcx " + s).count(), box = s => p.locator("#wcx " + s).first().boundingBox();
  const shot = n => p.screenshot({ path: `${OUT}/${nom}-${n}.png` });
  await p.goto("https://www.wiki-masters.com/collection"); await p.waitForSelector("#wcx .fcar"); await w(2500);
  const pos = {}; for (const u of ["/collection", "/marketplace", "/settings"]) { await p.goto("https://www.wiki-masters.com" + u); await p.waitForSelector("#wcx .fcar"); await w(1500); const a = await box(".fabs>.fab"), b = await box(".fcar"); pos[u] = [Math.round(b.x - a.x - a.width), Math.round(b.x), Math.round(b.y)]; await shot("page" + u.replace("/", "-")); }
  ok(`${nom} : bouton collé à ◈ sur chaque page`, new Set(Object.values(pos).map(x => x[0])).size === 1, JSON.stringify(pos)); if (tel) ok(`${nom} : même endroit partout`, new Set(Object.values(pos).map(String)).size === 1);
  await p.goto("https://www.wiki-masters.com/collection"); await w(2000);
  await p.evaluate(() => { const d = document.createElement("div"); d.style.height = "3000px"; (document.querySelector("main") || document.body).appendChild(d); }); await p.evaluate(() => { for (const x of [document.scrollingElement, ...document.querySelectorAll("main,main *")]) if (x.scrollHeight > x.clientHeight + 300 && /auto|scroll/.test(getComputedStyle(x).overflowY + (x === document.scrollingElement ? "auto" : ""))) { x.scrollTop = 220; window._s = x; break; } }); await w();
  const y0 = await p.evaluate(() => window._s ? window._s.scrollTop : -1), b0 = await box(".fcar");
  await tap(".fcar"); ok(`${nom} : écran ouvert`, await N(".ced")); await shot("1-ouvert");
  const b1 = await box(".fcar"); ok(`${nom} : le bouton ne bouge pas, fond plein`, Math.abs(b1.x - b0.x) < 1 && Math.abs(b1.y - b0.y) < 1 && await N(".fcar.on"));
  const t = await box(".ced .edt"); ok(`${nom} : titre sous le bouton`, t.y >= b1.y + b1.height, `${t.y} ${b1.y + b1.height}`);
  ok(`${nom} : rubrique unique, aucun titre ouvert`, await N(".csec") >= 5 && !(await N(".sec.op")));
  const r = await box(".drars"), d = await box(".dacts"), c = await box(".dcard .cd"); ok(`${nom} : raretés du bon côté`, hand === "left" ? r.x > c.x && d.x < c.x : r.x < c.x && d.x > c.x);
  ok(`${nom} : carte dans son cadre, sans toucher les colonnes`, Math.min(Math.abs(c.x - (hand === "left" ? d : r).x - 44), Math.abs((hand === "left" ? r : d).x - c.x - c.width)) >= 4, JSON.stringify(c));
  const s = await box('[data-a="dsize"]'), f = await box('[data-a="dfav"]'); ok(`${nom} : ★ juste sous la taille`, f.y > s.y && f.y - s.y - s.height <= 10 && Math.abs(f.x - s.x) < 1);
  const e0 = await N(".dcard .st, .dcard .fvs"), h0 = await p.locator("#wcx .dcard").innerHTML(); await tap('[data-a="dfav"]'); ok(`${nom} : ★ change l'aperçu`, h0 !== await p.locator("#wcx .dcard").innerHTML());
  await tap('.csec [data-v="img"]'); ok(`${nom} : Images ouvert`, await N(".sec.op") === 1 && await N('.ctab [data-k="img"]')); await shot("2-images");
  await tap('.ctab [data-k="img"][data-v="half"]'); if (await N(".dcard .im img")) ok(`${nom} : aperçu en demi-carte`, await N(".dcard .cd.i-half")); ok(`${nom} : pas enregistré`, /pas enregistré/.test(await p.locator("#wcx .ednote").textContent()) && await N(".dacts .sv.on") && await N(".drars .mod")); await shot("3-modif");
  await tap('.csec [data-v="txt"]'); ok(`${nom} : un seul ouvert`, await N(".sec.op") === 1 && await N(".ctab input[type=range]"));
  const top = (await box(".sec.op")).y - (await box(".csecs")).y; ok(`${nom} : le titre ouvert est visible`, top > -2 && top < (await box(".csecs")).height - 40, top); await shot("4-texte");
  await tap('.csec .sec.op'); ok(`${nom} : se referme`, !(await N(".sec.op")));
  await p.locator('#wcx .fro[data-v="nuit"]').evaluate(e => e.click()); await w(); const n = await box(".fro.on"), z = await box(".dfs"); ok(`${nom} : style choisi en vue, Finition remplace Cadre`, n.x >= z.x - 1 && n.x + n.width <= z.x + z.width + 1 && await N('.csec [data-v="fin"]')); await tap('.csec [data-v="fin"]'); await shot("5-style");
  await tap('.dacts [data-a="dsize"]'); await shot("6-vignette"); ok(`${nom} : vignette`, await N(".dcard.small"));
  if (await N('.csec [data-v="dev"]')) { await p.locator('#wcx .csec [data-v="dev"]').evaluate(e => e.click()); await w(); ok(`${nom} : Outils`, await N(".netc")); }
  await tap(".fcar"); ok(`${nom} : quitté par le même bouton`, !(await p.evaluate(() => document.getElementById("wcx").classList.contains("open"))) && !(await N(".fcar.on")));
  ok(`${nom} : page au même endroit`, y0 > 0 && y0 === await p.evaluate(() => window._s ? window._s.scrollTop : -1), y0); await shot("7-retour");
  await tap(".fcar"); ok(`${nom} : modifs gardées`, await N(".drars .mod")); await tap('.drars [data-v="SR"]'); await tap('.dacts [data-a="lksave"]'); ok(`${nom} : enregistrées`, !(await N(".drars .mod")) && await p.evaluate(() => JSON.parse(localStorage.getItem("wcx:design")).look.SR.big.img === "half"));
  await tap(".fabs>.fab"); ok(`${nom} : ◈ éteint et ferme`, !(await p.evaluate(() => document.getElementById("wcx").classList.contains("open"))) && !(await p.locator("#wcx .fcar").isVisible())); await tap(".fabs>.fab");
  await p.goto("https://www.wiki-masters.com/settings"); await w(1500); ok(`${nom} : plus de rubrique dans Paramètres`, !(await p.locator('.wcx-set [data-v="cards"]').count()));
  ok(`${nom} : aucune erreur`, !err.length, err.join(" | ")); await ctx.close();
}
await browser.close(); console.log(ko ? `${ko} POINT(S) À REVOIR` : "TOUT EST BON"); process.exit(ko ? 1 : 0);
