(() => {
  const key = "kandaku-dojo:couleurs";
  const variables = ["--color-bg", "--color-accent"];
  const style = document.documentElement.style;
  const valid = (value) => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
  let colors = {};

  try {
    const stored = JSON.parse(localStorage.getItem(key));
    if (stored && typeof stored === "object" &&
        Object.entries(stored).every(([name, value]) => variables.includes(name) && valid(value))) {
      colors = stored;
    }
  } catch {
    // Le thème CSS reste disponible si le stockage est inaccessible.
  }

  for (const name of variables) {
    if (colors[name]) style.setProperty(name, colors[name]);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const controls = [...document.querySelectorAll("#theme-form input[data-css-var]")];
    for (const input of controls) {
      const name = input.dataset.cssVar;
      if (!variables.includes(name)) continue;
      input.value = colors[name] ?? input.defaultValue;
      input.addEventListener("input", () => {
        if (!valid(input.value)) return;
        colors[name] = input.value;
        style.setProperty(name, input.value);
        try { localStorage.setItem(key, JSON.stringify(colors)); } catch { /* Session courante. */ }
      });
    }
    document.getElementById("theme-form")?.addEventListener("reset", () => {
      colors = {};
      for (const name of variables) style.removeProperty(name);
      try { localStorage.removeItem(key); } catch { /* Session courante. */ }
    });
  });
})();
