/* Questions are read directly from public case pages, not duplicated. */
(() => {
  const sources=[["chainscribe","ChainScribe API","d v d"],["rag-orchestrator","Intelligent Support Orchestrator","d v d"],["qa-e2e","QA Microservices E2E","f v d"],["verdictmesh","VerdictMesh","f d v"],["cargopulse","CargoPulse","f d v"],["telconet","TelcoNet Guardian","f d v"],["dodo-cv","Dodo CV Table Detector","f d v"],["lexforge","LexForge AI","f d v"],["janqor","JANQOR","f d v"],["social-bridge","Social Content Bridge","d d d"],["autoops","AutoOps Brain","f v d"],["homeledger","HomeLedger","f d v"],["worknest","WorkNest API","f f d"],["sme-cashflow","SME Cashflow Copilot","f v v"],["concierge","Concierge Lead Gen Bot","d v d"],["islumi","ISLUMI","d f d"]];
  const $=id=>document.getElementById("lab-"+id);
  const roles=window.PORTFOLIO_ROLES||{}, key="portfolio-interview-ratings-v1";
  const labels={f:["Основы","Foundations"],d:["Архитектура и компромиссы","Design & trade-offs"],v:["Тестирование и проверка","Verification"]};
  const all=[],ratings=new Map(),answers=new Map();
  let filtered=[],cursor=0,revealed=false,failed=0,ready=false;
  const ru=()=>document.documentElement.lang!=="en", tr=(r,e)=>ru()?r:e, local=p=>p[ru()?0:1];
  function bilingual(node){if(!node?.dataset.ru||!node.dataset.en)throw Error("Missing bilingual text");return [node.dataset.ru,node.dataset.en];}
  function options(id,values){
    const select=$(id),selected=select.value||"all";
    select.replaceChildren(...values.map(([value,label])=>{const o=document.createElement("option");o.value=value;o.textContent=label;return o;}));
    select.value=values.some(x=>x[0]===selected)?selected:values[0][0];
  }
  function refreshFilters(){
    options("role",[["all",tr("Все направления","All roles")],...Object.entries(roles).map(([id,v])=>[id,v.title])]);
    options("topic",[["all",tr("Все типы","All types")],...Object.entries(labels).map(([id,p])=>[id,local(p)])]);
    const role=$("role").value;
    options("project",[["all",tr("Все проекты","All projects")],...sources.filter(([,name])=>role==="all"||roles[role]?.projects.includes(name)).map(([slug,name])=>[slug,name])]);
    options("review",[["all",tr("Все вопросы","All questions")],["new",tr("Не отмечены","Unrated")],["repeat",tr("Нужно повторить","Revisit")],["known",tr("Могу объяснить","Can explain")]]);
  }
  function save(){try{localStorage.setItem(key,JSON.stringify([...ratings]));}catch(_){}}
  function restore(){try{const entries=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(entries))for(const item of entries)if(Array.isArray(item)&&item.length===2&&all.some(q=>q.id===item[0])&&["known","repeat"].includes(item[1]))ratings.set(...item);}catch(_){}}
  function apply(preferId){
    refreshFilters();
    filtered=all.filter(q=>($("role").value==="all"||roles[$("role").value]?.projects.includes(q.name))&&($("topic").value==="all"||q.type===$("topic").value)&&($("project").value==="all"||q.slug===$("project").value)&&($("review").value==="all"||(ratings.get(q.id)||"new")===$("review").value));
    const i=filtered.findIndex(q=>q.id===preferId);cursor=i>=0?i:0;revealed=false;render();
  }
  function render(){
    if(!ready)return;
    const q=filtered[cursor],lab=document.getElementById("lab");
    lab.dataset.total=String(all.length);lab.dataset.filtered=String(filtered.length);
    $("message").textContent=tr("Доступно вопросов: ","Questions available: ")+all.length+(failed?tr(". Не удалось загрузить кейсов: ",". Cases unavailable: ")+failed:"");
    $("stats").textContent=tr("Всего самооценок: ","Self-assessed: ")+ratings.size+" / "+all.length+tr(" · Могу объяснить: "," · Can explain: ")+[...ratings.values()].filter(x=>x==="known").length;
    $("card").hidden=!q;$("empty").hidden=!!q;if(!q)return;
    $("card").dataset.questionId=q.id;$("progress").textContent=tr("Вопрос ","Question ")+(cursor+1)+" / "+filtered.length;
    $("bar").max=Math.max(1,filtered.length);$("bar").value=filtered.filter(x=>ratings.get(x.id)==="known").length;
    $("type").textContent=local(labels[q.type]);$("project-name").textContent=q.name;$("question").textContent=local(q.question);$("answer").value=answers.get(q.id)||"";
    $("reference").hidden=!revealed;$("reveal").setAttribute("aria-expanded",String(revealed));
    $("reveal").querySelector("span").textContent=revealed?tr("Скрыть разбор","Hide reference"):tr("Показать разбор","Reveal reference");
    $("reference-text").textContent=revealed?local(q.answer):"";$("source").href="cases/"+q.slug+".html#review";
    $("repeat").setAttribute("aria-pressed",String(ratings.get(q.id)==="repeat"));$("known").setAttribute("aria-pressed",String(ratings.get(q.id)==="known"));
    $("prev").disabled=cursor===0;$("next").disabled=cursor>=filtered.length-1;
  }
  function step(delta){cursor=Math.max(0,Math.min(filtered.length-1,cursor+delta));revealed=false;render();$("question").focus();}
  function rate(value){const q=filtered[cursor];if(!q||!revealed)return;ratings.set(q.id,value);save();if($("review").value!=="all"){const next=filtered[cursor+1]?.id||filtered[cursor-1]?.id;apply(next);}else if(cursor<filtered.length-1)step(1);else render();}
  for(const id of ["role","topic","project","review"])$(id).addEventListener("change",()=>apply());
  $("answer").addEventListener("input",()=>{const q=filtered[cursor];if(q)answers.set(q.id,$("answer").value);});
  $("reveal").addEventListener("click",()=>{revealed=!revealed;render();});
  $("prev").addEventListener("click",()=>step(-1));$("next").addEventListener("click",()=>step(1));
  $("repeat").addEventListener("click",()=>rate("repeat"));$("known").addEventListener("click",()=>rate("known"));
  $("clear").addEventListener("click",()=>{$("confirm").hidden=false;$("clear-no").focus();});
  $("clear-no").addEventListener("click",()=>{$("confirm").hidden=true;$("clear").focus();});
  $("clear-yes").addEventListener("click",()=>{ratings.clear();save();$("confirm").hidden=true;apply();$("clear").focus();});
  document.getElementById("lang")?.addEventListener("click",()=>{if(ready){refreshFilters();render();}});
  async function load([slug,name,types]){
    const response=await fetch("cases/"+slug+".html",{credentials:"same-origin"});if(!response.ok)throw Error("Case unavailable");
    const page=new DOMParser().parseFromString(await response.text(),"text/html"),cards=[...page.querySelectorAll("#review .review-card")],kinds=types.split(" ");
    if(cards.length!==kinds.length)throw Error("Question count changed");
    return cards.map((card,i)=>{const question=bilingual(card.querySelector("h3"));return {id:slug+":"+question[1],slug,name,type:kinds[i],question,answer:bilingual(card.querySelector("details p"))};});
  }
  Promise.allSettled(sources.map(load)).then(results=>{
    for(const result of results)if(result.status==="fulfilled")all.push(...result.value);else failed++;
    if(!all.length){$("message").textContent=tr("Не удалось загрузить вопросы. Используйте ссылки ниже.","Questions could not load. Use source links below.");return;}
    restore();ready=true;document.getElementById("lab").hidden=false;apply();
  });
})();
