const menuButton = document.getElementById("headerMenuButton");
const sideMenu = document.getElementById("sideMenu");
const colorsButton = document.getElementById("menuCouleurs");
const colorsDialog = document.getElementById("section-interface-personnalisation");

function showMenu(open) {
  sideMenu.inert = !open;
  sideMenu.classList.toggle("is-visible", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
}

function openColors() {
  if (colorsDialog.open) return;
  menuButton.focus();
  showMenu(false);
  colorsDialog.showModal();
}

showMenu(false);
menuButton.addEventListener("click", () => showMenu(sideMenu.inert));
colorsButton.addEventListener("click", openColors);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !sideMenu.inert) {
    menuButton.focus();
    showMenu(false);
  }
});

if (location.pathname === "/") {
  const redirects = new Map(Array.from(sideMenu.querySelectorAll("a[data-legacy]")).flatMap(link =>
    link.dataset.legacy.split(" ").map(fragment => [fragment, link.href])
  ));

  function followLegacyFragment() {
    const destination = redirects.get(location.hash);
    if (destination) location.replace(destination);
    else if (location.hash === "#section-interface-personnalisation") openColors();
  }

  followLegacyFragment();
  window.addEventListener("hashchange", followLegacyFragment);
}
