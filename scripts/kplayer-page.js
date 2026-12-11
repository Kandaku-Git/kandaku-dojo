const player = document.querySelector("[data-technique-id]");
const categories = player.dataset.categories.split(",");
const originCategory = new URLSearchParams(location.search).get("categorie");
const category = categories.includes(originCategory) ? originCategory : categories[0];

document.getElementById("mon-conteneur-wrapper").classList.add("is-visible");
new Diaporama(player.id, {
  technique: player.dataset.techniqueId,
  title: player.dataset.techniqueId,
  progressiveTechnique: "Heian_Godan",
  catalogueUrl: `/techniques/${category}/`
});
