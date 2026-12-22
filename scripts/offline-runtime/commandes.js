(() => {
  "use strict";
  const protocol = "kandaku-offline-1";
  const view = new URL(location.href);
  const offline = document.body.hasAttribute("data-offline-shell");
  const landing = "/navigation-hors-ligne/";
  const pilot = /* catalogue */ {};
  const list = document.querySelector("[data-offline-saved]");
  const status = document.querySelector("[data-offline-status]");
  const panels = new Map();
  let worker, busy = false, opening = false, nextMenu = 0, channel;
  let shelf = { saved: [], preferences: {}, categories: [] };
  const entryFor = (id) => shelf.saved.find(item => item.id === id);
  const routeWith = (href, mode, fromOfflineCategory) => {
    const url = new URL(href, location.origin);
    url.searchParams.set("lecture", mode === "local" ? "locale" : "en-ligne");
    if (mode === "local" && fromOfflineCategory) url.searchParams.set("retour-hors-ligne", fromOfflineCategory);
    if (management && expandedType) url.searchParams.set("retour-gestion", expandedType.key);
    return url.pathname + url.search + url.hash;
  };
  const offlineCategory = () => view.searchParams.get("categorie") ??
    (/^\/techniques\/([a-z0-9-]+)\/$/.exec(view.pathname)?.[1] || null);
  const categoryRoute = (key) => landing + "?categorie=" + encodeURIComponent(key);

  function node(tag, label, parent) {
    const element = document.createElement(tag);
    if (label) element.textContent = label;
    parent?.append(element);
    return element;
  }

  function request(action, id, mode, onProgress, temporary) {
    const job = crypto.randomUUID();
    const port = new MessageChannel();
    const task = navigator.serviceWorker.controller || worker;
    const result = new Promise((resolve, reject) => {
      port.port1.onmessage = ({ data }) => {
        if (data.progress) { onProgress?.(data.progress); return; }
        port.port1.close();
        if (data.error) reject(Object.assign(new Error(data.error), { temporary: data.temporary }));
        else resolve(data.result);
      };
      task.postMessage({ protocol, action, id, mode, job, temporary }, [port.port2]);
    });
    return { result, cancel: () => task.postMessage({ protocol, action: "cancel", job }) };
  }

  function popup(message) {
    return new Promise(resolve => {
      const dialog = node("dialog", "", document.body);
      dialog.className = "offline-popup";
      dialog.setAttribute("aria-label", message);
      node("p", message, dialog);
      const button = node("button", "Fermer", dialog);
      button.type = "button";
      dialog.addEventListener("click", () => dialog.close());
      dialog.addEventListener("close", () => { dialog.remove(); resolve(); }, { once: true });
      dialog.showModal();
    });
  }

  function positionFicheMenu({ row, menu }) {
    const frame = row.closest(".main-content")?.getBoundingClientRect();
    const bounds = row.getBoundingClientRect();
    const above = bounds.top - (frame?.top ?? 0);
    const below = Math.min(frame?.bottom ?? innerHeight, innerHeight) - bounds.bottom;
    const needed = menu.offsetHeight + 8;
    menu.classList.toggle("opens-above", below < needed && above >= needed);
    if (above < needed && below < needed) menu.scrollIntoView({ block: "nearest" });
  }

  function showMenu(ui, open) {
    if (open) for (const other of panels.values()) {
      if (other !== ui && !other.menu.hidden) showMenu(other, false);
    }
    ui.menu.hidden = !open;
    if (open) positionFicheMenu(ui);
    ui.toggle.setAttribute("aria-expanded", String(open));
  }

  document.addEventListener("click", event => {
    for (const ui of panels.values()) {
      if (!ui.menu.hidden && !ui.row.contains(event.target) && !event.target.closest(".offline-popup")) showMenu(ui, false);
    }
  });

  function plainClick(event) {
    return !event.defaultPrevented && !event.button && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
  }

  function localMode(entry) {
    return entry.kind === "kata" && entry.mode === "solo" ? "solo" : "links";
  }

  function labelMode(ui, mode) {
    ui.bar.dataset.mode = mode;
    ui.title.textContent = ui.label + (mode === "solo" || mode === "links" ? " (local)" : "");
  }

  function attach(row) {
    if (panels.has(row)) return;
    const id = row.dataset.offlineFiche;
    const kind = pilot[id] ?? entryFor(id)?.kind;
    const link = row.querySelector("a");
    if (!kind || !link) return;
    const title = link.querySelector(".line-metal-title") || link;
    const label = title.textContent.trim();
    const href = link.getAttribute("href");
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
    progress.max = 100;
    progress.hidden = true;
    const menu = node("div", "", row);
    menu.className = "offline-actions";
    menu.id = "offline-menu-" + (++nextMenu);
    menu.hidden = true;
    toggle.setAttribute("aria-controls", menu.id);
    const state = node("small", "", menu);
    const buttons = node("div", "", menu);
    buttons.className = "offline-action-list";
    const text = node("p", "", menu);
    text.setAttribute("role", "status");
    text.hidden = true;
    const cancel = node("button", "Annuler le téléchargement", menu);
    cancel.type = "button";
    cancel.hidden = true;
    const ui = { id, kind, row, bar, link, href, title, label, toggle, menu, state, buttons, text, progress, cancel };
    panels.set(row, ui);
    toggle.addEventListener("click", () => showMenu(ui, menu.hidden));
    row.addEventListener("keydown", event => {
      if (event.key === "Escape" && !menu.hidden) { showMenu(ui, false); toggle.focus(); }
    });
    link.addEventListener("click", event => {
      if (!plainClick(event) || ui.bar.dataset.mode !== "online" || toggle.hidden) return;
      event.preventDefault();
      void openReader(ui, "online", false);
    });
    paint(ui);
  }

  function paint(ui) {
    const { id, kind, state, buttons, link, toggle, href } = ui;
    const entry = entryFor(id);
    const available = Boolean(entry?.complete);
    const selected = available && (offline || shelf.preferences[id] !== "online") ? "local" : "online";
    labelMode(ui, selected === "local" ? localMode(entry) : "online");
    toggle.hidden = offline ? !entry || entry.protected : !pilot[id] && !entry;
    link.href = toggle.hidden && !available ? href : routeWith(href, selected, offline ? offlineCategory() : null);
    if (toggle.hidden) showMenu(ui, false);
    state.hidden = offline;
    state.textContent = !entry ? "Non enregistré - Lecture en ligne" : !available ? "Enregistrement incomplet" :
      kind === "kata" ? entry.mode === "links" ? "Kata détaillé enregistré" : "Kata enregistré" : "Technique enregistrée";
    buttons.replaceChildren();
    function group() {
      const el = node("div", "", buttons);
      el.className = "offline-action-group";
      return el;
    }
    function command(parent, label, action, mode) {
      const el = node("button", label, parent);
      el.type = "button";
      el.addEventListener("click", () => { void run(ui, action, mode); });
    }
    function reading(parent, label, choice, tint) {
      const el = node("a", label, parent);
      el.href = routeWith(href, choice);
      el.className = "offline-reading";
      el.dataset.mode = tint;
      el.addEventListener("click", event => {
        if (!plainClick(event)) return;
        event.preventDefault();
        void openReader(ui, choice, true);
      });
    }
    if (!offline) {
      if (navigator.onLine || available) {
        const read = group();
        if (navigator.onLine) reading(read, "Lecture en ligne", "online", "online");
        if (available) reading(read, "Lecture locale", "local", localMode(entry));
      }
      const saves = group();
      if (kind === "kata") {
        if (!entry?.diagramReady) command(saves, "Enregistrer le kata", "save", "solo");
        if (!available || entry.mode !== "links") command(saves, "Enregistrer le kata détaillé", "save", "links");
      } else if (!available && pilot[id]) command(saves, "Enregistrer la technique", "save", "solo");
      if (entry) command(saves, "Recharger", "reload");
      if (!saves.childElementCount) saves.remove();
    }
    if (entry && !entry.protected) command(group(), offline ? "Supprimer" : "Supprimer l'enregistrement", "remove");
  }

  async function checkServer(href) {
    if (!navigator.onLine) return null;
    try {
      const result = await fetch(href, { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(6000) });
      return [502, 503, 504].includes(result.status) || (result.redirected && new URL(result.url).origin !== location.origin) ? null : result;
    } catch { return null; }
  }

  async function openReader(ui, mode, remember) {
    if (opening) return;
    opening = true;
    showMenu(ui, false);
    const href = routeWith(ui.href, mode);
    try {
      if (mode === "online") {
        const response = await checkServer(href);
        if (!response) {
          ui.bar.dataset.error = "network";
          await popup("Connexion réseau impossible");
          delete ui.bar.dataset.error;
          labelMode(ui, "online");
          location.assign(landing);
          return;
        }
        // Un 404 est une réponse serveur et doit rester une vraie page introuvable.
        if (!response.ok) { location.assign(href); return; }
      }
      if (remember) await request("preference", ui.id, mode).result;
      location.assign(href);
    } catch (error) {
      await popup(error.message);
    } finally { opening = false; }
  }

  function offlineView() {
    const nav = document.querySelector("[data-offline-categories]");
    const heading = document.querySelector("[data-offline-category-view]");
    const key = offlineCategory();
    const complete = shelf.saved.filter(item => item.complete);
    const groups = shelf.categories.filter(category => complete.some(item => item.categories.includes(category.key)));
    const category = groups.find(item => item.key === key);
    nav.hidden = !groups.length;
    nav.replaceChildren();
    heading.hidden = !category;
    if (category) heading.querySelector("h2").textContent = category.title;
    for (const item of groups) {
      const tile = node("a", item.title, nav);
      tile.href = categoryRoute(item.key);
      if (item === category) tile.setAttribute("aria-current", "page");
    }
    status.hidden = Boolean(groups.length);
    status.textContent = groups.length ? "" : "Aucune fiche enregistrée sur cet appareil.";
    return category ? complete.filter(item => item.categories.includes(category.key)) : [];
  }

  const savedTypes = [
    { key: "techniques", label: "Techniques", singular: "Technique", count: "tech-count", matches: item => item.kind === "technique" },
    { key: "diagrammes", label: "Katas", singular: "Kata", count: "solo-count", matches: item => item.kind === "kata" && item.mode === "solo" },
    { key: "katas", label: "Katas détaillés", singular: "Kata détaillé", count: "kata-count", matches: item => item.mode === "links" }
  ];
  const selectedType = savedTypes.find(type => type.key === view.searchParams.get("type"));
  const savedOfType = type => shelf.saved.filter(item => item.complete && type.matches(item));

  function filteredView() {
    const title = document.querySelector("#fiches-title, [data-offline-category-view] h2");
    title.parentElement.hidden = false;
    title.textContent = "Mes fiches hors ligne — " + selectedType.label;
    const items = savedOfType(selectedType);
    status.hidden = Boolean(items.length);
    status.textContent = items.length ? "" : "Aucune fiche enregistrée dans cette catégorie.";
    return items;
  }

  let expandedType = selectedType;
  const labelOrder = new Intl.Collator("fr", { sensitivity: "base", numeric: true });
  function storageView() {
    const items = expandedType ? savedOfType(expandedType) : [];
    byId("saved-results").hidden = !expandedType;
    byId("saved-empty").hidden = Boolean(items.length);
    return items.sort((a, b) => labelOrder.compare(a.label, b.label) || a.id.localeCompare(b.id, "fr"));
  }

  function reconcile() {
    if (list) {
      const items = management ? storageView() : selectedType ? filteredView() : offline ? offlineView() : shelf.saved;
      const labels = new Map(items.map(item => [item.id, item.label]));
      const rows = new Map();
      for (const row of list.querySelectorAll("[data-offline-fiche]")) {
        const id = row.dataset.offlineFiche;
        if (labels.has(id) && labels.get(id) === panels.get(row)?.label) rows.set(id, row);
        else { panels.delete(row); row.remove(); }
      }
      for (const [index, item] of items.entries()) {
        let row = rows.get(item.id);
        if (!row) {
          row = node("li");
          row.className = "offline-row";
          row.dataset.offlineFiche = item.id;
          node("a", item.label, row).href = item.url;
        }
        // Un autre onglet peut ajouter une fiche au début ou au milieu de la liste ouverte.
        const current = list.children[index] ?? null;
        if (row !== current) list.insertBefore(row, current);
        attach(row);
      }
      if (!management && !offline && !selectedType) {
        status.hidden = Boolean(items.length);
        status.textContent = items.length ? "" : "Aucune fiche enregistrée sur cet appareil.";
      }
    } else {
      for (const row of document.querySelectorAll("[data-offline-fiche]")) attach(row);
    }
    for (const ui of panels.values()) paint(ui);
  }

  const management = document.querySelector("[data-storage]");
  const byId = id => document.getElementById(id);
  const size = bytes => bytes < 1000 ? bytes + " o" :
    new Intl.NumberFormat("fr", { maximumFractionDigits: 2 }).format(bytes / (bytes < 1e6 ? 1e3 : 1e6)) +
      (bytes < 1e6 ? " ko" : " Mo");
  let generation = 0;
  async function summary() {
    const current = ++generation;
    const save = byId("save-all"), clear = byId("clear-all");
    save.disabled = true;
    for (const type of savedTypes) {
      const count = savedOfType(type).length;
      const number = byId(type.count);
      number.textContent = count;
      number.parentElement.replaceChildren(number, " " + (count > 1 ? type.label : type.singular));
    }
    const storage = await request("storage").result;
    if (storage.bytes === undefined) throw new Error("Mise à jour du Dojo en cours. Rechargez cette page.");
    const quota = await navigator.storage?.estimate?.().catch(() => null);
    if (current !== generation) return;
    const amount = bytes => size(bytes).replace(" ", "\u00a0");
    byId("storage-size").textContent = "Fichiers du Dojo ≈ " + amount(storage.bytes) +
      (quota?.quota ? "\nEspace libre restant ≈ " + amount(Math.max(0, quota.quota - quota.usage)) : "");
    clear.disabled = !storage.bytes && !shelf.saved.length && !storage.interrupted;
    save.textContent = storage.interrupted ? "Reprendre" : "Tout enregistrer";
    const remaining = byId("remaining");
    remaining.textContent = "Calcul du volume restant…";
    try {
      if (!navigator.onLine) throw new Error("Hors connexion.");
      const estimate = await request("estimateAll").result;
      if (current !== generation) return;
      remaining.textContent = "Toutes les techniques et tous les katas détaillés · Reste à télécharger ≈ " + size(estimate.bytes);
      save.disabled = false;
    } catch (error) {
      if (current === generation) remaining.textContent = error.message + " Réessayez en ligne.";
    }
  }

  async function manage(action) {
    if (busy) return;
    const saving = action === "saveAll";
    if (!saving && !confirm("Supprimer toutes les fiches et tous les fichiers hors ligne du Dojo sur cet appareil ?")) return;
    busy = true;
    generation++;
    const stop = byId("stop-all"), bar = management.querySelector("progress");
    byId("save-all").disabled = byId("clear-all").disabled = true;
    stop.hidden = bar.hidden = !saving;
    bar.removeAttribute("value");
    status.textContent = saving ? "Vérification des fichiers…" : "Suppression…";
    const job = request(action, null, null, ({ done, total }) => {
      bar.max = total;
      bar.value = done;
      status.textContent = done + " / " + total + " fiches vérifiées";
    });
    stop.onclick = job.cancel;
    window.addEventListener("pagehide", job.cancel);
    try {
      const result = await job.result;
      status.textContent = saving ? (result.files ? "Toutes les fiches sont enregistrées." : "Toutes les fiches sont à jour.") :
        "Tous les téléchargements du Dojo ont été supprimés.";
    } catch (error) {
      status.textContent = error.message;
    } finally {
      window.removeEventListener("pagehide", job.cancel);
      stop.hidden = bar.hidden = true;
      busy = false;
      channel?.postMessage({ changed: true });
      await load();
    }
  }

  async function load() {
    const result = await request("status").result;
    shelf = { preferences: {}, categories: [], ...result };
    if (!result.preferences && !offline && navigator.onLine) {
      void navigator.serviceWorker.getRegistration().then(registration => registration?.update()).catch(() => {});
    }
    reconcile();
    if (management) {
      try { await summary(); }
      catch (error) { status.textContent = error.message; }
    }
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
    const downloading = action === "save" || action === "reload";
    if (downloading) {
      ui.bar.dataset.transfer = ui.kind === "technique" ? "links" : mode || entryFor(ui.id)?.mode || "solo";
      fill(ui, 0);
      ui.progress.hidden = false;
      report(ui, "Préparation du téléchargement…");
    }
    const job = request(action, ui.id, mode, ({ done, total }) => {
      const percent = total ? Math.min(99, Math.floor(done / total * 100)) : 0;
      fill(ui, percent);
      report(ui, "Enregistrement — " + percent + "%");
    });
    if (downloading) {
      ui.cancel.hidden = false;
      ui.cancel.onclick = () => { job.cancel(); ui.cancel.hidden = true; };
    }
    try {
      const result = await job.result;
      if (downloading) {
        fill(ui, 100);
        ui.cancel.hidden = true;
      }
      const hold = downloading ? new Promise(resolve => setTimeout(() => { endFill(ui); resolve(); }, 1000)) : Promise.resolve();
      try { await load(); }
      finally { await hold; }
      report(ui, action === "remove" ? "Enregistrement supprimé." : action === "reload" && !result.files ?
        "La copie est déjà à jour." : "Enregistrement vérifié.");
      channel?.postMessage({ changed: true });
    } catch (error) {
      endFill(ui);
      ui.cancel.hidden = true;
      if (downloading) ui.bar.dataset.error = "download";
      await popup(error.message || "Le téléchargement a échoué.");
      if (error.temporary?.length) await request("discard", ui.id, null, null, error.temporary).result.catch(() => {});
      delete ui.bar.dataset.error;
      await load().catch(() => {});
    } finally {
      endFill(ui);
      ui.cancel.hidden = true;
      ui.cancel.onclick = null;
      busy = false;
    }
  }

  function keepOfflineReturn() {
    const category = view.searchParams.get("retour-hors-ligne");
    const source = savedTypes.find(type => type.key === view.searchParams.get("retour-gestion"));
    if (!source && (view.searchParams.get("lecture") !== "locale" || !category || !/^[a-z0-9-]+$/.test(category))) return;
    const destination = source ? "/gestion-des-enregistrements/?type=" + source.key + "#saved-title" : categoryRoute(category);
    const player = document.querySelector("#mon-conteneur[data-technique-id]");
    if (!player) return;
    let root;
    const update = () => {
      const current = player.querySelector("#diaporama-root");
      if (current !== root) {
        root = current;
        observer.disconnect();
        observer.observe(player, { childList: true });
        if (root) observer.observe(root, { childList: true });
      }
      const home = root?.querySelector("#diaporama-home");
      if (!home) return;
      home.setAttribute("href", destination);
      if (source) {
        home.title = "Retour à la gestion des enregistrements";
        home.setAttribute("aria-label", home.title);
      }
    };
    // Le KPlayer recrée son lien lors d'un renvoi. Observer seulement les
    // enfants directs du lecteur et de sa racine, pas les images ou légendes.
    const observer = new MutationObserver(update);
    update();
  }

  async function start() {
    keepOfflineReturn();
    if (!("serviceWorker" in navigator) || !("caches" in window) || !crypto.subtle) throw new Error("Stockage hors ligne indisponible.");
    worker = navigator.serviceWorker.controller;
    if (!worker) {
      const registration = await navigator.serviceWorker.register("/kandaku-hors-ligne-sw.js", { updateViaCache: "none" });
      worker = registration.active || (await navigator.serviceWorker.ready).active;
    }
    if ("BroadcastChannel" in window) {
      channel = new BroadcastChannel("kandaku-offline-1");
      channel.onmessage = () => { if (!busy) void load().catch(() => {}); };
    }
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (management && !busy) status.textContent = "";
      if (!busy) void load().catch(() => {});
    });
    const access = document.querySelector("[data-offline-go-online]");
    access?.addEventListener("click", async event => {
      if (!plainClick(event)) return;
      event.preventDefault();
      if (opening) return;
      opening = true;
      try {
        if ((await checkServer(access.href))?.ok) location.assign(access.href);
        else await popup("Connexion réseau impossible");
      } finally { opening = false; }
    });
    if (management || list || document.querySelector("[data-offline-fiche]")) {
      window.addEventListener("resize", () => {
        for (const ui of panels.values()) if (!ui.menu.hidden) positionFicheMenu(ui);
      });
    }
    if (management) {
      byId("save-all").onclick = () => manage("saveAll");
      byId("clear-all").onclick = () => manage("clearAll");
      status.textContent = "";
    }
    await load();
    if (management) {
      const tiles = management.querySelectorAll("[data-saved-type]");
      for (const tile of tiles) {
        const type = savedTypes.find(entry => entry.key === tile.dataset.savedType);
        tile.setAttribute("aria-expanded", String(type === expandedType));
        tile.disabled = false;
        tile.onclick = () => {
          expandedType = expandedType === type ? null : type;
          for (const button of tiles) {
            button.setAttribute("aria-expanded", String(button.dataset.savedType === expandedType?.key));
          }
          reconcile();
        };
      }
    }
    window.addEventListener("pageshow", ({ persisted }) => { if (persisted && !busy) void load().catch(() => {}); });
    for (const type of ["online", "offline"]) window.addEventListener(type, () => {
      if (management && !busy) void load();
      for (const ui of panels.values()) paint(ui);
    });
    const id = document.querySelector("#mon-conteneur[data-technique-id]")?.dataset.techniqueId;
    if (view.searchParams.get("lecture") === "en-ligne" && entryFor(id)) {
      void request("refresh", id).result.then(() => channel?.postMessage({ changed: true })).catch(() => {});
    }
  }
  void start().catch(error => { if (status) { status.hidden = false; status.textContent = error.message; } });
})();
