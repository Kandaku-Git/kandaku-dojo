"use strict";

const fs = require("node:fs");
const path = require("node:path");
const loadCatalogue = require("../src/_data/catalogue.js");

const output = path.resolve("_site");
const catalogue = loadCatalogue();
const fiches = new Map(catalogue.fiches.map((fiche) => [fiche.id, fiche]));
const errors = [];
const missingByFiche = new Map();
const directoryEntries = new Map();
const checkedImages = new Set();
const targets = new Set();
let references = 0;

function entries(directory) {
  if (!directoryEntries.has(directory)) {
    try {
      directoryEntries.set(directory, fs.readdirSync(directory, { withFileTypes: true }));
    } catch (error) {
      if (!["ENOENT", "ENOTDIR"].includes(error.code)) throw error;
      directoryEntries.set(directory, []);
    }
  }
  return directoryEntries.get(directory);
}

function checkFile(relative, fiche = null) {
  const segments = relative.split("/");
  let directory = output;
  for (const [index, segment] of segments.entries()) {
    const last = index === segments.length - 1;
    const siblings = entries(directory);
    let entry = siblings.find((child) => child.name === segment);
    // NTFS peut réunir une fiche /fumikomi/ et son dossier d'images /Fumikomi/.
    // La casse de l'identifiant source et des fichiers reste contrôlée.
    if (!entry && process.platform === "win32" && index === 1 &&
        segments[0] === "techniques" && fiche?.url === "/techniques/" + segment.toLowerCase() + "/") {
      entry = siblings.find((child) => child.name === segment.toLowerCase());
    }
    const filename = path.join(directory, entry?.name ?? segment);
    if (!entry || (last ? !entry.isFile() : !entry.isDirectory())) {
      return "absent de la sortie ou casse incorrecte (" + relative + ")";
    }
    if (last && fs.statSync(filename).size === 0) return "fichier vide (" + relative + ")";
    directory = filename;
  }
  return null;
}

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

if (!fs.existsSync(output)) {
  console.error("[KPlayer] Le dossier _site est absent. Lance d’abord npm run build.");
  process.exitCode = 1;
} else {
  // Essai unique d'alerte : uniquement dans la sortie du déploiement Preview.
  if (process.env.VERCEL_ENV === "preview") {
    const sample = path.join(output, "techniques/Bassai_Dai/Bassai_Dai.js");
    const text = fs.readFileSync(sample, "utf8");
    const line = "Bassai_Dai_1_L1 Yoi";
    if (!text.includes(line)) throw new Error("Point d'injection du test introuvable");
    fs.writeFileSync(sample, text.replace(line, "Bassai_Dai_1_L1 <Cible de test KPlayer absente>"));
  }

  const fallbackProblem = checkFile("images/travaux.png");
  if (fallbackProblem) errors.push("Illustration de secours — " + fallbackProblem);

  for (const fiche of fiches.values()) {
    const resources = [];
    const scriptProblem = checkFile(fiche.script, fiche);
    if (scriptProblem) {
      resources.push(fiche.script);
      errors.push(fiche.title + " — données du KPlayer : " + scriptProblem);
    }
    for (const [index, image] of fiche.images.entries()) {
      checkedImages.add(image);
      const problem = checkFile(image, fiche);
      if (problem) {
        resources.push(image);
        errors.push(fiche.title + " — diapo " + (index + 1) + " — " + problem);
      }
    }
    if (resources.length) missingByFiche.set(fiche.id, resources);
  }

  for (const fiche of fiches.values()) {
    if (missingByFiche.get(fiche.id)?.includes(fiche.script)) continue;
    const script = fs.readFileSync(path.join(output, fiche.script), "utf8");
    let labels;
    try {
      labels = readLabels(script, fiche.id);
    } catch (error) {
      errors.push(fiche.title + " — " + fiche.script + " — " + error.message);
      continue;
    }
    for (const [index, image] of fiche.images.entries()) {
      const base = path.posix.basename(image).split(".")[0];
      for (const line of ["L1", "L2"]) {
        for (const { label, target } of links(labels.get(base + "_" + line) || labels.get("FIXE_" + line) || "")) {
          references++;
          targets.add(target);
          const origin = fiche.title + " — diapo " + (index + 1) + " (" + line + ") — « " + label + " »";
          if (!fiches.has(target)) {
            errors.push(origin + " — cible non publiée ou casse incorrecte (techniques/" + target + "/" + target + ".js)");
          } else if (missingByFiche.has(target)) {
            errors.push(origin + " — cible incomplète : " + missingByFiche.get(target).join(", "));
          }
        }
      }
    }
  }

  if (errors.length) {
    for (const error of errors) console.error("[KPlayer] " + error);
    console.error("[KPlayer] Contrôle échoué (" + errors.length + " erreurs).");
    process.exitCode = 1;
  } else {
    console.log("[KPlayer] " + fiches.size + " fiches, " + checkedImages.size + " illustrations et " +
      references + " renvois vers " + targets.size + " cibles vérifiés dans _site.");
  }
}
