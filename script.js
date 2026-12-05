(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const projects = window.PORTFOLIO_PROJECTS || [];
  const githubBase = "https://github.com/DizzyZ7/";
  const roles = window.PORTFOLIO_ROLES || {};
  const requestedRole = new URLSearchParams(location.search).get("role");
  const activeRole = Object.prototype.hasOwnProperty.call(roles, requestedRole) ? roles[requestedRole] : null;
  const roleProjects = activeRole ? activeRole.projects.map(name => projects.find(project => project.name === name)).filter(Boolean) : projects;
  const competencies = window.PORTFOLIO_COMPETENCIES || [];
  let activeCompetency = "";
  let searchQuery = "";
  function projectMatches(project, terms) {
    const searchable = [project.name, project.repo, project.category, ...(project.stack || []), ...Object.values(project.ru || {}), ...Object.values(project.en || {})].join(" ").toLowerCase();
    return terms.every(term => searchable.includes(term));
  }
  function filteredProjects() {
    const competency = competencies.find(item => item.id === activeCompetency);
    const terms = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return roleProjects.filter(project => (!competency || competency.projects.includes(project.name)) && projectMatches(project, terms));
  }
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
    return project.status?.[language] || project.status?.ru || (project.repo ? (language === "ru" ? "Публичный код" : "Public source") : (language === "ru" ? "Закрытый код" : "Private source"));
  }

  function projectUrl(project) {
    if (project.url === null || (!project.url && !project.repo)) return null;
    if (project.url) {
      // Only explicitly approved public demos, never arbitrary URI schemes or credentials.
      return typeof project.url === "string" && project.url === "https://dotaex.ru/" ? project.url : null;
    }
    if (typeof project.repo !== "string" || !/^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(project.repo)) return null;
    return githubBase + encodeURIComponent(project.repo);
  }

  function caseStudyLink(project) {
    if (!project.caseStudy || !/^cases\/[a-z0-9-]+\.html$/.test(project.caseStudy)) return "";
    const label = language === "ru" ? "Подробный кейс ↗" : "Case study ↗";
    const demo = project.interactiveDemo ? `<a class="text-link" href="${escapeHtml(project.caseStudy)}#interactive-demo">${language === "ru" ? "Симуляция ↗" : "Simulation ↗"}</a>` : "";
    return `<a class="text-link" href="${escapeHtml(project.caseStudy)}">${label}</a>${demo}`;
  }

  function projectLink(project, label = project.url ? "Demo ↗" : "GitHub ↗") {
    const url = projectUrl(project);
    if (!url) {
      return `<span class="project__status">${language === "ru" ? "private source" : "private source"}</span>`;
    }
    return `<a class="text-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  }

  function renderProjects() {
    const visibleProjects = filteredProjects();
    const count = $("#project-count");
    if (count) count.textContent = language === "ru" ? "Проекты: " + visibleProjects.length + " из " + roleProjects.length : "Projects: " + visibleProjects.length + " of " + roleProjects.length;
    const empty = $("#project-empty");
    if (empty) empty.hidden = visibleProjects.length !== 0;
    $$("[data-competency]").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.competency === activeCompetency));
    });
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
              <details class="project-details">
                <summary>${language === "ru" ? "Задача, архитектура и доказательства" : "Problem, architecture and evidence"}</summary>
              <div class="project__evidence">
                <div><b>${labels[0]}</b><p>${escapeHtml(copy.challenge)}</p></div>
                <div><b>${labels[1]}</b><p>${escapeHtml(copy.architecture)}</p></div>
                <div><b>${labels[2]}</b><p>${escapeHtml(copy.proof)}</p></div>
              </div>
              </details>
            </div>
          </article>`;
      })
      .join("");

    selected.innerHTML = compact
      .map(project => {
        const copy = copyFor(project);
        const url = projectUrl(project);
        const link = url
          ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(project.name)} — ${project.url ? "Demo" : "GitHub"}">${project.url ? "Demo" : "GitHub"} ↗</a>`
          : `<span class="project__status">${language === "ru" ? "Закрытый код" : "Private source"}</span>`;
        const tags = (project.stack || []).slice(0, 5);
        return `
          <article class="work">
            <small>${escapeHtml(project.category)}</small>
            <div class="work__body"><h3>${escapeHtml(project.name)}</h3><p>${escapeHtml(copy.summary)}</p>
              ${tags.length ? `<div class="tags">${tags.map(item => `<span>${escapeHtml(item)}</span>`).join("")}</div>` : ""}
            </div>
            <p class="work__status">${escapeHtml(statusFor(project))}</p>
            <div class="work__links">${caseStudyLink(project)}${link}</div>
          </article>`;
      })
      .join("");
  }

  // Preserve the two editorial formatting tags without interpreting arbitrary HTML.
  function renderTranslation(element, value) {
    if (!/<(?:br|i|\/i)>/.test(value)) {
      element.textContent = value;
      return;
    }
    const parts = value.split(/(<br>|<i>|<\/i>)/);
    const fragment = document.createDocumentFragment();
    let emphasis = null;
    for (const part of parts) {
      if (part === "<br>") {
        (emphasis || fragment).append(document.createElement("br"));
      } else if (part === "<i>" && !emphasis) {
        emphasis = document.createElement("i");
        fragment.append(emphasis);
      } else if (part === "</i>" && emphasis) {
        emphasis = null;
      } else if (part) {
        (emphasis || fragment).append(document.createTextNode(part));
      }
    }
    element.replaceChildren(fragment);
  }

  function applyLanguage() {
    document.documentElement.lang = language;

    $$('[data-ru][data-en]').forEach(element => {
      const value = element.dataset[language] || "";
      renderTranslation(element, value);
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

  const search = $("#project-search");
  const clear = $("#clear-project-filters");
  if (search) {
    search.disabled = false;
    search.addEventListener("input", () => {
      searchQuery = search.value.slice(0, 160);
      renderProjects();
    });
  }
  if (clear) {
    clear.disabled = false;
    clear.addEventListener("click", () => {
      searchQuery = "";
      activeCompetency = "";
      if (search) search.value = "";
      renderProjects();
    });
  }
  $$("[data-competency]").forEach(button => {
    button.disabled = false;
    button.addEventListener("click", () => {
      const id = button.dataset.competency;
      if (!competencies.some(item => item.id === id)) return;
      activeCompetency = activeCompetency === id ? "" : id;
      renderProjects();
    });
  });
  $("#print")?.addEventListener("click", () => window.print());
  applyLanguage();
})();
