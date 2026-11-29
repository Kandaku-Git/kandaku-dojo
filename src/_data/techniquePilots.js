const { readFileSync } = require("node:fs");
const routes = require("../../scripts/techniques-pilotes.js");

module.exports = function () {
  const catalogue = readFileSync("scripts/page-techniques.js", "utf8");
  const entries = [...catalogue.matchAll(/label:\s*"([^"]+)",\s*dataTechnique:\s*"([^"]+)"/g)];
  return Object.entries(routes).map(([id, url]) => {
    const title = entries.find((entry) => entry[2] === id)?.[1];
    if (!title) throw new Error(`Fiche pilote absente du catalogue : ${id}`);
    const source = readFileSync(`techniques/${id}/${id}.js`, "utf8");
    const firstParagraph = source.match(/^window\.DESCRIPTION\s*=\s*`([^$`\x5c]*)`\s*;/m)?.[1]
      .split(/<br\s*\/?\s*>\s*<br\s*\/?\s*>/i)[0];
    const description = firstParagraph?.replace(/<\/?b>/gi, "").replace(/\s+/g, " ").trim();
    return {
      id, url, title,
      description: description && !/[<>]/.test(description)
        ? description : `Fiche illustrée de ${title} en karaté Shotokan.`
    };
  });
};
