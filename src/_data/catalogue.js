const fs = require("node:fs");
const source = require("../../scripts/techniques.js");

const slug = (value) => value.toLowerCase().replaceAll("_", "-").replaceAll(" ", "-");

function readFiche(id, fallbackTitle) {
  const folder = `techniques/${id}`;
  if (!fs.readdirSync("techniques").includes(id)) throw new Error(`Dossier absent ou mauvaise casse : ${folder}`);
  const entries = new Set(fs.readdirSync(folder));
  const requireFile = (name) => {
    const path = `${folder}/${name}`;
    if (!entries.has(name) || !fs.statSync(path).isFile()) throw new Error(`Ressource absente ou mauvaise casse : ${path}`);
    return path;
  };

  const script = requireFile(`${id}.js`);
  const text = fs.readFileSync(script, "utf8");
  const count = Number(text.match(/^\s*window\.COUNT\s*=\s*[`'"]?(\d+)/m)?.[1]);
  const extension = text.match(/^\s*window\.EXTENSION\s*=\s*[`'"](\.[a-z0-9]+)[`'"]/mi)?.[1] ?? ".webp";
  if (!Number.isSafeInteger(count) || count < 1) throw new Error(`COUNT invalide : ${script}`);
  const images = Array.from({length: count}, (_, i) => requireFile(`${id}_${i + 1}${extension}`));

  const title = fallbackTitle;
  const paragraph = text.match(/^window\.DESCRIPTION\s*=\s*`([^$`\x5c]*)`\s*;/m)?.[1]
    .split(/<br\s*\/?\s*>\s*<br\s*\/?\s*>/i)[0];
  // Seules les balises de mise en forme connues sont retirées.
  const plain = paragraph?.replace(/<\/?(?:b|strong|i|em|p|center)\s*>|<br\s*\/?\s*>/gi, " ")
    .replace(/\s+/g, " ").replace(/ +([,.])/g, "$1").trim();
  const fallback = !plain || /[<>]|&(?:#\w+|\w+);/.test(plain);
  return {
    id, title, description: fallback ? `Fiche illustrée de karaté Shotokan : ${title}.` : plain,
    fallback, script, images, categories: [], aliases: [],
    url: `/techniques/${slug(id)}/`
  };
}

module.exports = function () {
  const fiches = new Map();
  const ids = new Map();
  const labelsById = new Map();
  for (const {techniques} of source) {
    for (const {dataTechnique, label} of techniques) {
      if (!labelsById.has(dataTechnique)) labelsById.set(dataTechnique, []);
      labelsById.get(dataTechnique).push(label);
    }
  }
  const categories = source.map(({label, icon, description, intro, techniques}) => {
    const key = slug(label);
    if (!/^[a-z0-9-]+$/.test(key) || !fs.readdirSync("images").includes(icon.split("/").at(-1))) {
      throw new Error(`Catégorie ou icône invalide : ${label}`);
    }
    const entries = techniques.map(({label: name, dataTechnique: id}) => {
      if (id === "RetourLigne") return { separator: true };
      if (!name?.trim() || !/^[A-Za-z0-9]+(?:_[A-Za-z0-9]+)*$/.test(id ?? "")) {
        throw new Error(`Entrée invalide : ${label} / ${name}`);
      }
      const folded = id.toLowerCase();
      if (ids.has(folded) && ids.get(folded) !== id) throw new Error(`Identifiants en collision : ${id}`);
      ids.set(folded, id);
      if (!fiches.has(id)) {
        const labels = labelsById.get(id);
        const canonical = labels.find((text) => slug(text) === slug(id)) ?? labels[0];
        fiches.set(id, readFiche(id, canonical));
      }
      const fiche = fiches.get(id);
      if (!fiche.categories.includes(key)) fiche.categories.push(key);
      if (name !== fiche.title && !fiche.aliases.includes(name)) fiche.aliases.push(name);
      return { label: name, fiche };
    });
    return { key, title: label, icon, description, intro, entries, url: `/techniques/${key}/` };
  });

  for (const category of categories) {
    for (const entry of category.entries) {
      if (!entry.fiche) continue;
      const {url, categories: origins} = entry.fiche;
      entry.url = origins[0] === category.key ? url : `${url}?categorie=${category.key}`;
    }
  }
  return { categories, fiches: [...fiches.values()] };
};
