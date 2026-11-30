const siteNavigation = [
  { type: "item", label: "Accueil",       buttonClass: "menu-item", dataSection: "accueil", url: "/" },
  { type: "item", label: "Techniques",    buttonClass: "menu-item", dataSection: "techniques-categories", url: "/techniques/" },
  { type: "item", label: "Vidéos",        buttonClass: "menu-item", dataSection: "videos", url: "/#section-videos" },
  { type: "item", label: "Lexique",       buttonClass: "menu-item", dataSection: "lexique", url: "/#section-lexique" },
  { type: "item", label: "Histoires",     buttonClass: "menu-item", dataSection: "histoires", url: "/#section-histoires" },
  { type: "item", label: "Liens",         buttonClass: "menu-item", dataSection: "liens", url: "/liens/" },
  { type: "item", label: "Tuto du site",  buttonClass: "menu-item", dataSection: "tuto", url: "/#section-tuto" },
  { type: "item", label: "Couleurs", buttonClass: "menu-item", dataSection: "interface-personnalisation", url: "/#section-interface-personnalisation" },
  { type: "item", label: "Me contacter",  buttonClass: "menu-item", dataSection: "contact", url: "/#section-contact" }
];

if (typeof module === 'object') module.exports = siteNavigation;
else window.MENUITEMS = siteNavigation;
