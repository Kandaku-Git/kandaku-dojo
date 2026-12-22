function initTutoImageZoom() {
  const images = document.querySelectorAll(".js-tuto-zoomable");
  if (!images.length) return;

  let overlay = null;

  function closeOverlay() {
    if (overlay) {
      overlay.remove();
      overlay = null;
    }
  }

  images.forEach((img) => {
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    function toggleZoom() {
      if (overlay) {
        closeOverlay();
        return;
      }

      overlay = document.createElement("div");
      overlay.className = "tuto-image-overlay";

      const bigImg = document.createElement("img");
      bigImg.src = img.src;
      bigImg.alt = img.alt || "";

      overlay.appendChild(bigImg);
      document.body.appendChild(overlay);

      overlay.addEventListener("click", closeOverlay);
    }
    img.addEventListener("click", toggleZoom);
    img.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleZoom();
      }
    });
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeOverlay();
  });
}


initTutoImageZoom();

function initTutoVideo() {
  const link = document.querySelector("[data-tuto-video]");
  const dialog = document.getElementById("tuto-player");
  if (!link || !dialog?.showModal) return;

  const video = dialog.querySelector("video");
  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    video.pause();
    video.removeAttribute("src");
    video.load();
  });

  // Sortir du plein écran rend directement le sommaire du tutoriel.
  video.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && dialog.open) dialog.close();
  });
  video.addEventListener("webkitendfullscreen", () => dialog.close());

  link.addEventListener("click", event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
    video.src = link.href;
    // Sur iPhone, le lecteur natif peut nécessiter les métadonnées.
    if (!video.requestFullscreen && video.webkitEnterFullscreen) {
      video.addEventListener("loadedmetadata", () => {
        if (!dialog.open) return;
        try { video.webkitEnterFullscreen(); } catch { /* Le dialogue reste utilisable. */ }
      }, { once: true });
    }
    video.play().catch(() => { /* Lecture manuelle possible avec les commandes natives. */ });
    if (video.requestFullscreen) video.requestFullscreen().catch(() => {});
  });
}

initTutoVideo();
