"use strict";

function target({ VERCEL_ENV: environment, VERCEL_GIT_COMMIT_REF: branch }) {
  const preview = environment === "preview";
  const production = environment === "production" && branch === "main";
  return {
    visitors: production || preview,
    diagnostics: preview && branch === "dev",
    noindex: !production
  };
}

module.exports = { target, current: target(process.env) };
