const filters = document.querySelectorAll("[data-video-filter]");
const grid = document.getElementById("videosGrid");
const videos = grid.querySelectorAll("[data-category]");

document.querySelector(".video-filters").hidden = false;
document.querySelector(".videos-controls").hidden = false;
grid.hidden = true;

for (const filter of filters) {
  filter.addEventListener("click", () => {
    for (const button of filters) {
      const active = button === filter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    }
    for (const video of videos) {
      video.hidden = video.dataset.category !== filter.dataset.videoFilter;
    }
    grid.hidden = false;
  });
}
