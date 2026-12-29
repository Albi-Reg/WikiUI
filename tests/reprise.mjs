// PROVISOIRE (0.59) : reprise de la base d'avant la séparation des projets. À retirer avec idbReprise.
// Usage : node tests/reprise.mjs
import fs from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const src = fs.readFileSync(new URL("../src/01-stockage.js", import.meta.url), "utf8");
const L = src.split("\n"), a = L.findIndex(l => l.includes("const idbOuvre")), z = L.findIndex(l => l.includes("async function idbSet"));
const code = L.slice(a, z + 1).join("\n") + "\nwindow.G = idbGet; window.S = idbSet;";
const b = await chromium.launch(); let bad = 0; const ok = (n, c, x = "") => { if (!c) bad++; console.log((c ? "ok  " : "NON ") + n, c ? "" : x); };
async function page(ctx) { const p = await ctx.newPage(); await p.route("**/*", r => r.fulfill({ contentType: "text/html", body: "<p>x" })); await p.goto("https://www.wiki-masters.com/"); return p; }
const vieux = "wiki" + "collector";
const pose = p => p.evaluate(n => new Promise((res, rej) => { const q = indexedDB.open(n, 1); q.onupgradeneeded = () => q.result.createObjectStore("kv"); q.onsuccess = () => { const d = q.result, t = d.transaction("kv", "readwrite"), s = t.objectStore("kv"); const c = {}; for (let i = 0; i < 11299; i++) c["c" + i] = { id: "c" + i, card: { t: "é" + i } }; s.put(c, "cards"); s.put({ name: "P", buf: new Uint8Array([1, 2, 3]).buffer }, "font"); t.oncomplete = () => { d.close(); res(); }; t.onerror = rej; }; }), vieux);
const bases = p => p.evaluate(async () => (await indexedDB.databases()).map(d => d.name).sort().join());
{ const c = await b.newContext(), p = await page(c); await pose(p); await p.addScriptTag({ content: code });
  const r = await p.evaluate(async () => { const [x, f] = await Promise.all([G("cards"), G("font")]); return [Object.keys(x).length, x.c42.card.t, f.name, f.buf.byteLength]; });
  ok("collection et police reprises", r.join() === "11299,é42,P,3", r.join());
  await p.evaluate(() => S("cards", { n: 1 })); await p.reload(); await p.addScriptTag({ content: code });
  ok("pas de 2e reprise par-dessus la nouvelle collection", await p.evaluate(async () => (await G("cards")).n) === 1);
  ok("ancienne base intacte", await p.evaluate(n => new Promise(res => { const q = indexedDB.open(n); q.onsuccess = () => { const g = q.result.transaction("kv").objectStore("kv").get("cards"); g.onsuccess = () => res(Object.keys(g.result).length); }; }), vieux) === 11299); await c.close(); }
{ const c = await b.newContext(), p = await page(c); await p.addScriptTag({ content: code });
  ok("nouveau joueur : vide, sans erreur", await p.evaluate(() => G("cards")) === undefined); await p.evaluate(() => S("cards", { n: 2 }));
  ok("nouveau joueur : écrit et relu", await p.evaluate(async () => (await G("cards")).n) === 2); ok("ancienne base pas créée", await bases(p) === "wikiui", await bases(p)); await c.close(); }
{ const c = await b.newContext(), p = await page(c); await pose(p); await p.evaluate(n => { const o = indexedDB.open.bind(indexedDB); window.KO = true; indexedDB.open = (x, v) => { if (x === n && window.KO) throw new Error("panne"); return o(x, v); }; }, vieux); await p.addScriptTag({ content: code });
  ok("panne : écriture refusée", await p.evaluate(() => S("cards", {}).then(() => "écrit", () => "refusé")) === "refusé");
  ok("puis nouvel essai réussi", await p.evaluate(async () => { window.KO = false; return Object.keys(await G("cards")).length; }) === 11299); await c.close(); }
await b.close(); console.log(bad ? bad + " ÉCHEC(S)" : "TOUT EST BON"); process.exit(bad ? 1 : 0);
