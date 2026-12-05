import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { runInNewContext } from "node:vm";

// This is a narrow repository regression gate, not a general HTML parser or penetration test.
const policy = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'";
const rootPages=(await readdir(".")).filter(name=>name.endsWith(".html"));
const casePages=(await readdir("cases")).filter(name=>name.endsWith(".html")).map(name=>"cases/"+name);
const pages=[...rootPages,...casePages].sort();
assert.ok(pages.includes("index.html") && pages.includes("engineering.html") && pages.includes("interview.html"));
const sitemap=await readFile("sitemap.xml","utf8");
const urls=[...sitemap.matchAll(/<loc>https:\/\/dizzyz7\.github\.io\/dimashjanibekov\.github\.io\/([^<]*)<\/loc>/g)].map(m=>m[1]||"index.html");
assert.ok(urls.every(path=>pages.includes(path)),"Every sitemap HTML page is covered");
for(const path of pages){
  const html=await readFile(path,"utf8");
  const marker='<meta http-equiv="Content-Security-Policy" content="'+policy+'">';
  assert.equal(html.split(marker).length,2,path+": exact single CSP");
  assert.ok(html.indexOf(marker)<html.indexOf("</head>"),path+": CSP in head");
  const firstResource=html.search(/<(?:script|link|img|style|iframe)\b/i);
  assert.ok(firstResource<0||html.indexOf(marker)<firstResource,path+": CSP before resources");
  assert.ok(html.includes('<meta name="referrer" content="no-referrer">'),path+": referrer policy");
  assert.ok(!/\s(?:style|on[a-z]+)\s*=|<(?:iframe|object|embed|base|form|style)\b/i.test(html),path+": no active inline attributes or embedded content");
  for(const match of html.matchAll(/<script\b([^>]*)>/gi)){
    const attrs=match[1];
    if(/\btype="application\/ld\+json"/i.test(attrs)){assert.ok(!/\bsrc=/i.test(attrs),path+": inert JSON-LD only");continue;}
    const source=attrs.match(/\bsrc="([^"]+)"/i)?.[1];
    assert.ok(source && /^(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+\.js(?:\?v=[a-z0-9_-]+)?$/i.test(source),path+": local executable scripts only");
  }
  for(const match of html.matchAll(/<(?:img|link)\b[^>]*>/gi)){
    const tag=match[0];
    if(/\brel="canonical"/i.test(tag))continue;
    const source=tag.match(/\b(?:src|href)="([^"]+)"/i)?.[1];
    if(source)assert.ok(!/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(source),path+": no external resource "+source);
  }
  for(const match of html.matchAll(/<a\b[^>]*>/gi)){
    const tag=match[0],href=tag.match(/\bhref="([^"]*)"/i)?.[1];
    if(href){assert.ok(!/^(?:javascript|data|vbscript|http):|^\/\//i.test(href.trim()),path+": unsafe link");}
    if(/\btarget="_blank"/i.test(tag))assert.ok(/\brel="[^"]*\bnoopener\b[^"]*"/i.test(tag),path+": new tab isolation");
  }
}
const context={window:{}};
runInNewContext(await readFile("projects.js","utf8"),context,{timeout:1000});
const projects=context.window.PORTFOLIO_PROJECTS;
for(const p of projects){
  if(p.url!=null)assert.equal(p.url,"https://dotaex.ru/",p.name+": approved demo");
  if(p.repo!=null)assert.match(p.repo,/^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/,p.name+": repository slug");
  if(p.caseStudy)assert.ok(casePages.includes(p.caseStudy),p.name+": known local case");
}
const js=await readFile("script.js","utf8");
assert.ok(!/element\.innerHTML\s*=/.test(js),"Translations must not assign HTML directly");
assert.ok(js.includes("document.createTextNode(part)")&&js.includes("renderTranslation(element, value)"),"Text-node translation");
const lab=await readFile("interview.js","utf8");
assert.ok(lab.includes('fetch("cases/"+slug+".html"')&&!lab.includes('fetch("http')&&!lab.includes("JSON.stringify([...answers])"),"Local interview data boundary");
console.log("OK: security policy on "+pages.length+" HTML pages; local scripts, resources, links and catalog boundaries");
