const menuButton = document.getElementById("headerMenuButton");
const sideMenu = document.getElementById("sideMenu");

function showMenu(open, immediate = false) {
  sideMenu.classList.toggle("is-closing-for-navigation", immediate);
  sideMenu.inert = !open;
  sideMenu.classList.toggle("is-visible", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
}

showMenu(false);
menuButton.addEventListener("click", () => showMenu(sideMenu.inert));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !sideMenu.inert) {
    menuButton.focus();
    showMenu(false);
  }
});

document.addEventListener("click", (event) => {
  if (sideMenu.inert || event.defaultPrevented || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

  const link = event.target.closest?.("a[href]");
  if (!(link instanceof HTMLAnchorElement) || link.hasAttribute("download") ||
      (link.target && link.target.toLowerCase() !== "_self")) return;

  const destination = new URL(link.href);
  if (destination.protocol !== "http:" && destination.protocol !== "https:") return;
  const current = new URL(location.href);
  if (destination.href.includes("#") &&
      destination.href.split("#")[0] === current.href.split("#")[0]) return;

  showMenu(false, true);
});

window.addEventListener("pagehide", (event) => {
  if (event.persisted && !sideMenu.inert) showMenu(false, true);
});

if (location.pathname === "/") {
  const redirects = new Map(Array.from(sideMenu.querySelectorAll("a[data-legacy]")).flatMap(link =>
    link.dataset.legacy.split(" ").map(fragment => [fragment, link.href])
  ));

  function followLegacyFragment() {
    const destination = redirects.get(location.hash);
    if (destination) location.replace(destination);
  }

  followLegacyFragment();
  window.addEventListener("hashchange", followLegacyFragment);
}

// Aller-retour catalogue → KPlayer → maison, dans le même onglet.
// Plusieurs lignes (Age Zuki, Oi Zuki…) peuvent ouvrir la même fiche.
(() => {
  const key = "kandaku:retour-catalogue";
  const list = document.querySelector(".techniques-list-lines");
  const frame = list?.closest(".main-content");
  const player = document.querySelector("#mon-conteneur[data-technique-id]");
  const plainClick = event => event.button === 0 && !event.ctrlKey && !event.metaKey &&
    !event.shiftKey && !event.altKey;
  let saved;
  try {
    saved = JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
  } catch { return; } // Le stockage peut être désactivé.

  function save(position) {
    try { sessionStorage.setItem(key, JSON.stringify(position)); }
    catch { /* Le lien reste utilisable même sans stockage. */ }
  }

  if (frame) {
    const links = Array.from(list.querySelectorAll("a.technique-line"));
    // La barre des trois points est ajoutée après le chargement de la liste.
    const offset = link => (link.closest(".offline-row") || link).getBoundingClientRect().top
      - frame.getBoundingClientRect().top;
    const link = links[saved?.index];
    // Les anciennes copies locales n'ont pas le gestionnaire de la maison.
    // Dans ce cas, vérifier que l'on revient de la fiche locale sélectionnée.
    const from = document.referrer && new URL(document.referrer);
    const localReturn = from && from.origin === location.origin &&
      from.pathname === saved?.fiche && from.searchParams.get("lecture") === "locale";
    if ((saved?.returning || localReturn) && link && saved.category === location.pathname &&
        link.pathname === saved.fiche && Number.isFinite(saved.top)) {
      // Si l'écran a changé de taille, garder la ligne dans la zone visible.
      const top = Math.max(0, Math.min(saved.top, frame.clientHeight - link.offsetHeight));
      frame.scrollTop += offset(link) - top;

      // La ligne reste en place quand le menu hors ligne est ajouté.
      const row = link.closest(".offline-row") || link;
      row.classList.add("is-returned");
      setTimeout(() => row.classList.remove("is-returned"), 1000);
    }

    list.addEventListener("click", event => {
      if (!plainClick(event)) return;
      const clicked = event.target.closest("a.technique-line, a.offline-reading");
      if (!clicked || clicked.target === "_blank") return;
      const row = clicked.closest(".offline-row")?.querySelector("a.technique-line") || clicked;
      save({ category: location.pathname, fiche: row.pathname, index: links.indexOf(row), top: offset(row) });
    }, true);
  } else if (player && saved?.fiche === location.pathname && !saved.returning) {
    // Le lecteur recrée le bouton lorsqu'on ouvre une technique depuis un kata.
    player.addEventListener("click", event => {
      const home = event.target.closest("#diaporama-home");
      if (plainClick(event) && home?.pathname === saved.category) {
        save({ ...saved, returning: true });
      }
    });
  }
})();
