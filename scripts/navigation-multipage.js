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
