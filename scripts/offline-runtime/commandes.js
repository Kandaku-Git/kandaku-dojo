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
  let worker, busy = false, channel;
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

  function attach(row) {
    if (panels.has(row)) return;
    const id = row.dataset.offlineFiche;
    const kind = pilot[id];
    if (!kind) return;
    const title = row.querySelector("a, span")?.textContent.trim() || id;
    const details = node("details", "", row);
    details.className = "offline-options";
    const toggle = node("summary", "⋯", details);
    toggle.setAttribute("aria-label", "Options hors ligne — " + title);
    const menu = node("div", "", details);
    menu.className = "offline-actions";
    const badge = node("span", "", row);
    badge.className = "offline-badge";
    badge.hidden = true;
    const feedback = node("div", "", row);
    feedback.className = "offline-feedback";
    const text = node("span", "", feedback);
    text.setAttribute("role", "status");
    const progress = node("progress", "", feedback);
    progress.setAttribute("aria-label", "Progression de l'enregistrement de " + title);
    progress.hidden = true;
    const cancel = node("button", "Annuler le téléchargement", feedback);
    cancel.type = "button";
    cancel.hidden = true;
    const ui = { id, kind, row, details, toggle, menu, badge, text, progress, cancel };
    panels.set(row, ui);
    details.addEventListener("toggle", () => {
      if (!details.open) return;
      for (const other of panels.values()) if (other !== ui) other.details.open = false;
      void estimate(ui);
    });
    details.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && details.open) { details.open = false; toggle.focus(); }
    });
    paint(ui);
  }

  const entryFor = (id) => shelf.saved.find((item) => item.id === id);
  const inherited = (id) => shelf.inherited?.includes(id);

  function paint(ui) {
    const { id, kind, badge, menu } = ui;
    const entry = entryFor(id);
    const shared = inherited(id);
    const state = entry ? (!entry.complete ? "Enregistrement incomplet" : entry.mode === "links" ?
      "Kata et renvois enregistrés" : kind === "kata" ? "Kata seul enregistré" : "Technique enregistrée") :
      shared ? "Disponible avec le kata enregistré" : "";
    badge.textContent = state;
    badge.hidden = !state;
    badge.dataset.mode = entry && !entry.complete ? "incomplete" : kind === "technique" ? "technique" : entry?.mode || "solo";
    menu.replaceChildren();
    function button(label, action, mode, estimating = false) {
      const el = node("button", label, menu);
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
    const originLink = ui.row.querySelector("a:not(.offline-online)");
    const url = new URL(originLink?.href || entry?.url || path, location.origin);
    url.searchParams.set("lecture", "en-ligne");
    const online = node("a", "Lire en ligne", menu);
    online.className = "offline-online";
    online.href = url.pathname + url.search;
    const space = node("small", "", menu);
    space.dataset.space = "";
  }

  async function estimate(ui) {
    if (busy) return;
    const space = ui.menu.querySelector("[data-space]");
    if (space) {
      try {
        const quota = await navigator.storage?.estimate?.();
        space.textContent = "Lot enregistré : " + amount(shelf.bytes) +
          (quota?.quota && Number.isFinite(quota.usage) ? " · espace estimé libre : " + amount(Math.max(0, quota.quota - quota.usage)) : "");
      } catch { space.textContent = "Espace du lot : " + amount(shelf.bytes); }
    }
    for (const button of ui.menu.querySelectorAll("button[data-mode]")) {
      if (!ui.details.open || busy) break;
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
    if (status) status.textContent = shelf.saved.length ?
      shelf.saved.length + (shelf.saved.length === 1 ? " fiche enregistrée · " : " fiches enregistrées · ") + amount(shelf.bytes) :
      "Aucune fiche enregistrée sur cet appareil.";
    for (const ui of panels.values()) paint(ui);
  }

  async function load() {
    shelf = await request("status").result;
    reconcile();
  }

  async function run(ui, action, mode) {
    if (busy) return;
    busy = true;
    const saveMode = mode || entryFor(ui.id)?.mode;
    ui.details.open = false;
    ui.toggle.focus();
    ui.progress.dataset.mode = ui.kind === "technique" ? "technique" : saveMode || "solo";
    ui.text.textContent = ["verify", "remove", "downgrade"].includes(action) ? "Contrôle du stockage…" : "Préparation du téléchargement…";
    const job = request(action, ui.id, mode, ({ done, total }) => {
      ui.progress.hidden = false;
      ui.progress.max = total || 1;
      ui.progress.value = total ? done : 1;
      ui.text.textContent = "Enregistrement — " + (total ? Math.floor(done / total * 100) : 100) + "% · " + amount(done) + " / " + amount(total);
    });
    if (action === "save" || action === "repair") {
      ui.cancel.hidden = false;
      ui.cancel.onclick = () => { job.cancel(); ui.cancel.hidden = true; };
    }
    try {
      const result = await job.result;
      let output;
      if (action === "verify") output = result.valid ? "Fiche et socle vérifiés." :
        "Enregistrement incomplet (" + result.missing + " fichier(s)). Lance Réparer.";
      else if (action === "remove") output = "Enregistrement supprimé.";
      else if (action === "downgrade") output = "Kata seul conservé. Les techniques enregistrées séparément ne sont pas supprimées.";
      else if (action === "repair") output = result.files ?
        "Fiche réparée · " + result.files + " fichier(s) récupéré(s)." : "Aucune réparation nécessaire.";
      else output = "Enregistrement vérifié · " + amount(result.bytes) + " téléchargés.";
      await load();
      if (ui.row.isConnected) ui.text.textContent = output;
      else if (status) status.textContent += " " + output;
      channel?.postMessage({ changed: true });
    } catch (error) {
      ui.text.textContent = error.message || "L'action a échoué. La copie précédente est conservée.";
    } finally {
      ui.progress.hidden = true;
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
    const reader = document.querySelector("#mon-conteneur[data-technique-id]");
    const id = reader?.dataset.techniqueId;
    if (view.searchParams.get("lecture") === "en-ligne" && pilot[id]) {
      const ui = [...panels.values()].find((item) => item.id === id);
      if (!entryFor(id) && !inherited(id)) return;
      // Ne retarde pas le démarrage du KPlayer et ne touche pas à son document.
      void request("refresh", id).result.then(async (result) => {
        if (ui) ui.text.textContent = result.files ?
          "Copie hors ligne mise à jour · " + result.files + " fichier(s)." : "Copie hors ligne déjà à jour.";
        await load();
        channel?.postMessage({ changed: true });
      }).catch(() => { if (ui) ui.text.textContent = "Lecture en ligne. La copie hors ligne précédente est conservée."; });
    }
  }
  void start().catch((error) => { if (status) status.textContent = error.message; });
})();
