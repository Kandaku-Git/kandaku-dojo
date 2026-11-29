const techniquePilotRoutes = Object.fromEntries(
  ["Age_Empi_Uchi", "Tekki_Shodan", "Heian_Godan"].map((id) => [
    id, `/techniques/${id.toLowerCase().replaceAll("_", "-")}/`
  ])
);

if (typeof module === "object") module.exports = techniquePilotRoutes;
