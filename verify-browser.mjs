import assert from "node:assert/strict";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, extname, sep } from "node:path";

const root = process.cwd();
const mime = {".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp",".md":"text/plain; charset=utf-8"};
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const file = resolve(root, "." + (path === "/" ? "/index.html" : path));
    if (!file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    const body = await readFile(file);
    res.writeHead(200, {"content-type":mime[extname(file)] || "application/octet-stream","cache-control":"no-store"}).end(body);
  } catch (_) { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
const base = "http://127.0.0.1:" + server.address().port;
const delay = ms => new Promise(resolve => setTimeout(resolve,ms));
let profile, browser, ws;
async function stopBrowser() {
  if(browser && browser.exitCode===null && browser.signalCode===null) {
    const done=new Promise(resolve=>browser.once("exit",resolve));
    browser.kill("SIGTERM");
    await Promise.race([done,delay(2000)]);
    if(browser.exitCode===null && browser.signalCode===null) browser.kill("SIGKILL");
  }
  if(profile) await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:100}).catch(()=>{});
  browser=undefined; profile=undefined;
}
async function launchBrowser() {
  for(let attempt=1;attempt<=2;attempt++) {
    profile=await mkdtemp(resolve(tmpdir(),"portfolio-browser-"));
    let launchError, stderr="";
    browser=spawn(process.env.CHROME_BIN || "google-chrome", ["--headless=new","--no-sandbox","--disable-dev-shm-usage","--disable-gpu","--disable-background-networking","--no-first-run","--no-default-browser-check","--remote-debugging-address=127.0.0.1","--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"], {stdio:["ignore","ignore","pipe"]});
    browser.stderr.on("data",chunk=>{stderr=(stderr+chunk.toString()).slice(-5000);});
    browser.on("error",error=>{launchError=error;});
    for(let i=0;i<300;i++) {
      if(launchError || browser.exitCode!==null || browser.signalCode!==null) break;
      try {
        const port=(await readFile(resolve(profile,"DevToolsActivePort"),"utf8")).split("\n")[0];
        if(port) return port;
      } catch(_) {}
      await delay(100);
    }
    const diagnostic="Chrome startup attempt "+attempt+" failed: "+(launchError?.message || browser.exitCode || browser.signalCode || "DevTools timeout")+"\n"+stderr;
    console.warn(diagnostic);
    await stopBrowser();
    if(attempt===2) throw Error(diagnostic);
  }
}
try {
  const port=await launchBrowser();
  const targets = await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();
  const target = targets.find(t => t.type === "page");
  assert.ok(target,"browser page");
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject) => { ws.addEventListener("open",resolve,{once:true}); ws.addEventListener("error",reject,{once:true}); });
  let seq=0;
  const pending=new Map(), errors=[];
  ws.addEventListener("message", e => {
    const data=JSON.parse(e.data);
    if (data.id && pending.has(data.id)) {
      const item=pending.get(data.id); pending.delete(data.id); clearTimeout(item.timer);
      data.error ? item.reject(Error(JSON.stringify(data.error))) : item.resolve(data.result);
    }
    if(data.method==="Runtime.exceptionThrown") errors.push(data.params.exceptionDetails.exception?.description || data.params.exceptionDetails.text);
  });
  function send(method,params={}) {
    return new Promise((resolve,reject) => {
      const id=++seq, timer=setTimeout(()=>{pending.delete(id);reject(Error("CDP timeout: "+method));},12000);
      pending.set(id,{resolve,reject,timer}); ws.send(JSON.stringify({id,method,params}));
    });
  }
  async function evaluate(expression) {
    const result=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
    if(result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  }
  let navSeq=0;
  async function navigate(path, ready="document.querySelector('#theme-control') !== null") {
    const url=base+path+(path.includes("?")?"&":"?")+"browsercheck="+(++navSeq);
    await send("Page.navigate",{url});
    for(let i=0;i<100;i++) {
      try { if(await evaluate("location.href === "+JSON.stringify(url)+" && document.readyState === 'complete' && ("+ready+")")) return; } catch (_) {}
      await delay(100);
    }
    throw Error("Page failed to initialize: "+path);
  }
  async function viewport(width) {
    await send("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:width<=480});
    await delay(50);
  }
  async function layout(width, selectors) {
    const result=await evaluate(`(() => {
      const w=document.documentElement.clientWidth;
      const nodes=[...document.querySelectorAll(${JSON.stringify(selectors)})].filter(n=>n.getClientRects().length);
      return {width:innerWidth,client:w,scroll:document.documentElement.scrollWidth,overflow:nodes.filter(n=>{const r=n.getBoundingClientRect();return r.left < -2 || r.right > w+2;}).map(n=>n.className||n.id)};
    })()`);
    assert.equal(result.width,width,"viewport width");
    assert.ok(result.scroll<=result.client+2,JSON.stringify(result));
    assert.deepEqual(result.overflow,[],JSON.stringify(result));
  }
  async function checkPalette() {
    const ratios=await evaluate(`(() => {
      const s=getComputedStyle(document.documentElement);
      const lum=hex=>{const a=hex.trim().slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]};
      const ratio=(a,b)=>{const x=lum(s.getPropertyValue(a)),y=lum(s.getPropertyValue(b));return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
      return ["--ink","--muted","--accent"].flatMap(f=>["--paper","--surface"].map(b=>ratio(f,b)));
    })()`);
    assert.ok(ratios.every(x=>x>=4.5),"palette text contrast: "+ratios.join(","));
  }
  await send("Runtime.enable");
  await send("Page.enable");
  await send("Emulation.setEmulatedMedia",{media:"screen",features:[{name:"prefers-color-scheme",value:"dark"},{name:"prefers-reduced-motion",value:"reduce"}]});
  await viewport(390);
  await navigate("/index.html");
  assert.equal(await evaluate("getComputedStyle(document.documentElement).colorScheme"),"dark");
  await checkPalette();
  await evaluate("document.querySelector('#theme-control').click()");
  assert.equal(await evaluate("document.documentElement.dataset.theme"),"light");
  await checkPalette();
  await evaluate("document.querySelector('#theme-control').click()");
  assert.equal(await evaluate("localStorage.getItem('portfolio-theme')"),"dark");
  assert.equal(await evaluate("document.querySelector('#theme-control').dataset.mode"),"dark");
  await evaluate("document.querySelector('#nav-menu').click()");
  assert.equal(await evaluate("document.querySelector('#nav-menu').getAttribute('aria-expanded')"),"true");
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.nav__links')).display"),"grid");
  await evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))");
  assert.equal(await evaluate("document.querySelector('#nav-menu').getAttribute('aria-expanded')"),"false");
  assert.equal(await evaluate("document.activeElement.id"),"nav-menu");
  await evaluate("document.querySelector('#nav-menu').click(); document.querySelector('.nav__links a[href=\"#systems\"]').click()");
  assert.equal(await evaluate("document.querySelector('#nav-menu').getAttribute('aria-expanded')"),"false");
  await evaluate("document.querySelector('#lang').click()");
  assert.equal(await evaluate("document.documentElement.lang"),"en");
  assert.equal(await evaluate("document.querySelector('#theme-control').textContent"),"Dark");
  assert.equal(await evaluate("document.querySelector('.project-details').open"),false);
  await evaluate("document.querySelector('.project-details summary').click()");
  assert.equal(await evaluate("document.querySelector('.project-details').open"),true);
  await evaluate("const el=document.querySelector('#project-search'); el.value='SignalBox'; el.dispatchEvent(new Event('input',{bubbles:true}));");
  assert.ok(await evaluate("Array.from(document.querySelectorAll('#featured h3,#selected h3')).some(x=>x.textContent==='SignalBox')"));
  await evaluate("document.querySelector('#clear-project-filters').click()");
  // Probe the actual rendered catalog without navigating any injected URL.
  const linkCheck=await evaluate(`(() => {
    const featured=window.PORTFOLIO_PROJECTS.find(p=>p.featured);
    const compact=window.PORTFOLIO_PROJECTS.find(p=>!p.featured);
    const prior=[featured.url,compact.url];
    featured.url="javascript:void(0)";
    compact.url="https://unapproved.invalid/";
    document.querySelector("#clear-project-filters").click();
    const bad=[...document.querySelectorAll("#featured a,#selected a")].some(a=>{const href=(a.getAttribute("href")||"").toLowerCase();return href.startsWith("javascript:")||href.startsWith("https://unapproved.invalid");});
    [featured.url,compact.url]=prior;
    document.querySelector("#clear-project-filters").click();
    return !bad;
  })()`);
  assert.equal(linkCheck,true,"Unapproved catalog URLs must not render");
  const markupCheck=await evaluate(`(() => {
    const h=document.querySelector(".hero h1"),original=h.dataset.ru;
    h.dataset.ru="<i>Safe</i><br><img src=x onerror=alert(1)>";
    document.querySelector("#lang").click();
    const safe=h.querySelectorAll("i,br").length===2&&!h.querySelector("img")&&h.textContent.includes("<img");
    h.dataset.ru=original;
    document.querySelector("#lang").click();
    return safe;
  })()`);
  assert.equal(markupCheck,true,"Translation preserves only editorial formatting");
  const blocked=await evaluate(`new Promise(resolve=>{
    let violation=false;
    const listener=e=>{if(e.blockedURI==="inline"&&e.effectiveDirective.startsWith("script-src"))violation=true;};
    document.addEventListener("securitypolicyviolation",listener);
    window.__portfolioInlineProbe=false;
    const script=document.createElement("script");script.textContent="window.__portfolioInlineProbe=true";document.head.append(script);
    setTimeout(()=>{script.remove();document.removeEventListener("securitypolicyviolation",listener);const executed=window.__portfolioInlineProbe;delete window.__portfolioInlineProbe;resolve({violation,executed});},200);
  })`);
  assert.deepEqual(blocked,{violation:true,executed:false},"CSP must block inline script in Chromium");
  console.log("OK: actual browser rejects inline scripts, unsafe catalog URLs and translation markup");
  for (const width of [320,390,768,1440]) {
    await viewport(width);
    await layout(width,".nav__inner,.nav__actions,.hero__copy,.portrait,.project,.work,.case-spotlight,.competency-card,.achievement-card");
    if(width>1180) assert.equal(await evaluate("getComputedStyle(document.querySelector('.nav__links')).display"),"flex");
    console.log("OK: homepage layout "+width+"px");
  }
  await viewport(390);
  for(const path of ["/cases/dota-exchange.html","/cases/sentinel.html","/cases/tiim-pulse.html"]) {
    await navigate(path);
    assert.equal(await evaluate("document.documentElement.dataset.theme"),"dark");
    assert.equal(await evaluate("document.documentElement.lang"),"en");
    await checkPalette();
    await layout(390,".nav__inner,.nav__actions,.cs-hero-grid,.cs-aside,.cs-flow,.cs-flow li,.cs-cards article,.cs-limits");
    console.log("OK: case theme and mobile layout "+path);
  }
  async function demo(slug, cases, ledger = false) {
    await navigate("/cases/" + slug + ".html", "document.querySelector('[data-demo]')?.dataset.state");
    await layout(390,".demo-panel,.demo-controls,.demo-graph,.demo-node,.demo-current,.demo-actions,.demo-ledger");
    for (let i=0;i<cases.length;i++) {
      const expected = cases[i];
      await evaluate("(()=>{const s=document.querySelector('[data-scenario]');s.value="+JSON.stringify(String(i))+";s.dispatchEvent(new Event('change',{bubbles:true}));})()");
      const initial=await evaluate("document.querySelector('[data-demo]').dataset.state");
      assert.equal(await evaluate("document.querySelector('[data-demo]').dataset.scenarioId"),expected.id);
      assert.equal(await evaluate("document.querySelector('[data-back]').disabled"),true);
      for (let n=0;n<expected.states.length;n++) {
        assert.equal(await evaluate("document.querySelector('[data-demo]').dataset.state"),expected.states[n],slug+" step "+n);
        assert.equal(await evaluate("document.querySelectorAll('.demo-node[aria-current=step]').length"),1);
        assert.equal(await evaluate("document.querySelectorAll('[data-log] li').length"),n+1);
        if(ledger){
          assert.equal(await evaluate("document.querySelector('[data-ledger]').dataset.total"),"100");
          assert.deepEqual(await evaluate("Array.from(document.querySelectorAll('[data-ledger] strong')).map(n=>Number(n.textContent))"),expected.balances[n]);
        }
        if(n<expected.states.length-1) await evaluate("document.querySelector('[data-next]').click()");
      }
      assert.equal(await evaluate("document.querySelector('[data-next]').disabled"),true);
      await evaluate("document.querySelector('[data-back]').click()");
      assert.equal(await evaluate("document.querySelector('[data-demo]').dataset.state"),expected.states.at(-2));
      await evaluate("document.querySelector('[data-next]').click()");
      await evaluate("document.querySelector('#lang').click()");
      assert.equal(await evaluate("document.documentElement.lang"),"ru");
      assert.equal(await evaluate("document.querySelector('[data-demo]').dataset.state"),expected.states.at(-1));
      await evaluate("document.querySelector('#lang').click()");
      await evaluate("document.querySelector('[data-reset]').click()");
      assert.equal(await evaluate("document.querySelector('[data-demo]').dataset.state"),initial);
      console.log("OK: interactive scenario "+slug+"/"+expected.id);
    }
  }
  await demo("signalbox",[{id:"retry",states:["received","queued","processing","http_503","retry_scheduled","processing","http_200","sent"]},{id:"lease",states:["queued","processing","unknown","lease_recovered","processing","stale_rejected","sent"]}]);
  await demo("zvuk",[{id:"duplicate",states:["request","reserved","duplicate","queued","processing","delivered"]},{id:"recovery",states:["queued","processing","interrupted","lease_expired","processing","delivered"]}]);
  await demo("dota-exchange",[{id:"settle",states:["available","hold","pending","settled","duplicate_ignored"],balances:[[100,0,0],[0,100,0],[0,100,0],[0,0,100],[0,0,100]]},{id:"refund",states:["available","hold","pending","refunded","duplicate_ignored"],balances:[[100,0,0],[0,100,0],[0,100,0],[100,0,0],[100,0,0]]}],true);
  await navigate("/engineering.html");
  assert.equal(await evaluate("document.documentElement.lang"),"en");
  assert.equal(await evaluate("document.querySelector('#theme-control').textContent"),"Dark");
  await layout(390,".nav__inner,.review-grid,.review-card");
  assert.equal(await evaluate("document.querySelectorAll('#review-paths .review-card').length"),7);
  assert.equal(await evaluate("document.querySelectorAll('#case-index .review-card').length"),29);
  await viewport(1440);
  await layout(1440,".nav__inner,.review-grid,.review-card");
  await navigate("/index.html");
  assert.equal(await evaluate("document.documentElement.lang"),"en");
  assert.equal(await evaluate("document.querySelector('#theme-control').textContent"),"Dark");
  assert.equal(await evaluate("document.querySelectorAll('#start-here .curated-card').length"),6);
  await layout(1440,".curated-section,.curated-card");
  await viewport(390);
  await layout(390,".curated-section,.curated-card");
  await viewport(1440);
  console.log("OK: curated entry points desktop/mobile");
  const perf=await evaluate(`(() => {
    const n=performance.getEntriesByType("navigation")[0];
    const resources=performance.getEntriesByType("resource").filter(r=>r.name.startsWith(location.origin));
    return {documentBytes:n.decodedBodySize,resourceBytes:resources.reduce((a,r)=>a+r.decodedBodySize,0),resources:resources.length,domContentLoadedMs:Math.round(n.domContentLoadedEventEnd),loadMs:Math.round(n.loadEventEnd)};
  })()`);
  assert.ok(perf.documentBytes>0 && perf.resourceBytes>0,"local resource measurement");
  assert.ok(perf.documentBytes<=150000 && perf.documentBytes+perf.resourceBytes<=1500000,"local page byte budget: "+JSON.stringify(perf));
  console.log("OK: local navigation measurements "+JSON.stringify(perf));
  console.log("OK: static review index, mobile/desktop and persisted language");
  await viewport(390);
  for(const slug of ["chainscribe","rag-orchestrator","qa-e2e","verdictmesh","cargopulse","telconet","dodo-cv","lexforge","janqor","social-bridge","autoops","homeledger","worknest","sme-cashflow","concierge","islumi"]){
    await navigate("/cases/"+slug+".html");
    await layout(390,".nav__inner,.cs-hero-grid,.cs-aside,.cs-flow,.cs-cards article,.review-card,.cs-limits");
    assert.equal(await evaluate("document.querySelectorAll('#review details').length"),3);
    const first="document.querySelector('#review details')";
    assert.equal(await evaluate(first+".open"),false);
    await evaluate(first+".querySelector('summary').click()");
    assert.equal(await evaluate(first+".open"),true);
    await evaluate("document.querySelector('#lang').click()");
    assert.equal(await evaluate("document.documentElement.lang"),"ru");
    assert.equal(await evaluate(first+".open"),true);
    await evaluate("document.querySelector('#lang').click()");
    assert.equal(await evaluate("document.documentElement.lang"),"en");
    console.log("OK: technical interview disclosure and mobile case "+slug);
  }
  await navigate("/interview.html","document.querySelector('#lab')?.dataset.total === '48'");
  await layout(390,".nav__inner,.lab-filters,.lab-panel,.lab-panel textarea,.review-card");
  assert.equal(await evaluate("document.querySelector('#lab').dataset.filtered"),"48");
  const selectLab=async(id,value)=>evaluate("(()=>{const s=document.querySelector('#lab-"+id+"');s.value="+JSON.stringify(value)+";s.dispatchEvent(new Event('change',{bubbles:true}));})()");
  await selectLab("role","backend");
  await selectLab("project","homeledger");
  assert.equal(await evaluate("document.querySelector('#lab').dataset.filtered"),"3");
  assert.equal(await evaluate("document.querySelector('#lab-reference').hidden"),true);
  await evaluate("(()=>{const t=document.querySelector('#lab-answer');t.value='private test answer';t.dispatchEvent(new Event('input',{bubbles:true}));})()");
  await evaluate("document.querySelector('#lab-reveal').click()");
  assert.equal(await evaluate("document.querySelector('#lab-reference').hidden"),false);
  assert.ok(await evaluate("document.querySelector('#lab-reference-text').textContent.length > 10"));
  assert.equal(await evaluate("document.querySelector('#lab-source').getAttribute('href')"),"cases/homeledger.html#review");
  const questionId=await evaluate("document.querySelector('#lab-card').dataset.questionId");
  await evaluate("document.querySelector('#lang').click()");
  assert.equal(await evaluate("document.documentElement.lang"),"ru");
  assert.equal(await evaluate("document.querySelector('#lab-card').dataset.questionId"),questionId);
  assert.equal(await evaluate("document.querySelector('#lab-answer').value"),"private test answer");
  await evaluate("document.querySelector('#lang').click()");
  await evaluate("document.querySelector('#lab-known').click()");
  assert.ok(await evaluate("JSON.parse(localStorage.getItem('portfolio-interview-ratings-v1')).length===1"));
  assert.equal(await evaluate("localStorage.getItem('portfolio-interview-ratings-v1').includes('private test answer')"),false);
  await selectLab("review","repeat");
  assert.equal(await evaluate("document.querySelector('#lab-empty').hidden"),false);
  await navigate("/interview.html","document.querySelector('#lab')?.dataset.total === '48'");
  await selectLab("review","known");
  assert.equal(await evaluate("document.querySelector('#lab').dataset.filtered"),"1");
  assert.equal(await evaluate("document.querySelector('#lab-card').dataset.questionId"),questionId);
  assert.equal(await evaluate("document.querySelector('#lab-answer').value"),"");
  await evaluate("document.querySelector('#lab-clear').click();document.querySelector('#lab-clear-no').click()");
  assert.equal(await evaluate("document.querySelector('#lab').dataset.filtered"),"1");
  await evaluate("document.querySelector('#lab-clear').click();document.querySelector('#lab-clear-yes').click()");
  assert.equal(await evaluate("document.querySelector('#lab').dataset.filtered"),"0");
  await selectLab("review","all");
  await viewport(1440);
  await layout(1440,".nav__inner,.lab-filters,.lab-panel,.review-card");
  await viewport(390);
  console.log("OK: interview lab, 48 source questions, filters, language, self-assessment, privacy and reset");
  await navigate("/cases/pokepulse.html");
  await layout(390,".nav__inner,.cs-hero-grid,.cs-aside,.cs-flow,.cs-cards article,.cs-limits");
  console.log("OK: PokePulse mobile case");
  await evaluate("document.querySelector('#theme-control').click()");
  assert.equal(await evaluate("localStorage.getItem('portfolio-theme')"),"system");
  assert.equal(await evaluate("document.documentElement.hasAttribute('data-theme')"),false);
  assert.deepEqual(errors,[],"uncaught browser exceptions");
  console.log("OK: theme, persistence, accessible navigation, search, disclosure and contrast");
} finally {
  ws?.close();
  await stopBrowser();
  server.closeAllConnections?.();
  await new Promise(resolve=>server.close(resolve));
}
