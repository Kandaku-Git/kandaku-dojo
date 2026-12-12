"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { makeManifest } = require("./offline-manifest.cjs");
const loadShell = require("../src/_data/offlineShell.js");
const write = (target, bytes) => {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, bytes);
};

function publish(output) {
  const shell = loadShell();
  if (!shell.enabled) throw new Error("Sorties hors ligne réservées au Preview dev");
  const runtime = file => fs.readFileSync(path.join(__dirname, "offline-runtime", file), "utf8");
  const panel = Object.fromEntries(["commandes.js", "commandes.css"].map(file => {
    const url = "/_hors-ligne/" + file;
    const content = runtime(file);
    write(path.join(output, url.slice(1)), content);
    return [url, content];
  }));
  const { schema, reader, offlineShell, fiches, files } = makeManifest(path.resolve(output));
  const catalogIds = new Set(Object.keys(shell.pilot));
  for (const id of Object.keys(shell.pilot)) {
    for (const linked of fiches[id].withLinks.included) catalogIds.add(linked);
  }
  const pilotFiches = Object.fromEntries([...catalogIds].sort().map(id => [id, fiches[id]]));
  const categories = shell.categories.map(({ key, title }) => ({ key, title }));
  const landing = fs.readFileSync(path.join(output, "_hors-ligne/accueil/index.html"), "utf8");
  write(path.join(output, "navigation-hors-ligne/index.html"), landing);
  // Livrer la navigation et la métadonnée avec le worker, y compris pour un cache de l'ancien pilote.
  write(path.join(output, "kandaku-hors-ligne-sw.js"), runtime("worker.js") +
    "\nconst KANDAKU_PANEL = " + JSON.stringify(panel) +
    ";\nconst KANDAKU_LIBRARY = " + JSON.stringify({ fiches: pilotFiches, categories, landing }) + ";\n");
  const urls = new Set([...reader.urls, ...offlineShell.urls,
    ...Object.values(pilotFiches).flatMap(fiche => fiche.alone.urls)]);
  const entries = Object.fromEntries([...urls].sort().map(url => [url, files[url]]));
  // Les réponses HTML de Vercel peuvent contenir sa barre Preview. Les
  // exemplaires locaux sont livrés comme texte brut, inchangés et vérifiables.
  for (const entry of Object.values(entries)) {
    if (!entry.url.endsWith("/")) continue;
    entry.download = "/_hors-ligne/documents/" + entry.sha256 + ".txt";
    write(path.join(output, entry.download.slice(1)),
      fs.readFileSync(path.join(output, entry.url.slice(1), "index.html")));
  }
  write(path.join(output, "_hors-ligne", "manifeste.json"),
    JSON.stringify({ schema, pilot: shell.pilot, reader, shell: offlineShell, fiches: pilotFiches, categories, files: entries }));
}

module.exports = { publish };
