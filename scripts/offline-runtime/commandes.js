(() => {
  "use strict";
  const protocol = "kandaku-offline-1";
  const path = location.pathname;
  const view = new URL(location.href);
  const format = (bytes) => new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 1,
    style: "unit", unit: bytes >= 1048576 ? "megabyte" : "kilobyte"
  }).format(bytes / (bytes >= 1048576 ? 1048576 : 1024));
  const amount = (bytes) => bytes ? format(bytes) : "0 octet";
  const pilot = { Heian_Shodan: "kata", Hachiji_Dachi: "technique" };
  const list = document.querySelector("[data-offline-saved]");
  const status = document.querySelector("[data-offline-status]");
  const panels = new Map();
  let worker, busy = false, channel, nextMenu = 0;
  let shelf = { saved: [], inherited: [], bytes: 0 };

  function node(tag, label, parent) {
    const element = document.createElement(tag);
    if (label) element.textContent = label;
    parent?.append(element);
    return element;
  }

  function request(action, id, mode, onProgress) {
    const job = crypto.randomUUID();
    const port = new MessageChannel();
    let task;
    const result = new Promise((resolve, reject) => {
      port.port1.onmessage = ({ data }) => {
        if (data.progress) { onProgress?.(data.progress); return; }
        port.port1.close();
        if (data.error) reject(new Error(data.error));
        else resolve(data.result);
      };
      task = navigator.serviceWorker.controller || worker;
      task.postMessage({ protocol, action, id, mode, job }, [port.port2]);
    });
    return { result, cancel: () => task.postMessage({ protocol, action: "cancel", job }) };
  }

  function showMenu(ui, open) {
    if (open) for (const other of panels.values()) {
      if (other !== ui && !other.menu.hidden) showMenu(other, false);
    }
    ui.menu.hidden = !open;
    ui.toggle.setAttribute("aria-expanded", String(open));
    if (open) void estimate(ui);
  }

  document.addEventListener("click", (event) => {
    for (const ui of panels.values()) {
      if (!ui.menu.hidden && !ui.row.contains(event.target)) showMenu(ui, false);
    }
  });

  function attach(row) {
    if (panels.has(row)) return;
    const id = row.dataset.offlineFiche;
    const kind = pilot[id];
    const link = row.querySelector("a");
    if (!kind || !link) return;
    const title = link.querySelector(".line-metal-title") || link;
    const label = title.textContent.trim();
    const bar = node("div", "", row);
    bar.className = "offline-bar line-metal";
    link.classList.remove("line-metal");
    link.classList.add("offline-title", "technique-link");
    bar.append(link);
    const toggle = node("button", "⋯", bar);
    toggle.type = "button";
    toggle.className = "offline-toggle";
    toggle.setAttribute("aria-label", "Options hors ligne — " + label);
    toggle.setAttribute("aria-expanded", "false");
    const progress = node("progress", "", bar);
    progress.className = "offline-progress";
    progress.setAttribute("aria-label", "Progression de l'enregistrement de " + label);
    progress.hidden = true;
    const menu = node("div", "", row);
    menu.className = "offline-actions";
    menu.id = "offline-menu-" + (++nextMenu);
    menu.hidden = true;
    toggle.setAttribute("aria-controls", menu.id);
    const state = node("small", "", menu);
    const buttons = node("div", "", menu);
    buttons.className = "offline-action-list";
    const space = node("small", "", menu);
    const text = node("p", "", menu);
    text.setAttribute("role", "status");
    text.hidden = true;
    const cancel = node("button", "Annuler le téléchargement", menu);
    cancel.type = "button";
    cancel.hidden = true;
    const ui = { id, kind, row, bar, link, title, label, toggle, menu, state, buttons, space, text, progress, cancel };
    panels.set(row, ui);
    toggle.addEventListener("click", () => showMenu(ui, ui.menu.hidden));
    row.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !menu.hidden) {
        showMenu(ui, false);
        toggle.focus();
      }
    });
    paint(ui);
  }

  const entryFor = (id) => shelf.saved.find((item) => item.id === id);
  const inherited = (id) => shelf.inherited?.includes(id);

  function paintMode(ui, mode) {
    ui.bar.dataset.mode = mode;
    ui.title.textContent = ui.label + (mode === "solo" ? " (diagramme local)" : mode === "links" ? " (local)" : "");
  }

  function paint(ui) {
    const { id, kind, state, buttons } = ui;
    const entry = entryFor(id);
    const shared = inherited(id);
    const local = entry?.complete || shared;
    paintMode(ui, local ? kind === "kata" && entry?.mode === "solo" ? "solo" : "links" : "online");
    state.textContent = entry ? (!entry.complete ? "Enregistrement incomplet" : entry.mode === "links" ?
      "Kata et renvois enregistrés" : kind === "kata" ? "Kata seul enregistré" : "Technique enregistrée") :
      shared ? "Disponible avec le kata enregistré" : "Non enregistré · lecture en ligne";
    buttons.replaceChildren();
    function button(label, action, mode, estimating = false) {
      const el = node("button", label, buttons);
      el.type = "button";
      if (estimating) { el.dataset.mode = mode; el.dataset.label = label; }
      el.addEventListener("click", () => { void run(ui, action, mode); });
    }
    if (!entry || !entry.complete) {
      if (!entry) {
        button(kind === "kata" ? "Enregistrer le kata seul" : shared ? "Enregistrer la technique séparément" : "Enregistrer la technique", "save", "solo", true);
        if (kind === "kata") button("Enregistrer avec les renvois", "save", "links", true);
      }
    } else if (kind === "kata") {
      if (entry.mode === "solo") button("Ajouter les renvois", "save", "links", true);
      else button("Garder le kata seul", "downgrade");
    }
    if (entry) {
      button("Vérifier", "verify");
      button("Réparer", "repair");
      button("Supprimer l'enregistrement", "remove");
    }
    const url = new URL(ui.link.href, location.origin);
    url.searchParams.set("lecture", "en-ligne");
    const online = node("a", "Lire en ligne", buttons);
    online.className = "offline-online";
    online.href = url.pathname + url.search;
  }

  async function estimate(ui) {
    if (busy) return;
    try {
      const quota = await navigator.storage?.estimate?.();
      ui.space.textContent = "Lot enregistré : " + amount(shelf.bytes) +
        (quota?.quota && Number.isFinite(quota.usage) ? " · espace estimé libre : " + amount(Math.max(0, quota.quota - quota.usage)) : "");
    } catch { ui.space.textContent = "Espace du lot : " + amount(shelf.bytes); }
    for (const button of ui.buttons.querySelectorAll("button[data-mode]")) {
      if (ui.menu.hidden || busy) break;
      const label = button.dataset.label;
      button.textContent = label + " · estimation…";
      try {
        const result = await request("estimate", ui.id, button.dataset.mode).result;
        button.textContent = label + " · +" + amount(result.bytes);
      } catch { button.textContent = label + " · poids indisponible"; }
    }
  }

  function reconcile() {
    if (list) {
      for (const row of list.querySelectorAll("[data-offline-fiche]")) {
        if (!entryFor(row.dataset.offlineFiche)) { panels.delete(row); row.remove(); }
      }
      for (const item of shelf.saved) {
        if (Array.from(list.children).some(row => row.dataset.offlineFiche === item.id)) continue;
        const row = node("li", "", list);
        row.className = "offline-row";
        row.dataset.offlineFiche = item.id;
        row.dataset.offlineKind = item.kind;
        node("a", item.label, row).href = item.url;
        attach(row);
      }
    }
    if (status) {
      status.hidden = Boolean(shelf.saved.length);
      status.textContent = shelf.saved.length ? "" : "Aucune fiche enregistrée sur cet appareil.";
    }
    for (const ui of panels.values()) paint(ui);
  }

  async function load() {
    shelf = await request("status").result;
    reconcile();
  }

  function report(ui, message) {
    ui.text.textContent = message;
    ui.text.hidden = false;
  }

  function fill(ui, percent) {
    ui.progress.value = percent;
    ui.bar.style.setProperty("--offline-fill", percent + "%");
  }

  function endFill(ui) {
    ui.progress.hidden = true;
    delete ui.bar.dataset.transfer;
    ui.bar.style.removeProperty("--offline-fill");
  }

  async function run(ui, action, mode) {
    if (busy) return;
    busy = true;
    showMenu(ui, false);
    ui.toggle.focus();
    const downloading = action === "save" || action === "repair";
    if (downloading) {
      ui.bar.dataset.transfer = ui.kind === "technique" ? "links" : mode || entryFor(ui.id)?.mode || "solo";
      ui.progress.max = 100;
      fill(ui, 0);
      ui.progress.hidden = false;
    }
    report(ui, ["verify", "remove", "downgrade"].includes(action) ? "Contrôle du stockage…" : "Préparation du téléchargement…");
    const job = request(action, ui.id, mode, ({ done, total }) => {
      // Le worker peut encore rejeter la copie après avoir reçu le dernier octet.
      const percent = total ? Math.min(99, Math.floor(done / total * 100)) : 0;
      fill(ui, percent);
      report(ui, "Enregistrement — " + percent + "% · " + amount(done) + " / " + amount(total));
    });
    if (downloading) {
      ui.cancel.hidden = false;
      ui.cancel.onclick = () => { job.cancel(); ui.cancel.hidden = true; };
    }
    try {
      const result = await job.result;
      if (downloading) {
        paintMode(ui, ui.bar.dataset.transfer);
        fill(ui, 100);
        ui.cancel.hidden = true;
      }
      let output;
      if (action === "verify") output = result.valid ? "Fiche et socle vérifiés." :
        "Enregistrement incomplet (" + result.missing + " fichier(s)). Lance Réparer.";
      else if (action === "remove") output = "Enregistrement supprimé.";
      else if (action === "downgrade") output = "Kata seul conservé. Les techniques enregistrées séparément ne sont pas supprimées.";
      else if (action === "repair") output = result.files ?
        "Fiche réparée · " + result.files + " fichier(s) récupéré(s)." : "Aucune réparation nécessaire.";
      else output = "Enregistrement vérifié · " + amount(result.bytes) + " téléchargés.";
      const hold = downloading ? new Promise(resolve => setTimeout(() => {
        endFill(ui);
        resolve();
      }, 1000)) : Promise.resolve();
      try { await load(); }
      finally { await hold; }
      report(ui, output);
      if (action === "verify" && !result.valid) showMenu(ui, true);
      channel?.postMessage({ changed: true });
    } catch (error) {
      report(ui, error.message || "L'action a échoué. La copie précédente est conservée.");
      showMenu(ui, true);
    } finally {
      endFill(ui);
      ui.cancel.hidden = true;
      ui.cancel.onclick = null;
      busy = false;
    }
  }

  async function start() {
    if (!("serviceWorker" in navigator) || !("caches" in window) || !crypto.subtle) {
      throw new Error("Le stockage hors ligne n'est pas disponible dans ce navigateur.");
    }
    worker = navigator.serviceWorker.controller;
    if (!worker) {
      const registration = await navigator.serviceWorker.register("/kandaku-hors-ligne-sw.js", { updateViaCache: "none" });
      worker = registration.active || (await navigator.serviceWorker.ready).active;
    }
    if ("BroadcastChannel" in window) {
      channel = new BroadcastChannel("kandaku-offline-1");
      channel.onmessage = () => { if (!busy) void load().catch(() => {}); };
    }
    for (const row of document.querySelectorAll("[data-offline-fiche]")) attach(row);
    await load();
    // Un retour par l'historique peut restaurer une liste sans recharger la page.
    window.addEventListener("pageshow", ({ persisted }) => { if (persisted && !busy) void load().catch(() => {}); });
    const reader = document.querySelector("#mon-conteneur[data-technique-id]");
    const id = reader?.dataset.techniqueId;
    if (view.searchParams.get("lecture") === "en-ligne" && pilot[id]) {
      if (!entryFor(id) && !inherited(id)) return;
      void request("refresh", id).result.then(() => channel?.postMessage({ changed: true })).catch(() => {});
    }
  }
  void start().catch((error) => { if (status) { status.hidden = false; status.textContent = error.message; } });
})();
