import { readFile, access } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const requiredFiles = [
  "index.html",
  "styles.css",
  "script.js",
  "projects.js",
  "IMG_5457.png",
  "assets/dimash-janibekov.webp",
  "favicon.svg",
  "robots.txt",
  "sitemap.xml",
  "cases/dota-exchange.html",
  "cv/backend-ru.md",
  "cv/automation-ru.md",
  "cv/support-ru.md",
  "cases/vinflow.html",
  "cases/stormrelay.html",
  "cases/catoku.html",
  "cases/case.css",
  "cases/case.js"
];

await Promise.all(requiredFiles.map(file => access(file)));

const [html, css, script, projects, robots, sitemap] = await Promise.all([
  readFile("index.html", "utf8"),
  readFile("styles.css", "utf8"),
  readFile("script.js", "utf8"),
  readFile("projects.js", "utf8"),
  readFile("robots.txt", "utf8"),
  readFile("sitemap.xml", "utf8")
]);

const context = { window: {} };
runInNewContext(projects, context, { timeout: 1000 });
const roleMap = context.window.PORTFOLIO_ROLES;
const names = context.window.PORTFOLIO_PROJECTS.map(p => p.name);
const assertions = [
  [!script.includes("Senior Backend"), "no stale JS positioning"],
  [html.includes("English C1") && !html.includes("English B2"), "CV language alignment"],
  [new Set(names).size === names.length, "unique project names"],
  [Object.keys(roleMap).length === 7 && Object.entries(roleMap).every(([key, role]) => html.includes("?role=" + key + "#roles") && role.projects.length > 0 && role.projects.every(name => names.includes(name))), "seven valid recruiter role views"],
  [script.includes("hasOwnProperty.call(roles, requestedRole)") && script.includes("visibleProjects"), "safe role resolution and filtering"],
  [html.includes("cases/dota-exchange.html") && sitemap.includes("cases/dota-exchange.html"), "Dota case discovery"],
  [projects.includes("Dota Exchange") && projects.includes("Zvuk") && !projects.includes('repo: "Dota"'), "new projects and private repository safety"],
  [html.includes('lang="ru"'), "default document language"],
  [html.includes("data-ru=") && html.includes("data-en="), "bilingual content"],
  [html.includes("Backend &amp; Automation Engineer") && !html.includes("Senior Backend"), "evidence-first positioning"],
  [html.includes("L2/L3") && html.includes("самостоятельные проекты"), "commercial / independent distinction"],
  [!html.includes("87%") && !projects.includes("94% branch-aware"), "no unverified metrics"],
  [html.includes("Code Injection"), "MedTech incident case"],
  [html.includes("пяти ресторанных сетей"), "five-chain integration evidence"],
  [html.includes("DizzyZ7"), "GitHub profile link"],
  [html.includes('rel="canonical"'), "canonical metadata"],
  [html.includes('id="focus"'), "engineering focus section"],
  [html.includes("Рассматриваю работу и инженерные проекты"), "role and project availability"],
  [!/(?:самозанят|самозанятост|self-employed|ГПХ|ТК\s*РФ|ИП\s)/i.test(html), "no employment arrangement copy"],
  [html.includes('application/ld+json'), "structured data"],
  [css.includes("@media (max-width: 760px)"), "mobile breakpoint"],
  [css.includes("prefers-reduced-motion"), "reduced motion support"],
  [css.includes("@media print"), "print stylesheet"],
  [script.includes("escapeHtml"), "safe project rendering"],
  [script.includes("projectUrl"), "private/public project link handling"],
  [projects.includes('name: "JANQOR"'), "JANQOR active product evidence"],
  [projects.includes('url: null'), "private JANQOR link safety"],
  [projects.includes('repo: "ChainScribe-API"'), "ChainScribe evidence"],
  [projects.includes('repo: "StormRelay"'), "StormRelay evidence"],
  [!projects.includes('repo: "vinflow"'), "VINFLOW private link safety"],
  [!projects.includes('repo: "cat-sudoku"'), "Catoku private link safety"],
  [!projects.includes('repo: "ISLUMI"'), "ISLUMI private link safety"],
  [projects.includes('repo: "Grass"'), "TOUCH GRASS evidence"],
  [projects.includes('repo: "SignalBox"'), "SignalBox evidence"],
  [projects.includes('repo: "Intelligent-Support-Orchestrator-with-RAG-Async-Processing"'), "RAG backend evidence"],
  [html.includes('cases/vinflow.html') && html.includes('cases/stormrelay.html') && html.includes('cases/catoku.html'), "homepage case links"],
  [projects.includes('caseStudy: "cases/vinflow.html"') && projects.includes('caseStudy: "cases/stormrelay.html"') && projects.includes('caseStudy: "cases/catoku.html"'), "project card case links"],
  [script.includes("caseStudyLink"), "dynamic case link renderer"],
  [sitemap.includes("cases/vinflow.html") && sitemap.includes("cases/stormrelay.html") && sitemap.includes("cases/catoku.html"), "sitemap case URLs"],
  [robots.includes("sitemap.xml"), "robots sitemap reference"],
  [sitemap.includes("dimashjanibekov.github.io"), "sitemap canonical URL"]
];

for (const slug of ["vinflow", "stormrelay", "catoku"]) {
  const htmlCase = await readFile(`cases/${slug}.html`, "utf8");
  const checks = [
    [htmlCase.includes('<html lang="ru">'), "default Russian language"],
    [htmlCase.includes("data-ru=") && htmlCase.includes("data-en="), "bilingual case copy"],
    [htmlCase.includes('rel="canonical"'), "canonical metadata"],
    [htmlCase.includes('id="architecture"') && htmlCase.includes('id="evidence"'), "architecture and evidence"],
    [htmlCase.includes("CURRENT LIMITATIONS"), "explicit limitations"],
    [htmlCase.includes('href="../index.html#contact"'), "contact navigation"],
    [/(?:Иллюстративн|Концепт|Схематичн)/.test(htmlCase), "synthetic UI disclaimer"],
    [!/(?:самозанят|самозанятост|self-employed|ГПХ|ТК\\s*РФ|ИП\\s)/i.test(htmlCase), "no employment arrangement copy"]
  ];
  for (const [ok, label] of checks) assertions.push([ok, `${slug}: ${label}`]);
}
const failed = assertions.filter(([ok]) => !ok);
if (failed.length) {
  for (const [, label] of failed) console.error(`FAIL: ${label}`);
  process.exit(1);
}

for (const [, label] of assertions) console.log(`OK: ${label}`);
