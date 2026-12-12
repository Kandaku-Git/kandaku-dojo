"use strict";

const path = require("node:path");

function readLabels(script, id) {
  const definitions = [...script.matchAll(/^[ \t]*window\.(DONNEES(?:_[A-Za-z0-9_]+)?)[ \t]*=/gm)];
  const definition = definitions.findLast((match) => match[1] === "DONNEES") ??
    definitions.findLast((match) => match[1] === "DONNEES_" + id.toUpperCase());
  if (!definition) throw new Error("déclaration DONNEES introuvable");
  // Les fiches stockent leurs légendes sous forme de littéral statique.
  // Une déclaration calculée doit être signalée, jamais exécutée ou ignorée.
  const quoted = /^\s*`([^`\\]*)`\s*;/.exec(script.slice(definition.index + definition[0].length));
  if (!quoted || quoted[1].includes("${")) throw new Error("DONNEES doit être un littéral statique sans échappement");
  const labels = new Map();
  for (const line of quoted[1].split("\n")) {
    const row = /^([a-zA-Z0-9_-]+)(.*)$/.exec(line.trim());
    if (row && /_L[12]$/.test(row[1])) labels.set(row[1], row[2].trim());
  }
  return labels;
}

function* links(text) {
  for (const match of text.matchAll(/<<([^>]+)>><([^>]+)>|<([^>]+)>/g)) {
    const label = (match[1] ?? match[3]).trim();
    const raw = (match[2] ?? match[3]).trim();
    if (match[3] && (raw.startsWith("span") || raw.startsWith("/span"))) continue;
    if (raw) yield { label, target: raw.replace(/\s+/g, "_") };
  }
}

function* referencesForFiche(script, fiche) {
  const labels = readLabels(script, fiche.id);
  for (const [index, image] of fiche.images.entries()) {
    const base = path.posix.basename(image).split(".")[0];
    for (const line of ["L1", "L2"]) {
      for (const link of links(labels.get(base + "_" + line) || labels.get("FIXE_" + line) || "")) {
        yield { ...link, index, line };
      }
    }
  }
}

module.exports = { referencesForFiche };
