module.exports = {
  navigation: require("../../scripts/site-navigation.js"),
  links: require("../../scripts/page-liens.js"),
  speedInsights: process.env.VERCEL === "1"
};
