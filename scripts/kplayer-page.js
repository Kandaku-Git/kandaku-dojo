const player = document.querySelector("[data-technique-id]");

new Diaporama(player.id, {
  technique: player.dataset.techniqueId,
  title: player.dataset.techniqueTitle,
  catalogueUrl: "/#section-techniques-categories"
});
