(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const projects = window.PORTFOLIO_PROJECTS || [];
  const githubBase = "https://github.com/DizzyZ7/";
  const roles = window.PORTFOLIO_ROLES || {};
  const requestedRole = new URLSearchParams(location.search).get("role");
  const activeRole = Object.prototype.hasOwnProperty.call(roles, requestedRole) ? roles[requestedRole] : null;
  const visibleProjects = activeRole ? activeRole.projects.map(name => projects.find(project => project.name === name)).filter(Boolean) : projects;
  function renderRole() {
    const summary = $("#role-summary");
    if (summary) {
      summary.replaceChildren();
      if (activeRole) {
        const heading = document.createElement("h3");
        heading.textContent = activeRole.title;
        const description = document.createElement("p");
        description.textContent = activeRole[language];
        const link = document.createElement("a");
        link.href = "#systems";
        link.className = "text-link";
        link.textContent = language === "ru" ? "Релевантные проекты ↓" : "Relevant projects ↓";
        summary.append(heading, description, link);
      }
    }
    $$("[data-role-link]").forEach(link => {
      if (link.dataset.roleLink === (activeRole ? requestedRole : "all")) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  let language = "ru";
  try {
    language = localStorage.getItem("portfolio-language") === "en" ? "en" : "ru";
  } catch (_) {
    language = "ru";
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;"
    })[character]);
  }

  function copyFor(project) {
    return project[language] || project.ru || project.en || {};
  }

  function statusFor(project) {
    if (typeof project.status === "string") return project.status;
    return project.status?.[language] || project.status?.ru || "public";
  }

  function projectUrl(project) {
    if (project.url === null || (!project.url && !project.repo)) return null;
    if (project.url) return project.url;
    return `${githubBase}${encodeURIComponent(project.repo)}`;
  }

  function caseStudyLink(project) {
    if (!project.caseStudy || !/^cases\/[a-z0-9-]+\.html$/.test(project.caseStudy)) return "";
    const label = language === "ru" ? "Подробный кейс ↗" : "Case study ↗";
    return `<a class="text-link" href="${escapeHtml(project.caseStudy)}">${label}</a>`;
  }

  function projectLink(project, label = project.url ? "Demo ↗" : "GitHub ↗") {
    const url = projectUrl(project);
    if (!url) {
      return `<span class="project__status">${language === "ru" ? "private source" : "private source"}</span>`;
    }
    return `<a class="text-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  }

  function renderProjects() {
    const activeNames = new Set(visibleProjects.map(project => project.name));
    $$(".case-spotlight[data-project]").forEach(card => { card.hidden = !activeNames.has(card.dataset.project); });
    const spotlights = $(".case-spotlights");
    if (spotlights) spotlights.hidden = !$$(".case-spotlight[data-project]", spotlights).some(card => !card.hidden);
    const featured = $("#featured");
    const selected = $("#selected");
    if (!featured || !selected) return;

    const detailed = visibleProjects.filter(project => project.featured);
    const compact = visibleProjects.filter(project => !project.featured);
    featured.hidden = detailed.length === 0;
    const more = $(".more-work");
    if (more) more.hidden = compact.length === 0;
    const labels = language === "en"
      ? ["Problem", "Architecture", "Engineering proof"]
      : ["Задача", "Архитектура", "Инженерное доказательство"];

    featured.innerHTML = detailed
      .map((project, index) => {
        const copy = copyFor(project);
        return `
          <article class="project">
            <div class="project__meta">
              <div>
                <span class="project__index">${String(index + 1).padStart(2, "0")} / ${escapeHtml(project.category)}</span>
                <h3>${escapeHtml(project.name)}</h3>
                <span class="project__status">${escapeHtml(statusFor(project))}</span>
              </div>
              <div>
                <div class="tags">${(project.stack || []).map(item => `<span>${escapeHtml(item)}</span>`).join("")}</div>
                <div class="project__links">${caseStudyLink(project)}${projectLink(project)}</div>
              </div>
            </div>
            <div class="project__body">
              <p class="project__summary">${escapeHtml(copy.summary)}</p>
              <div class="project__evidence">
                <div><b>${labels[0]}</b><p>${escapeHtml(copy.challenge)}</p></div>
                <div><b>${labels[1]}</b><p>${escapeHtml(copy.architecture)}</p></div>
                <div><b>${labels[2]}</b><p>${escapeHtml(copy.proof)}</p></div>
              </div>
            </div>
          </article>`;
      })
      .join("");

    selected.innerHTML = compact
      .map(project => {
        const copy = copyFor(project);
        const url = projectUrl(project);
        const link = url
          ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(project.name)} on GitHub">repo ↗</a>`
          : `<span aria-label="private project">private</span>`;
        return `
          <article class="work">
            <small>${escapeHtml(project.category)}</small>
            <div><h3>${escapeHtml(project.name)}</h3><p>${escapeHtml(copy.summary)}</p></div>
            <div class="work__links">${caseStudyLink(project)}${link}</div>
          </article>`;
      })
      .join("");
  }

  function applyLanguage() {
    document.documentElement.lang = language;

    $$('[data-ru][data-en]').forEach(element => {
      const value = element.dataset[language] || "";
      if (value.includes("<")) element.innerHTML = value;
      else element.textContent = value;
    });

    const languageButton = $("#lang");
    if (languageButton) {
      languageButton.textContent = language === "ru" ? "EN" : "RU";
      languageButton.setAttribute(
        "aria-label",
        language === "ru" ? "Switch to English" : "Переключить на русский"
      );
    }

    const isRussian = language === "ru";
    document.title = isRussian
      ? "Димаш Джанибеков — Backend & Automation Engineer · работа и проекты"
      : "Dimash Janibekov — Backend & Automation Engineer · roles and projects";

    const description = isRussian
      ? "Инженерное портфолио Димаша Джанибекова: Python backend, API, интеграции, AI и собственные продукты. Открыт к работе и инженерным проектам."
      : "Dimash Janibekov engineering portfolio: Python backend, APIs, integrations, AI and independent products. Open to roles and engineering projects.";
    $('meta[name="description"]')?.setAttribute("content", description);
    $('meta[property="og:description"]')?.setAttribute("content", description);
    $('meta[property="og:title"]')?.setAttribute("content", document.title);

    renderRole();
    renderProjects();
  }

  $("#lang")?.addEventListener("click", () => {
    language = language === "ru" ? "en" : "ru";
    try {
      localStorage.setItem("portfolio-language", language);
    } catch (_) {
      // The language switch still works when storage is unavailable.
    }
    applyLanguage();
  });

  $("#print")?.addEventListener("click", () => window.print());
  applyLanguage();
})();
