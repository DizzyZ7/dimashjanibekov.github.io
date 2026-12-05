import { readFile, access } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const requiredFiles = [
  "index.html",
  "engineering.html",
  "styles.css",
  "script.js",
  "projects.js",
  "IMG_5457.png",
  "assets/dimash-janibekov.webp",
  "favicon.svg",
  "robots.txt",
  "sitemap.xml",
  "cases/dota-exchange.html",
  "interview.html",
  "interview.js",
  "interview.css",
  "cases/homeledger.html",
  "cases/worknest.html",
  "cases/sme-cashflow.html",
  "cases/concierge.html",
  "cases/islumi.html",
  "cases/janqor.html",
  "cases/social-bridge.html",
  "cases/autoops.html",
  "cases/cargopulse.html",
  "cases/telconet.html",
  "cases/dodo-cv.html",
  "cases/lexforge.html",
  "cases/chainscribe.html",
  "cases/rag-orchestrator.html",
  "cases/qa-e2e.html",
  "cases/verdictmesh.html",
  "cases/pokepulse.html",
  "cases/demos.js",
  "cases/zvuk.html",
  "cases/sentinel.html",
  "cases/forgequorum.html",
  "cases/signalbox.html",
  "cases/speech-ai.html",
  "cases/tiim-pulse.html",
  "cases/horeca-integrations.html",
  "cases/medclick.html",
  "cv/backend-ru.md",
  "cv/automation-ru.md",
  "cv/support-ru.md",
  "cases/vinflow.html",
  "cases/stormrelay.html",
  "cases/catoku.html",
  "cases/case.css",
  "cases/case.js",
  "verify-browser.mjs"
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
  [html.includes('id="achievements"') && html.includes('href="#achievements"'), "achievement section discoverability"],
  [html.includes('data-achievement="speech"') && html.includes("1-е место · команда Zero Downtime") && html.includes("отдельный диплом пока не опубликован"), "speech award attribution"],
  [html.includes('data-achievement="alfa"') && html.includes("https://alfactf.ru/certificate/9WVRSqnF"), "CTF certificate link"],
  [html.includes('data-achievement="gazprom"') && html.includes("Участник · 2026 · команда «ТИИм»") && html.includes("не коммерческое внедрение"), "competition participation distinction"],
  [roleMap.ai.projects.includes("Offline Speech STT/TTS") && roleMap.ai.projects.includes("Intelligence Cup — TIIm"), "AI role competition projects"],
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
// Execute the real rendering script in a minimal DOM harness, not a string-only check.
function exerciseRole(role, query = "", skill = "", reset = false) {
  const node = (dataset = {}) => ({ dataset, hidden: false, innerHTML: "", textContent: "", attrs: {}, replaceChildren() {}, append() {}, events: {}, value: "", addEventListener(k, fn) { this.events[k] = fn; }, setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; } });
  const featured = node(), selected = node(), more = node(), summary = node();
  const links = ["all", ...Object.keys(roleMap)].map(roleLink => node({roleLink}));
  const cards = [...html.matchAll(/class="case-spotlight" data-project="([^"]+)"/g)].map(match => node({project:match[1]}));
  const spotlights = node();
  const search = node(), clear = node(), count = node(), empty = node();
  const skills = context.window.PORTFOLIO_COMPETENCIES.map(item => node({competency:item.id}));
  const single = {"#featured": featured, "#selected": selected, ".more-work": more, "#role-summary": summary, ".case-spotlights": spotlights, "#project-search":search, "#clear-project-filters":clear, "#project-count":count, "#project-empty":empty};
  const document = {
    documentElement: {}, title: "",
    createElement: () => node(),
    querySelector: key => single[key] || null,
    querySelectorAll: key => key === "[data-competency]" ? skills : key === "[data-role-link]" ? links : key === ".case-spotlight[data-project]" ? cards : []
  };
  spotlights.querySelectorAll = key => document.querySelectorAll(key);
  runInNewContext(script, {window: context.window, document, location: {search: "?role=" + role}, URLSearchParams, localStorage: {getItem: () => "ru"}}, {timeout: 1000});
  if (skill) skills.find(item => item.dataset.competency === skill).events.click();
  search.value = query;
  search.events.input();
  if (reset) clear.events.click();
  const selectedRole = Object.hasOwn(roleMap, role) ? roleMap[role] : null;
  const base = selectedRole ? selectedRole.projects : names;
  const selectedSkill = !reset && skill ? context.window.PORTFOLIO_COMPETENCIES.find(item => item.id === skill) : null;
  const terms = reset ? [] : query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const expected = base.filter(name => {
    const p = context.window.PORTFOLIO_PROJECTS.find(item => item.name === name);
    const hay = [p.name,p.repo,p.category,...(p.stack||[]),...Object.values(p.ru||{}),...Object.values(p.en||{})].join(" ").toLowerCase();
    return (!selectedSkill || selectedSkill.projects.includes(name)) && terms.every(term => hay.includes(term));
  });
  const visible = cards.filter(card => !card.hidden).map(card => card.dataset.project);
  const expectedCards = cards.map(card => card.dataset.project).filter(name => expected.includes(name));
  const expectedDetailed = context.window.PORTFOLIO_PROJECTS.filter(p => p.featured && expected.includes(p.name));
  const expectedCompact = context.window.PORTFOLIO_PROJECTS.filter(p => !p.featured && expected.includes(p.name));
  return links.filter(link => link.attrs["aria-current"] === "page").length === 1 &&
    links.find(link => link.attrs["aria-current"] === "page").dataset.roleLink === (selectedRole ? role : "all") &&
    JSON.stringify(visible) === JSON.stringify(expectedCards) &&
    spotlights.hidden === (expectedCards.length === 0) &&
    featured.hidden === (expectedDetailed.length === 0) && more.hidden === (expectedCompact.length === 0) &&
    expectedDetailed.every(p => featured.innerHTML.includes(p.name)) &&
    expectedCompact.every(p => selected.innerHTML.includes(p.name)) &&
    context.window.PORTFOLIO_PROJECTS.filter(p => !expected.includes(p.name)).every(p => !(featured.innerHTML + selected.innerHTML).includes("<h3>" + p.name + "</h3>")) &&
    count.textContent === "Проекты: " + expected.length + " из " + base.length && empty.hidden === (expected.length !== 0) &&
    skills.every(button => button.attrs["aria-pressed"] === String(Boolean(selectedSkill && button.dataset.competency === selectedSkill.id))) && (!reset || search.value === "");
}
for (const role of ["all", ...Object.keys(roleMap), "constructor", "unknown"]) {
  assertions.push([exerciseRole(role), "runtime role filtering: " + role]);
}
for (const slug of ["zvuk", "horeca-integrations", "medclick", "signalbox", "speech-ai", "tiim-pulse", "sentinel", "forgequorum", "pokepulse", "chainscribe", "rag-orchestrator", "qa-e2e", "verdictmesh", "cargopulse", "telconet", "dodo-cv", "lexforge", "janqor", "social-bridge", "autoops", "homeledger", "worknest", "sme-cashflow", "concierge", "islumi"]) {
  const page = await readFile("cases/" + slug + ".html", "utf8");
  assertions.push([page.includes('id="architecture"') && page.includes('id="evidence"') && page.includes("CURRENT LIMITATIONS") && page.includes("data-en="), "bilingual evidence and limitations: " + slug]);
  assertions.push([html.includes("cases/" + slug + ".html") && sitemap.includes("cases/" + slug + ".html"), "case discovery: " + slug]);
}
const caseProjects = context.window.PORTFOLIO_PROJECTS.filter(p => p.caseStudy);
for (const project of caseProjects) {
  await access(project.caseStudy);
  assertions.push([html.includes('data-project="' + project.name + '" href="' + project.caseStudy + '"') && sitemap.includes(project.caseStudy), "catalog case mapping: " + project.name]);
}
const signalCase = await readFile("cases/signalbox.html", "utf8");
const speechCase = await readFile("cases/speech-ai.html", "utf8");
const pulseCase = await readFile("cases/tiim-pulse.html", "utf8");
assertions.push([signalCase.toLowerCase().includes("at-least-once") && signalCase.includes("delivery_lease_test.go") && signalCase.includes("not a live run"), "SignalBox failure and evidence boundaries"]);
assertions.push([speechCase.includes("team achievement") && speechCase.includes("not a claim that all current features were presented"), "speech award scope"]);
assertions.push([pulseCase.includes("pairwise F1 = 0") && pulseCase.includes("not invoked on holdout") && pulseCase.includes("Synthetic data"), "Pulse negative benchmark retained"]);
const map = context.window.PORTFOLIO_COMPETENCIES;
assertions.push([map.length === 7 && new Set(map.map(c => c.id)).size === 7 && map.every(c => c.projects.length && c.projects.every(n => names.includes(n)) && html.includes('data-competency="' + c.id + '"')), "competency references"]);
for (const c of map) {
  await access(c.url.split("#")[0]);
  assertions.push([exerciseRole("all", "", c.id), "competency filter: " + c.id]);
}
for (const args of [["all","POSTGRESQL"],["all","Python PostgreSQL"],["all","очередь"],["all","<script>alert(1)</script>"],["all","zzzz_no_match"],["security","","ai"],["backend","PostgreSQL","backend"],["all","nonexistent","security",true]]) {
  assertions.push([exerciseRole(...args), "search/combined/reset: " + JSON.stringify(args)]);
}
const pokeCase = await readFile("cases/pokepulse.html", "utf8");
const poke = context.window.PORTFOLIO_PROJECTS.find(p => p.name === "PokePulse");
assertions.push([poke && poke.url === null && !poke.repo && !pokeCase.includes("telegram-poke-bot") && !pokeCase.includes("bothost.tech"), "PokePulse private source boundary"]);
for (const slug of ["dota-exchange", "zvuk", "signalbox"]) {
  const page = await readFile("cases/" + slug + ".html", "utf8");
  const project = context.window.PORTFOLIO_PROJECTS.find(p => p.caseStudy === "cases/" + slug + ".html");
  assertions.push([project?.interactiveDemo === true && page.includes('id="interactive-demo"') && page.includes('src="demos.js"') && page.includes("Educational"), "local simulation and disclaimer: " + slug]);
}
const indexPage = await readFile("engineering.html","utf8");
const profileJson = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const indexJson = JSON.parse(indexPage.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const caseUrls = [...sitemap.matchAll(/<loc>([^<]+\/cases\/[^<]+\.html)<\/loc>/g)].map(m=>m[1]);
assertions.push([profileJson["@type"]==="ProfilePage" && profileJson.mainEntity["@type"]==="Person" && profileJson.mainEntity.image.endsWith(".webp"),"profile structured metadata"]);
assertions.push([indexJson["@type"]==="CollectionPage" && indexJson.mainEntity["@type"]==="ItemList" && indexJson.mainEntity.itemListElement.length===caseUrls.length,"index structured metadata"]);
assertions.push([html.includes('href="engineering.html"') && sitemap.includes("/engineering.html") && indexPage.includes('rel="canonical"'),"index discovery and canonical"]);
for(const url of caseUrls){
  const path=url.split("/dimashjanibekov.github.io/")[1];
  const page=await readFile(path,"utf8");
  assertions.push([indexPage.includes('href="'+path+'"') && indexJson.mainEntity.itemListElement.some(x=>x.url===url) && page.includes('id="evidence"'),"static evidence index: "+path]);
}
for(const role of Object.keys(roleMap)) assertions.push([indexPage.includes("index.html?role="+role+"#roles"),"review route: "+role]);
const scripts = [...html.matchAll(/<script src="([^"]+)"([^>]*)>/g)];
assertions.push([scripts.length===3 && scripts.every(s=>s[2].includes("defer")) && scripts[0][1].startsWith("projects.js") && scripts[1][1].startsWith("script.js") && scripts[2][1].startsWith("cases/case.js"),"deferred scripts with language-first initialization"]);
for (const slug of ["chainscribe","rag-orchestrator","qa-e2e","verdictmesh","cargopulse","telconet","dodo-cv","lexforge","janqor","social-bridge","autoops","homeledger","worknest","sme-cashflow","concierge","islumi"]) {
  const page=await readFile("cases/"+slug+".html","utf8");
  assertions.push([page.includes('id="review"') && (page.match(/<details class="project-details">/g)||[]).length===3 && page.includes("proposed checks are not claimed") && indexPage.includes('href="cases/'+slug+'.html#review"'),"technical review questions and boundaries: "+slug]);
}
const rag=await readFile("cases/rag-orchestrator.html","utf8");
const chain=await readFile("cases/chainscribe.html","utf8");
const qa=await readFile("cases/qa-e2e.html","utf8");
const verdict=await readFile("cases/verdictmesh.html","utf8");
assertions.push([rag.includes("not atomic") && rag.includes("returns in_progress") && rag.includes("no renewal"),"RAG delivery limitations"]);
assertions.push([chain.includes("not measured coverage") && chain.includes("not actual concurrent execution"),"ChainScribe evidence boundaries"]);
assertions.push([qa.includes("skips when unavailable") && qa.includes("not a fresh browser/database run"),"QA readiness limitations"]);
assertions.push([verdict.includes("no financial performance is claimed") && verdict.includes("HTTP-date Retry-After is not parsed"),"VerdictMesh paper-mode boundaries"]);
const cargo=await readFile("cases/cargopulse.html","utf8");
const telco=await readFile("cases/telconet.html","utf8");
const cv=await readFile("cases/dodo-cv.html","utf8");
const lex=await readFile("cases/lexforge.html","utf8");
const lexProject=context.window.PORTFOLIO_PROJECTS.find(p=>p.name==="LexForge AI");
assertions.push([cargo.includes("Milestone 0 foundation only") && cargo.includes("not a Kubernetes deployment"),"CargoPulse foundation boundaries"]);
assertions.push([telco.includes("sla_metric") && telco.includes("NameError") && telco.includes("not time-weighted availability"),"TelcoNet defect and SLA definition"]);
assertions.push([cv.includes("not a trained detector") && cv.includes("transition event, not a persistent state"),"CV baseline boundaries"]);
assertions.push([lexProject && lexProject.url===null && !lexProject.repo && !lex.includes("github.com/DizzyZ7/LexForge") && lex.includes("not a legal advice service") && lex.includes("does not establish semantic correctness"),"LexForge privacy and citation boundaries"]);
const curated = html.slice(html.indexOf('id="start-here"'),html.indexOf('<section class="proof"'));
assertions.push([(curated.match(/class="review-card curated-card"/g)||[]).length===6 && curated.includes("Not ranked by commercial success") && curated.includes('href="engineering.html"') && curated.includes('href="#systems"'),"six selected projects and catalog access"]);
for(const slug of ["zvuk","dota-exchange","signalbox","janqor","chainscribe","rag-orchestrator"]) assertions.push([curated.includes('href="cases/'+slug+'.html"'),"selected case: "+slug]);
for(const [name,slug,needle] of [["JANQOR","janqor","github.com/DizzyZ7/JANQOR"],["Social Content Bridge","social-bridge","github.com/DizzyZ7/social-content-bridge"]]){
  const item=context.window.PORTFOLIO_PROJECTS.find(p=>p.name===name);
  const page=await readFile("cases/"+slug+".html","utf8");
  assertions.push([item && item.url===null && !item.repo && !page.includes(needle) && page.includes("Private source review"),"private source boundary: "+name]);
}
const autoops=await readFile("cases/autoops.html","utf8");
assertions.push([autoops.includes("not a trained model") && autoops.includes("without robust escaping"),"AutoOps baseline and template safety"]);
const lab=await readFile("interview.html","utf8");
const labJS=await readFile("interview.js","utf8");
const labManifest=JSON.parse(labJS.match(/const sources=(\[.*\]);/)[1]);
assertions.push([labManifest.length===16 && new Set(labManifest.map(x=>x[0])).size===16 && labManifest.every(([slug,name,types])=>names.includes(name)&&types.split(" ").length===3&&lab.includes('href="cases/'+slug+'.html#review"')),"interview source manifest and 48 questions"]);
assertions.push([html.includes('href="interview.html"') && indexPage.includes('href="interview.html"') && sitemap.includes("/interview.html"),"interview lab discovery"]);
for(const [slug,name] of labManifest){
  const project=context.window.PORTFOLIO_PROJECTS.find(p=>p.name===name);
  assertions.push([project?.caseStudy==="cases/"+slug+".html" && Object.values(roleMap).some(r=>r.projects.includes(name)),"interview source role mapping: "+slug]);
}
const island=await readFile("cases/islumi.html","utf8");
const islandProject=context.window.PORTFOLIO_PROJECTS.find(p=>p.name==="ISLUMI");
assertions.push([islandProject?.url===null && !islandProject.repo && !island.includes("github.com/DizzyZ7/ISLUMI") && island.includes("Private source review"),"ISLUMI privacy"]);
assertions.push([labJS.includes('fetch("cases/"+slug+".html"') && !labJS.includes("fetch(\"http") && !labJS.includes("method:") && labJS.includes("JSON.stringify([...ratings])") && !labJS.includes("JSON.stringify([...answers])"),"interview local-only answers and ratings"]);
const failed = assertions.filter(([ok]) => !ok);
if (failed.length) {
  for (const [, label] of failed) console.error(`FAIL: ${label}`);
  process.exit(1);
}

for (const [, label] of assertions) console.log(`OK: ${label}`);
