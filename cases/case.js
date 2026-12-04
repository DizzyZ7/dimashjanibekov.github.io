(() => {
  const root = document.documentElement;
  const langButton = document.querySelector("#lang");
  const nav = document.querySelector(".nav");
  const actions = nav?.querySelector(".nav__actions");
  const links = nav?.querySelector(".nav__links");
  const modes = ["system", "light", "dark"];
  let mode = "system";
  try {
    const stored = localStorage.getItem("portfolio-theme");
    if (modes.includes(stored)) mode = stored;
  } catch (_) {}
  const media = typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
  const mobile = typeof matchMedia === "function" ? matchMedia("(max-width: 1180px)") : null;
  let themeButton, menuButton;
  let menuOpen = false;
  const isRu = () => root.lang !== "en";

  function renderTheme() {
    if (mode === "system") delete root.dataset.theme;
    else root.dataset.theme = mode;
    const dark = mode === "dark" || (mode === "system" && Boolean(media?.matches));
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#161918" : "#f4f1ea");
    if (!themeButton) return;
    const labels = isRu() ? {system:"Авто", light:"Светлая", dark:"Темная"} : {system:"Auto", light:"Light", dark:"Dark"};
    const description = isRu() ? "Тема: " + labels[mode] + ". Переключить тему." : "Theme: " + labels[mode] + ". Change theme.";
    themeButton.textContent = labels[mode];
    themeButton.dataset.mode = mode;
    themeButton.setAttribute("aria-label", description);
    themeButton.title = description;
  }
  function renderMenu() {
    if (!menuButton || !nav) return;
    nav.classList.toggle("nav-open", menuOpen);
    menuButton.setAttribute("aria-expanded", String(menuOpen));
    menuButton.textContent = isRu() ? (menuOpen ? "Закрыть" : "Меню") : (menuOpen ? "Close" : "Menu");
  }
  function closeMenu(restoreFocus = false) {
    if (!menuOpen) return;
    menuOpen = false;
    renderMenu();
    if (restoreFocus) menuButton?.focus();
  }
  if (actions) {
    themeButton = document.createElement("button");
    themeButton.type = "button";
    themeButton.className = "control theme-control";
    themeButton.id = "theme-control";
    themeButton.addEventListener("click", () => {
      mode = modes[(modes.indexOf(mode) + 1) % modes.length];
      try { localStorage.setItem("portfolio-theme", mode); } catch (_) {}
      renderTheme();
    });
    actions.prepend(themeButton);
    if (links) {
      menuButton = document.createElement("button");
      menuButton.type = "button";
      menuButton.className = "control nav-menu";
      menuButton.id = "nav-menu";
      if (!links.id) links.id = "portfolio-nav-links";
      menuButton.setAttribute("aria-controls", links.id);
      menuButton.addEventListener("click", () => { menuOpen = !menuOpen; renderMenu(); });
      actions.prepend(menuButton);
      nav.classList.add("nav-enhanced");
      links.querySelectorAll("a").forEach(link => link.addEventListener("click", () => closeMenu()));
      document.addEventListener("keydown", event => { if (event.key === "Escape" && menuOpen) { event.preventDefault(); closeMenu(true); } });
      document.addEventListener("click", event => { if (menuOpen && !nav.contains(event.target)) closeMenu(); });
      mobile?.addEventListener?.("change", () => closeMenu());
    }
  }
  media?.addEventListener?.("change", renderTheme);
  window.addEventListener("storage", event => {
    if (event.key === "portfolio-theme" || event.key === null) {
      mode = modes.includes(event.newValue) ? event.newValue : "system";
      renderTheme();
    }
  });

  // Case pages share this UI module; the homepage keeps its catalog language handler.
  if (document.body.dataset.titleRu) {
    let lang = "ru";
    try { lang = localStorage.getItem("portfolio-language") === "en" ? "en" : "ru"; } catch (_) {}
    const nodes = [...document.querySelectorAll("[data-ru][data-en]")];
    function applyCaseLanguage() {
      root.lang = lang;
      for (const node of nodes) node.textContent = node.dataset[lang] || node.dataset.ru || "";
      document.title = document.body.dataset[lang === "ru" ? "titleRu" : "titleEn"];
      document.querySelector('meta[name="description"]')?.setAttribute("content", document.body.dataset[lang === "ru" ? "descRu" : "descEn"]);
      if (langButton) {
        langButton.textContent = lang === "ru" ? "EN" : "RU";
        langButton.setAttribute("aria-label", lang === "ru" ? "Switch to English" : "Переключить на русский");
      }
    }
    langButton?.addEventListener("click", () => {
      lang = lang === "ru" ? "en" : "ru";
      try { localStorage.setItem("portfolio-language", lang); } catch (_) {}
      applyCaseLanguage();
      renderTheme();
      renderMenu();
    });
    applyCaseLanguage();
  } else {
    langButton?.addEventListener("click", () => { renderTheme(); renderMenu(); });
  }
  renderTheme();
  renderMenu();
})();
