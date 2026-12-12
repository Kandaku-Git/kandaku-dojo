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
