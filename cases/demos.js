/* Deterministic, browser-only review scenarios. No API calls, credentials or live operations. */
(() => {
  const pair = (ru, en) => ({ru, en});
  const step = (node, status, ru, en, detailRu, detailEn, extra = {}) => ({node,status,title:pair(ru,en),detail:pair(detailRu,detailEn),...extra});
  const model = {
    signalbox: {
      nodes:["Webhook","PostgreSQL","Worker","HTTP receiver","History"],
      scenarios:[
        {id:"retry",label:pair("HTTP 503 → повтор → 200","HTTP 503 → retry → 200"),steps:[
          step(0,"received","Событие принято","Event received","Получено условное входящее событие.","A sample incoming event is received."),
          step(1,"queued","Задание сохранено","Job persisted","Задание ожидает выдачи в SQL-очереди.","The durable SQL job awaits a claim."),
          step(2,"processing","Воркер получил аренду","Worker claimed lease","Claim token фиксирует текущего владельца.","A claim token identifies the current owner."),
          step(3,"http_503","Получен HTTP 503","HTTP 503 received","Сбой внешнего получателя; успешная доставка не заявлена.","External receiver failure; delivery is not declared successful."),
          step(4,"retry_scheduled","Запланирован повтор","Retry scheduled","Обновление задания и запись результата попытки атомарны.","Job update and attempt history are atomic."),
          step(2,"processing","Повторная выдача","Retry claimed","После backoff воркер получает готовое задание.","After backoff the worker claims the eligible job."),
          step(3,"http_200","Получен HTTP 200","HTTP 200 received","Получатель ответил успешно.","The receiver returns success."),
          step(4,"sent","История зафиксирована","History committed","Задание sent, известные попытки отражены в истории.","Job is sent; known attempts appear in history.")
        ]},
        {id:"lease",label:pair("Падение воркера и восстановление","Worker crash and recovery"),steps:[
          step(1,"queued","Задание сохранено","Job persisted","Запись существует независимо от процесса.","The row outlives the process."),
          step(2,"processing","Первый claim","First claim","Первому воркеру выдан токен аренды.","First worker owns a lease token."),
          step(2,"unknown","Воркер недоступен","Worker unavailable","Исход внешней доставки неизвестен; HTTP-код не выдумывается.","External outcome is unknown; no invented HTTP status."),
          step(1,"lease_recovered","Аренда истекла","Lease expired","Задание доступно повторной выдаче.","Expired job is eligible for recovery."),
          step(2,"processing","Новый токен","New token","Новый воркер получает ту же идентичность задания.","A new worker claims the same job identity."),
          step(4,"stale_rejected","Старое завершение отклонено","Stale completion rejected","Старый claim token больше не дает право записать результат.","The old claim token cannot commit a result."),
          step(4,"sent","Новый результат сохранен","New result committed","At-least-once: получатель может увидеть дубликат; нужна его дедупликация.","At-least-once: a receiver may see duplicates; receiver deduplication is required.")
        ]}
      ]
    },
    zvuk:{
      nodes:["Telegram","Reservation","SQL queue","Worker","Delivery"],
      scenarios:[
        {id:"duplicate",label:pair("Два одинаковых запроса","Two duplicate requests"),steps:[
          step(0,"request","Первый запрос","First request","Пользователь выбирает медиа.","A user chooses media."),
          step(1,"reserved","Резервирование","Reservation","Транзакционная advisory lock сериализует запросы пользователя.","A transaction advisory lock serializes the user's requests."),
          step(1,"duplicate","Повторный callback","Duplicate callback","Активный дубль не создает второе задание.","An active duplicate does not create a second job."),
          step(2,"queued","Одна запись в SQL","One SQL job","NOTIFY лишь будит обработчик; запись долговечна.","NOTIFY only wakes the worker; the SQL row is durable."),
          step(3,"processing","Задание выдано","Job claimed","SKIP LOCKED защищает конкурентную выдачу.","SKIP LOCKED protects concurrent claims."),
          step(4,"delivered","Отметка доставки","Delivery marked","Фиксируется результат; внешняя отправка не exactly-once.","A delivery marker is stored; external sending is not exactly-once.")
        ]},
        {id:"recovery",label:pair("Падение обработчика","Worker crash"),steps:[
          step(2,"queued","Задание в БД","Job in database","SQL-строка сохраняет работу независимо от уведомления.","SQL preserves work independently of wake-up notifications."),
          step(3,"processing","Аренда задания","Job lease","Воркер получает задание и срок аренды.","A worker obtains a job and lease deadline."),
          step(3,"interrupted","Обработка прервана","Processing interrupted","Задание не удаляется при остановке процесса.","The job is not deleted when the process stops."),
          step(2,"lease_expired","Истек срок аренды","Lease expired","Просроченная аренда доступна для повторной обработки.","Expired leases are eligible for processing again."),
          step(3,"processing","Новый обработчик","New worker","Следующий обработчик получает доступную работу.","A new worker claims eligible work."),
          step(4,"delivered","Результат сохранен","Result stored","Возможность повторной внешней отправки требует учета.","Possible duplicate external delivery must be accounted for.")
        ]}
      ]
    },
    dota:{
      nodes:["Buyer","Deal","Escrow","Resolution","Seller"],
      scenarios:[
        {id:"settle",label:pair("Успешная сделка","Successful deal"),steps:[
          step(0,"available","Доступные средства","Available funds","Условные 100 единиц у покупателя.","The buyer has 100 sample units.",{balances:[100,0,0]}),
          step(1,"hold","Резервирование","Hold","Средства переведены в эскроу сбалансированной проводкой.","Funds move to escrow using a balanced posting.",{balances:[0,100,0]}),
          step(2,"pending","Ожидание результата","Awaiting outcome","Эскроу сохраняется до разрешения сделки.","Escrow remains held until resolution.",{balances:[0,100,0]}),
          step(3,"settled","Разрешение сделки","Deal resolved","В упрощенной модели средства переводятся продавцу.","In the simplified model funds move to the seller.",{balances:[0,0,100]}),
          step(4,"duplicate_ignored","Повтор разрешения","Repeated resolution","Повторная операция не должна создать вторую проводку.","A repeated operation must not create another posting.",{balances:[0,0,100]})
        ]},
        {id:"refund",label:pair("Отмена и возврат","Cancellation and refund"),steps:[
          step(0,"available","Доступные средства","Available funds","Условные 100 единиц у покупателя.","The buyer has 100 sample units.",{balances:[100,0,0]}),
          step(1,"hold","Резервирование","Hold","Средства переводятся в эскроу.","Funds move to escrow.",{balances:[0,100,0]}),
          step(2,"pending","Сделка ожидает","Deal pending","Пока результат не определен, деньги остаются в резерве.","Until resolution, funds remain held.",{balances:[0,100,0]}),
          step(3,"refunded","Возврат","Refund","Средства возвращаются покупателю; продавец ничего не получает.","Funds return to buyer; the seller receives nothing.",{balances:[100,0,0]}),
          step(3,"duplicate_ignored","Повтор возврата","Repeated refund","Повтор не должен увеличить баланс.","A repeated refund must not increase the balance.",{balances:[100,0,0]})
        ]}
      ]
    }
  };

  function init(root) {
    const data=model[root.dataset.demo];
    if(!data) return;
    const selector=root.querySelector("[data-scenario]");
    const next=root.querySelector("[data-next]");
    const back=root.querySelector("[data-back]");
    const reset=root.querySelector("[data-reset]");
    const graph=root.querySelector("[data-graph]");
    const title=root.querySelector("[data-step-title]");
    const description=root.querySelector("[data-step-detail]");
    const status=root.querySelector("[data-step-status]");
    const progress=root.querySelector("[data-progress]");
    const log=root.querySelector("[data-log]");
    const ledger=root.querySelector("[data-ledger]");
    const controls=root.querySelector("[data-controls]");
    let scenario=0,index=0;
    const lang=()=>document.documentElement.lang==="en"?"en":"ru";
    function make(tag,value,cls) {
      const el=document.createElement(tag);el.textContent=value;
      if(cls)el.className=cls;
      return el;
    }
    function render() {
      const locale=lang(),ru=locale==="ru",path=data.scenarios[scenario],current=path.steps[index];
      selector.replaceChildren(...data.scenarios.map((item,i)=>{const option=make("option",item.label[locale]);option.value=String(i);return option;}));
      selector.value=String(scenario);
      graph.replaceChildren(...data.nodes.map((node,i)=>{
        const element=make("li",node,"demo-node");
        if(i===current.node) {element.setAttribute("aria-current","step");element.dataset.active="true";}
        return element;
      }));
      title.textContent=current.title[locale];
      description.textContent=current.detail[locale];
      status.textContent=current.status;
      progress.textContent=(ru?"Шаг ":"Step ")+(index+1)+" / "+path.steps.length;
      root.dataset.state=current.status;
      root.dataset.scenarioId=path.id;
      log.replaceChildren(...path.steps.slice(0,index+1).map((item,i)=>make("li",(i+1)+". "+item.status+" — "+item.title[locale])));
      if(ledger){
        ledger.replaceChildren();
        const values=current.balances;
        if(values){
          const names=ru?["Покупатель","Эскроу","Продавец"]:["Buyer","Escrow","Seller"];
          values.forEach((value,i)=>{const cell=make("div","");cell.append(make("span",names[i]),make("strong",String(value)));ledger.append(cell);});
          const total=values.reduce((a,b)=>a+b,0);
          ledger.dataset.total=String(total);
          ledger.append(make("p",(ru?"Сумма условных единиц: ":"Total sample units: ")+total,"demo-total"));
        }
      }
      back.disabled=index===0;
      next.disabled=index===path.steps.length-1;
      reset.disabled=index===0;
    }
    selector.addEventListener("change",()=>{const value=Number(selector.value);if(Number.isInteger(value)&&data.scenarios[value]){scenario=value;index=0;render();}});
    next.addEventListener("click",()=>{if(index<data.scenarios[scenario].steps.length-1){index++;render();}});
    back.addEventListener("click",()=>{if(index>0){index--;render();}});
    reset.addEventListener("click",()=>{index=0;render();});
    // Existing case.js changes the document language on the same click. It is loaded first.
    document.querySelector("#lang")?.addEventListener("click",render);
    controls.hidden=false;
    root.querySelector("[data-demo-fallback]").hidden=true;
    render();
  }
  document.querySelectorAll("[data-demo]").forEach(init);
})();
