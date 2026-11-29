const menuButton = document.getElementById("headerMenuButton");
const sideMenu = document.getElementById("sideMenu");

function showMenu(open) {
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
