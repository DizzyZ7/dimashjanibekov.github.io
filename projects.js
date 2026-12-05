window.PORTFOLIO_PROJECTS = [
{
  "name": "Dota Exchange",
  "repo": null,
  "url": "https://dotaex.ru/",
  "caseStudy": "cases/dota-exchange.html",
    "interactiveDemo": true,
  "category": "Product / Transaction Integrity",
  "status": {
    "ru": "private source · independent MVP",
    "en": "private source · independent MVP"
  },
  "featured": true,
  "stack": [
    "TypeScript",
    "NestJS",
    "PostgreSQL",
    "Prisma",
    "Redis"
  ],
  "ru": {
    "summary": "Самостоятельный P2P-маркетплейс игровых предметов.",
    "challenge": "Согласовать жизненный цикл сделки, учет баланса и внешнее подтверждение обмена.",
    "architecture": "Web / Telegram → backend → PostgreSQL → external integrations.",
    "proof": "В закрытом коде проверены модели финансового учета, транзакционные механизмы и тестовые сценарии. Реальные платежи и выплаты не заявлены как действующие."
  },
  "en": {
    "summary": "Independent P2P marketplace for game items.",
    "challenge": "Coordinate deal lifecycle, balance accounting and external trade verification.",
    "architecture": "Web / Telegram → backend → PostgreSQL → external integrations.",
    "proof": "Private source review confirmed accounting models, transaction mechanisms and test scenarios. Live real-money payments and payouts are not claimed."
  }
},
{
  "name": "Zvuk",
  "caseStudy": "cases/zvuk.html",
    "interactiveDemo": true,
  "repo": "Zvuk",
  "category": "Python / Async Automation",
  "status": {
    "ru": "public · independent project",
    "en": "public · independent project"
  },
  "featured": true,
  "stack": [
    "Python",
    "aiogram",
    "PostgreSQL",
    "SQLAlchemy",
    "FFmpeg"
  ],
  "ru": {
    "summary": "Асинхронный Telegram-сервис обработки медиа.",
    "challenge": "Не блокировать обработку сообщений и не выполнять одну работу несколько раз.",
    "architecture": "Telegram → async service → PostgreSQL state → media processing.",
    "proof": "app/core/state.py: атомарные upsert, TTL и advisory locks; app/core/database.py: async SQLAlchemy и пул соединений."
  },
  "en": {
    "summary": "Asynchronous Telegram media processing service.",
    "challenge": "Keep message handling responsive and avoid redundant work.",
    "architecture": "Telegram → async service → PostgreSQL state → media processing.",
    "proof": "app/core/state.py: atomic upserts, TTL and advisory locks; app/core/database.py: async SQLAlchemy and connection pooling."
  }
},
  {
    name: "JANQOR",
    caseStudy: "cases/janqor.html",
    repo: null,
    url: null,
    category: "B2B SaaS / Operational Control Plane",
    status: {
      ru: "private · active product development",
      en: "private · active product development"
    },
    featured: false,
    stack: ["Python", "FastAPI", "PostgreSQL", "SQLAlchemy async", "Redis", "Celery"],
    ru: {
      summary: "Operational control plane поверх существующих CRM, касс, 1С, мессенджеров и других источников: выявляет потери и риски, запускает управляемые действия, сохраняет доказательства и считает подтвержденный эффект.",
      challenge: "Бизнес-потери часто размазаны между системами, а обычная BI-панель показывает факт слишком поздно и не замыкает цикл от обнаружения до подтвержденного результата.",
      architecture: "Sources/connectors → normalize → detect → incident/evidence → approve/act → transactional outbox → verify → Value Ledger / operator UI.",
      proof: "Multi-tenant boundaries, tenant/location-scoped operator credentials, transactional outbox, readiness/telemetry, pilot bootstrap, value reporting и PostgreSQL E2E. Первый вертикальный рынок — рестораны и кафе."
    },
    en: {
      summary: "An operational control plane above existing CRM, POS, ERP, messaging and operational sources: it detects loss/risk patterns, executes governed actions, preserves evidence and measures recovered value.",
      challenge: "Operational loss is usually fragmented across systems; a dashboard may reveal it too late and does not close the loop from detection to verified business effect.",
      architecture: "Sources/connectors → normalize → detect → incident/evidence → approve/act → transactional outbox → verify → Value Ledger / operator UI.",
      proof: "Multi-tenant boundaries, tenant/location-scoped operator credentials, transactional outbox, readiness/telemetry, pilot bootstrap, value reporting and PostgreSQL E2E. Restaurants and small food-service chains are the first vertical."
    }
  },
  {
    name: "VINFLOW",
    caseStudy: "cases/vinflow.html",
    repo: null,
    category: "B2B SaaS / Document Automation",
    status: {
      ru: "private · pilot prototype",
      en: "private · pilot prototype"
    },
    featured: false,
    stack: ["Python", "FastAPI", "PostgreSQL", "React", "OCR", "Docker"],
    ru: {
      summary: "Система обработки автомобильных документов и учета сделок: загрузка файлов, OCR, проверка данных оператором и контролируемые переходы состояний автомобилей.",
      challenge: "Документы приходят в разных форматах, данные приходится переносить вручную, а ошибки при внесении в учет дорого обходятся бизнесу.",
      architecture: "PDF / image intake → OCR & extraction → human review → audited inventory → reserved vehicle → sale workflow.",
      proof: "Рабочий локальный прототип с разделением организаций, журналированием и проверкой основных сценариев. Тесты и smoke-проверки предусмотрены. Не заявляется как готовый production SaaS."
    },
    en: {
      summary: "A vehicle document and inventory workflow: file intake, OCR, operator review and guarded vehicle and sales state transitions.",
      challenge: "Business documents arrive in incompatible formats and manual re-entry introduces expensive inventory and sales errors.",
      architecture: "PDF / image intake → OCR & extraction → human review → audited inventory → reserved vehicle → sale workflow.",
      proof: "A locally deployable tenant-aware pilot prototype with audit history and CI-tested workflows. Unit and smoke checks are configured; not yet production-ready."
    }
  },
  {
    name: "ChainScribe API",
    caseStudy: "cases/chainscribe.html",
    repo: "ChainScribe-API",
    category: "Python / Security-Focused Backend",
    status: {
      ru: "public · production-style backend",
      en: "public · production-style backend"
    },
    featured: true,
    stack: ["Python", "Django Ninja", "PostgreSQL", "Redis", "JWT", "Docker"],
    ru: {
      summary: "Backend публикационной платформы с двумя схемами аутентификации, жесткими ownership-границами, аудитом и security-oriented CI.",
      challenge: "CRUD сам по себе не доказывает backend-зрелость: нужны корректная авторизация, защита от IDOR/mass assignment, безопасный lifecycle токенов, транзакции, журналирование и проверяемый release path.",
      architecture: "Django Ninja API → auth / transactional services → PostgreSQL; Redis для rate limiting; immutable audit events и structured logs для security-relevant действий.",
      proof: "Argon2, opaque tokens с SHA-256-only storage, JWT rotation/blacklist, row locks, ownership enforcement, credential redaction, PostgreSQL integration tests, Docker smoke journey."
    },
    en: {
      summary: "A publishing backend with dual authentication, strict ownership boundaries, immutable auditing and security-oriented CI.",
      challenge: "CRUD alone does not prove backend maturity: authorization, IDOR/mass-assignment controls, token lifecycle, transactions, auditability and a reviewable release path matter.",
      architecture: "Django Ninja API → auth / transactional services → PostgreSQL; Redis for rate limiting; immutable audit events and structured logs for security-relevant actions.",
      proof: "Argon2, opaque tokens with SHA-256-only storage, JWT rotation/blacklist, row locks, ownership enforcement, credential redaction, PostgreSQL integration tests, Docker smoke journey."
    }
  },
  {
    name: "StormRelay",
    caseStudy: "cases/stormrelay.html",
    repo: "StormRelay",
    category: "Distributed Systems / SRE",
    status: {
      ru: "public · milestones 0–4 implemented",
      en: "public · milestones 0–4 implemented"
    },
    featured: true,
    stack: ["Go", "PostgreSQL", "NATS JetStream", "OIDC", "OpenTelemetry"],
    ru: {
      summary: "Self-hosted control plane для event correlation, incident response и durable automation с четкими failure semantics.",
      challenge: "События из разных источников дублируются, теряют контекст и требуют ручной корреляции, acknowledgement и восстановления после частичных сбоев.",
      architecture: "Authenticated webhooks → CloudEvents-compatible normalization → JetStream → transactional consumers → incidents → policies → durable runbooks/plugins → append-only audit.",
      proof: "At-least-once без ложного exactly-once claim, PostgreSQL uniqueness/dedup, DLQ/retries, fail-closed RBAC, guarded OIDC, OpenTelemetry через async boundaries, failure drills и reproducible benchmarks."
    },
    en: {
      summary: "A self-hosted control plane for event correlation, incident response and durable automation with explicit failure semantics.",
      challenge: "Events from multiple sources are duplicated, lose context and require manual correlation, acknowledgement and recovery after partial failures.",
      architecture: "Authenticated webhooks → CloudEvents-compatible normalization → JetStream → transactional consumers → incidents → policies → durable runbooks/plugins → append-only audit.",
      proof: "At-least-once without a false exactly-once claim, PostgreSQL uniqueness/deduplication, DLQ/retries, fail-closed RBAC, guarded OIDC, OpenTelemetry across async boundaries, failure drills and reproducible benchmarks."
    }
  },
  {
    name: "SignalBox",
    caseStudy: "cases/signalbox.html",
    "interactiveDemo": true,
    repo: "SignalBox",
    category: "Go / Integration Platform",
    status: {
      ru: "public · production-oriented gateway",
      en: "public · production-oriented gateway"
    },
    featured: true,
    stack: ["Go", "PostgreSQL", "HMAC", "OpenAPI", "Prometheus"],
    ru: {
      summary: "Компактный self-hosted webhook gateway с durable delivery, replay, audit trail и встроенной admin UI.",
      challenge: "Команды постоянно повторяют glue-code: проверка webhook, хранение, дедупликация, retries, уведомления, replay и диагностика доставки.",
      architecture: "Webhook → rate limit → token-hash lookup → deduplication → PostgreSQL event log → durable delivery queue → Telegram / HMAC-signed HTTP forwarding.",
      proof: "SHA-256 token storage/rotation, HMAC forwarding, SSRF guard, retry/backoff queue, cursor pagination, Prometheus metrics, backup/restore, CodeQL, Trivy и GHCR publishing."
    },
    en: {
      summary: "A compact self-hosted webhook gateway with durable delivery, replay, auditability and an embedded admin UI.",
      challenge: "Teams repeatedly rebuild glue code for webhook verification, storage, deduplication, retries, notifications, replay and delivery diagnostics.",
      architecture: "Webhook → rate limit → token-hash lookup → deduplication → PostgreSQL event log → durable delivery queue → Telegram / HMAC-signed HTTP forwarding.",
      proof: "SHA-256 token storage/rotation, HMAC forwarding, SSRF guard, retry/backoff queue, cursor pagination, Prometheus metrics, backup/restore, CodeQL, Trivy and GHCR publishing."
    }
  },
  {
    name: "Intelligent Support Orchestrator",
    caseStudy: "cases/rag-orchestrator.html",
    repo: "Intelligent-Support-Orchestrator-with-RAG-Async-Processing",
    category: "AI Backend / RAG",
    status: { ru: "public · reproducible local stack", en: "public · reproducible local stack" },
    featured: false,
    ru: { summary: "FastAPI, Celery/Redis, Qdrant и приватные заметки Zendesk. Redis lease, marker и ограниченные повторы; качество retrieval и гарантии доставки требуют отдельной проверки." },
    en: { summary: "FastAPI, Celery/Redis, Qdrant and private Zendesk notes. Tokenized leases, markers and bounded retries; retrieval quality and delivery guarantees require separate verification." }
  },
  {
    name: "WTF / Work Task Flow",
    repo: "WTF_Tast_Manager",
    category: "Fullstack / Domain Architecture",
    featured: false,
    ru: { summary: "Self-hosted task/project platform: доменная модель вынесена в независимый core, отдельно подключаются PostgreSQL, REST/OpenAPI, realtime collaboration и UI." },
    en: { summary: "A self-hosted task/project platform whose domain model lives in an independent core and is adapted separately to PostgreSQL, REST/OpenAPI, realtime collaboration and UI." }
  },
  {
    name: "QA Microservices E2E",
    caseStudy: "cases/qa-e2e.html",
    repo: "qa-microservices-e2e-playwright-py",
    category: "Quality / Reliability",
    featured: false,
    ru: { summary: "E2E framework, который проверяет полный API → UI → PostgreSQL path, а не только HTTP-ответ: fixtures, cleanup, DB assertions, traces/screenshots, Allure и CI." },
    en: { summary: "An E2E framework validating the full API → UI → PostgreSQL path rather than only HTTP responses: fixtures, cleanup, DB assertions, traces/screenshots, Allure and CI." }
  },
  {
    name: "HomeLedger",
    caseStudy: "cases/homeledger.html",
    repo: "home-ledger",
    stack: ["Flutter", "FastAPI", "PostgreSQL", "SQLAlchemy", "Alembic"],
    category: "Mobile + Backend Product",
    featured: false,
    ru: { summary: "Self-hosted приложение учета вещей, гарантий и обслуживания: Flutter-клиент, FastAPI backend, PostgreSQL, JWT, миграции, тесты и Docker Compose." },
    en: { summary: "A self-hosted household inventory, warranty and maintenance product with a Flutter client, FastAPI backend, PostgreSQL, JWT, migrations, tests and Docker Compose." }
  },
  {
    name: "AI Ticket Agent",
    repo: "ai-ticket-agent",
    category: "AI / Support Automation",
    featured: false,
    ru: { summary: "FastAPI-сервис AI-assisted обработки обращений: category, priority и draft reply, PostgreSQL/Redis persistence и явная защита от duplicate requests." },
    en: { summary: "A FastAPI service for AI-assisted ticket processing: category, priority and draft reply, PostgreSQL/Redis persistence and explicit duplicate-request handling." }
  },
  {
    name: "TelcoNet Guardian",
    caseStudy: "cases/telconet.html",
    repo: "TelcoNet-Guardian",
    stack: ["Python", "asyncio", "ICMP", "Prometheus", "FastAPI"],
    category: "Network Automation / Monitoring",
    featured: false,
    ru: { summary: "Прототип ICMP-мониторинга с asyncio и Prometheus. Обнаружен дефект SLA-экспорта; активные BGP/SNMP-проверки и готовность к эксплуатации не подтверждены." },
    en: { summary: "Asyncio ICMP monitoring prototype with Prometheus. SLA export defect identified; active BGP/SNMP polling and operational readiness remain unverified." }
  },
  {
    name: "Dodo CV Table Detector",
    caseStudy: "cases/dodo-cv.html",
    repo: "dodo-cv-table-detector",
    stack: ["Python", "OpenCV", "NumPy", "Pandas"],
    category: "Computer Vision",
    featured: false,
    ru: { summary: "Lightweight OpenCV pipeline для occupancy states по ROI/background modeling с temporal smoothing, event timeline и CSV/JSON export." },
    en: { summary: "A lightweight OpenCV occupancy-state pipeline using ROI/background modeling, temporal smoothing, an event timeline and CSV/JSON export." }
  },
  {
    name: "SME Cashflow Copilot",
    caseStudy: "cases/sme-cashflow.html",
    repo: "sme-cashflow-copilot",
    stack: ["Python", "FastAPI", "Streamlit", "SQLite"],
    category: "Decision Support / Data",
    featured: false,
    ru: { summary: "Детерминированный прогноз баланса по дням и what-if сценарии. Точность прогноза и экономический эффект не измерены." },
    en: { summary: "Deterministic daily balance projections and what-if scenarios. Forecast accuracy and business impact are unmeasured." }
  },
  {
    name: "Catoku",
    caseStudy: "cases/catoku.html",
    repo: null,
    category: "Telegram Mini App / Game Backend",
    featured: false,
    ru: { summary: "Игровая Telegram Mini App: серверная проверка головоломок, уровни, ежедневные задания, сезоны, лидерборды и экономика косметических наград." },
    en: { summary: "A Telegram Mini App with server-validated puzzles, progression, daily challenges, seasons, leaderboards and a cosmetic reward economy." }
  },
  {
    name: "ISLUMI",
    caseStudy: "cases/islumi.html",
    repo: null,
    url: null,
    stack: ["Python", "FastAPI", "PostgreSQL", "SQLAlchemy", "React"],
    category: "Fullstack / Telegram Mini App",
    featured: false,
    ru: { summary: "Играбельный тестовый прототип мира с островами, экспедициями, коллекцией существ и серверной прогрессией на FastAPI, PostgreSQL и React." },
    en: { summary: "A playable test prototype with procedural islands, expeditions, creature collection and server-backed progression built with FastAPI, PostgreSQL and React." }
  },
  {
    name: "TOUCH GRASS.exe",
    repo: "Grass",
    category: "Interactive Web / Telegram Mini App",
    featured: false,
    ru: { summary: "Интерактивная мемная Mini App с Canvas-анимацией, серверными игровыми сессиями, достижениями и ежедневными заданиями. Экспериментальный продукт." },
    en: { summary: "An interactive meme-themed Mini App with Canvas animation, server-side game sessions, achievements and daily challenges. Experimental product." }
  },
  {
    name: "WorkNest API",
    caseStudy: "cases/worknest.html",
    repo: "worknest-api",
    stack: ["Python", "FastAPI", "SQLAlchemy"],
    category: "Python Backend",
    featured: false,
    ru: { summary: "Базовый FastAPI API инцидентов с SQLAlchemy и сервисным слоем; авторизация, миграции и пагинация требуют усиления." },
    en: { summary: "Minimal FastAPI incident API with SQLAlchemy and a service layer; authorization, migration discipline and pagination need hardening." }
  },
{
  "name": "Sentinel",
  "caseStudy": "cases/sentinel.html",
  "repo": "Sentinel",
  "category": "Security / CLI",
  "featured": false,
  "status": {
    "ru": "public · independent project",
    "en": "public · independent project"
  },
  "ru": {
    "summary": "CLI и регрессионные проверки: редактирование секретов, baseline fingerprints и коды политик."
  },
  "en": {
    "summary": "Security-oriented CLI regression checks: redaction, baseline fingerprints and policy exit codes."
  }
},
{
  "name": "ForgeQuorum",
  "caseStudy": "cases/forgequorum.html",
  "repo": "Forge-Quorum",
  "category": "Developer Tooling",
  "featured": false,
  "status": {
    "ru": "public · independent project",
    "en": "public · independent project"
  },
  "ru": {
    "summary": "Python CLI и переиспользуемые инженерные процессы Codex; не автономный планировщик."
  },
  "en": {
    "summary": "Python CLI and reusable Codex engineering workflows; not an autonomous scheduler."
  }
},
{
  "name": "CargoPulse",
  "caseStudy": "cases/cargopulse.html",
  "stack": [".NET 10", "C#", "Aspire", "PostgreSQL", "RabbitMQ", "OpenTelemetry"],
  "repo": "CargoPulse",
  "category": ".NET / Platform Foundation",
  "featured": false,
  "status": {
    "ru": "public · independent project",
    "en": "public · independent project"
  },
  "ru": {
    "summary": "Фундамент .NET с locked restore, CI и сборкой контейнеров; логистические сценарии еще не реализованы."
  },
  "en": {
    "summary": "Foundation milestone with locked restore, CI and container builds; shipment workflows are not implemented."
  }
},
{
  "name": "Concierge Lead Gen Bot",
  "caseStudy": "cases/concierge.html",
  "repo": "Concierge-Lead-Gen-Bot",
  "stack": ["Python", "aiogram", "Telethon", "PostgreSQL", "SQLAlchemy"],
  "category": "Python / Automation",
  "featured": false,
  "status": {
    "ru": "public · independent project",
    "en": "public · independent project"
  },
  "ru": {
    "summary": "Прототип Telegram-автоматизации с aiogram, Telethon и async SQLAlchemy; предусмотрена ручная проверка."
  },
  "en": {
    "summary": "Telegram automation prototype with aiogram, Telethon and async SQLAlchemy dependencies; human review described."
  }
},
{
  "name": "IKF Hundredth Window",
  "repo": "IKF-Hundredth-Window",
  "category": "Frontend / Community",
  "featured": false,
  "status": {
    "ru": "public · independent project",
    "en": "public · independent project"
  },
  "ru": {
    "summary": "Сайт сообщества со структурированным JSON-каталогом историй; без заявления об общем backend."
  },
  "en": {
    "summary": "Community website with a structured JSON story catalog; no shared backend claimed."
  }
},
{
  "name": "Offline Speech STT/TTS",
    "caseStudy": "cases/speech-ai.html",
  "repo": "voice_project_rhvoice",
  "category": "Speech AI / Industrial Automation",
  "featured": false,
  "status": {
    "ru": "public · prototype / team case",
    "en": "public · prototype / team case"
  },
  "ru": {
    "summary": "Автономный голосовой сервис: STT/TTS, FastAPI, оркестрация, MQTT и мониторинг в конфигурации Compose. Прототип, не сертифицированная промышленная система."
  },
  "en": {
    "summary": "Offline speech service: STT/TTS, FastAPI, orchestration, MQTT and monitoring in Compose. Prototype, not a certified industrial system."
  }
},
{
  "name": "Intelligence Cup — TIIm",
    "caseStudy": "cases/tiim-pulse.html",
  "repo": "GAZPROM_Intelligence_Cup_2026",
  "category": "Team Competition / AI & Product Analytics",
  "featured": false,
  "status": {
    "ru": "public · team competition project",
    "en": "public · team competition project"
  },
  "ru": {
    "summary": "Три командных кейса: HR, ИИ-агент Pulse и ретейл. Pulse — локальный прототип; в CI предусмотрены Python unit/API-тесты. Участие, не победа и не коммерческое внедрение."
  },
  "en": {
    "summary": "Three team cases: HR, Pulse AI agent and retail. Pulse is a local prototype with Python unit/API checks configured in CI. Participation, not an award or commercial deployment."
  }
},
{
  "name": "PokePulse",
  "caseStudy": "cases/pokepulse.html",
  "url": null,
  "category": "Game Backend / Telegram",
  "stack": [
    "Python",
    "PostgreSQL",
    "SQLAlchemy",
    "Alembic",
    "Telegram",
    "Async workers"
  ],
  "featured": false,
  "status": {
    "ru": "closed source · independent project",
    "en": "closed source · independent project"
  },
  "ru": {
    "summary": "Игровой backend: Living World, транзакционные волны встреч, планировщик по дедлайнам и конкурентная поимка. Обобщенный разбор закрытого кода."
  },
  "en": {
    "summary": "Game backend: Living World, transactional encounter waves, deadline-driven scheduling and concurrent capture. Privacy-safe private source review."
  }
},
{
  "name": "VerdictMesh",
  "caseStudy": "cases/verdictmesh.html",
  "repo": "verdictmesh",
  "category": "Reliability / Decision Systems",
  "featured": false,
  "stack": [
    "Python",
    "FastAPI",
    "httpx",
    "Pytest",
    "SQLAlchemy",
    "mypy"
  ],
  "status": {
    "ru": "public · paper-only project",
    "en": "public · paper-only project"
  },
  "ru": {
    "summary": "Асинхронный HTTP-клиент с ограниченными повторами, детерминированная политика риска и тесты MockTransport. Только paper-mode по документации; доходность не заявляется."
  },
  "en": {
    "summary": "Async HTTP client with bounded retries, deterministic risk policy and MockTransport tests. Paper-only per project documentation; no returns claimed."
  }
},
{
  "name": "LexForge AI",
  "caseStudy": "cases/lexforge.html",
  "url": null,
  "category": "Document AI / LegalTech MVP",
  "featured": false,
  "stack": [
    "Python",
    "FastAPI",
    "PostgreSQL",
    "SQLAlchemy",
    "Next.js"
  ],
  "status": {
    "ru": "closed source · early MVP",
    "en": "closed source · early MVP"
  },
  "ru": {
    "summary": "Закрытый ранний MVP: подготовка корпуса, контроль источников, бюджет контекста и валидация ссылок. Не сервис юридических консультаций."
  },
  "en": {
    "summary": "Private early MVP: corpus preparation, source controls, context budgets and citation validation. Not a legal advice service."
  }
},
{
  "name": "Social Content Bridge",
  "caseStudy": "cases/social-bridge.html",
  "url": null,
  "category": "Integration / Content Automation",
  "featured": false,
  "stack": [
    "Python",
    "FastAPI",
    "PostgreSQL",
    "SQLAlchemy",
    "Playwright"
  ],
  "status": {
    "ru": "closed source · independent project",
    "en": "closed source · independent project"
  },
  "ru": {
    "summary": "Закрытый проект синхронизации контента: ручное согласование, SQL-очередь, ревизии и восстановление после остановки. Гарантии внешней доставки требуют проверки."
  },
  "en": {
    "summary": "Private content synchronization project: human review, SQL queue, revisions and restart recovery. External delivery guarantees need verification."
  }
},
{
  "name": "AutoOps Brain",
  "caseStudy": "cases/autoops.html",
  "repo": "autoops-brain",
  "category": "Support Analytics / Rule-Based Automation",
  "featured": false,
  "stack": [
    "Python",
    "FastAPI",
    "Pandas",
    "Pytest"
  ],
  "status": {
    "ru": "public · rule-based prototype",
    "en": "public · rule-based prototype"
  },
  "ru": {
    "summary": "Детерминированная нормализация и группировка обращений, частоты категорий и генерация шаблонов. Не обученная NLP-модель; безопасность шаблонов требует проверки."
  },
  "en": {
    "summary": "Deterministic ticket normalization and grouping, category frequencies and template generation. Not a trained NLP model; template safety needs verification."
  }
}
];

window.PORTFOLIO_ROLES = {
  "backend": {
    "title": "Python Backend / Backend Engineer",
    "ru": "Python, PostgreSQL, API и надежность данных. Начните с Zvuk, ChainScribe и Dota Exchange.",
    "en": "Python, PostgreSQL, APIs and data reliability. Start with Zvuk, ChainScribe and Dota Exchange.",
    "projects": [
      "Zvuk",
      "ChainScribe API",
      "Dota Exchange",
      "WorkNest API",
      "HomeLedger",
      "PokePulse",
      "VerdictMesh",
      "LexForge AI",
      "JANQOR",
      "Social Content Bridge",
      "ISLUMI",
      "SME Cashflow Copilot"
    ],
    "cv": "backend"
  },
  "automation": {
    "title": "Integration & Automation Engineer",
    "ru": "Коммерческие интеграции HoReCa и MedTech, webhook-процессы и асинхронная автоматизация.",
    "en": "Commercial HoReCa and MedTech integrations, webhook workflows and async automation.",
    "projects": [
      "Zvuk",
      "SignalBox",
      "Dota Exchange",
      "Concierge Lead Gen Bot",
      "ForgeQuorum",
      "Offline Speech STT/TTS",
      "PokePulse",
      "Intelligent Support Orchestrator",
      "Dodo CV Table Detector",
      "JANQOR",
      "Social Content Bridge",
      "AutoOps Brain",
      "SME Cashflow Copilot"
    ],
    "cv": "automation"
  },
  "support": {
    "title": "Application Support Engineer L2/L3",
    "ru": "Диагностика SQL/API, логи, инциденты и автоматизация поддержки. Коммерческие кейсы — в разделе опыта.",
    "en": "SQL/API troubleshooting, logs, incidents and support automation. See commercial experience.",
    "projects": [
      "StormRelay",
      "SignalBox",
      "TelcoNet Guardian",
      "Intelligent Support Orchestrator",
      "Zvuk",
      "JANQOR",
      "AutoOps Brain",
      "WorkNest API"
    ],
    "cv": "support"
  },
  "devops": {
    "title": "Deployment / Infrastructure Engineer",
    "ru": "Контейнеризация, CI, мониторинг и сценарии восстановления. Проектная практика, не отдельный коммерческий стаж SRE.",
    "en": "Containers, CI, monitoring and recovery workflows. Project experience, not separate commercial SRE tenure.",
    "projects": [
      "StormRelay",
      "TelcoNet Guardian",
      "SignalBox",
      "CargoPulse",
      "Zvuk",
      "VerdictMesh"
    ]
  },
  "qa": {
    "title": "QA Automation Engineer",
    "ru": "API, UI, SQL и регрессионные сценарии конкурентного доступа.",
    "en": "API, UI, SQL and concurrency regression scenarios.",
    "projects": [
      "QA Microservices E2E",
      "Dota Exchange",
      "Zvuk",
      "ChainScribe API",
      "Sentinel",
      "PokePulse",
      "HomeLedger",
      "ISLUMI",
      "Concierge Lead Gen Bot"
    ]
  },
  "security": {
    "title": "Security-oriented Software Engineer",
    "ru": "Безопасность приложений, границы доступа, регрессионные проверки и коммерческий кейс инцидента.",
    "en": "Application security, access boundaries, regression tests and a commercial incident case.",
    "projects": [
      "Sentinel",
      "ChainScribe API",
      "StormRelay",
      "Dota Exchange",
      "LexForge AI",
      "HomeLedger",
      "Concierge Lead Gen Bot"
    ]
  },
  "ai": {
    "title": "AI Integration Engineer",
    "ru": "Асинхронные AI-интеграции и инженерный инструментарий. Качество retrieval и моделей требует измерения.",
    "en": "Asynchronous AI integrations and developer tooling. Retrieval and model quality still require measurement.",
    "projects": [
      "Intelligent Support Orchestrator",
      "Concierge Lead Gen Bot",
      "ForgeQuorum",
      "Dodo CV Table Detector",
      "AI Ticket Agent",
      "Offline Speech STT/TTS",
      "Intelligence Cup — TIIm",
      "VerdictMesh",
      "LexForge AI",
      "AutoOps Brain"
    ]
  }
};

window.PORTFOLIO_COMPETENCIES = [
  {
    "id": "backend",
    "title": "Backend & Data",
    "ru": "API, транзакции, конкурентный доступ",
    "en": "APIs, transactions, concurrency",
    "projects": [
      "Zvuk",
      "ChainScribe API",
      "Dota Exchange",
      "WorkNest API",
      "HomeLedger",
      "PokePulse",
      "VerdictMesh",
      "LexForge AI",
      "JANQOR",
      "ISLUMI",
      "SME Cashflow Copilot"
    ],
    "proof": "Zvuk · SQL queue",
    "url": "cases/zvuk.html"
  },
  {
    "id": "integration",
    "title": "Integration & Automation",
    "ru": "Webhooks, очереди, автоматизация процессов",
    "en": "Webhooks, queues, workflow automation",
    "projects": [
      "SignalBox",
      "Zvuk",
      "Dota Exchange",
      "Concierge Lead Gen Bot",
      "Offline Speech STT/TTS",
      "PokePulse",
      "Intelligent Support Orchestrator",
      "Dodo CV Table Detector",
      "JANQOR",
      "Social Content Bridge",
      "AutoOps Brain"
    ],
    "proof": "SignalBox · delivery history",
    "url": "cases/signalbox.html"
  },
  {
    "id": "reliability",
    "title": "Reliability & Operations",
    "ru": "Восстановление, мониторинг, обработка отказов",
    "en": "Recovery, monitoring, failure handling",
    "projects": [
      "StormRelay",
      "SignalBox",
      "Zvuk",
      "TelcoNet Guardian",
      "CargoPulse",
      "VerdictMesh",
      "Social Content Bridge"
    ],
    "proof": "StormRelay · incident response",
    "url": "cases/stormrelay.html"
  },
  {
    "id": "security",
    "title": "Application Security",
    "ru": "Границы доступа, контроль рисков и секретов",
    "en": "Access boundaries, risk and secret controls",
    "projects": [
      "Sentinel",
      "StormRelay",
      "ChainScribe API",
      "Dota Exchange",
      "LexForge AI",
      "HomeLedger",
      "Concierge Lead Gen Bot"
    ],
    "proof": "Sentinel · baseline / SARIF",
    "url": "cases/sentinel.html"
  },
  {
    "id": "quality",
    "title": "Quality & Testing",
    "ru": "API, UI и регрессионные проверки",
    "en": "API, UI and regression checks",
    "projects": [
      "QA Microservices E2E",
      "Sentinel",
      "Zvuk",
      "ChainScribe API",
      "SignalBox",
      "PokePulse",
      "HomeLedger",
      "ISLUMI",
      "Concierge Lead Gen Bot"
    ],
    "proof": "Zvuk · integration tests",
    "url": "cases/zvuk.html#evidence"
  },
  {
    "id": "ai",
    "title": "AI & Speech",
    "ru": "Локальные модели, речевые сервисы, оценка",
    "en": "Local models, speech services, evaluation",
    "projects": [
      "Offline Speech STT/TTS",
      "Intelligence Cup — TIIm",
      "Intelligent Support Orchestrator",
      "Dodo CV Table Detector",
      "Concierge Lead Gen Bot",
      "AI Ticket Agent",
      "VerdictMesh",
      "LexForge AI",
      "AutoOps Brain"
    ],
    "proof": "Pulse · evaluation",
    "url": "cases/tiim-pulse.html"
  },
  {
    "id": "tooling",
    "title": "Developer Tooling",
    "ru": "CLI, worktrees, управляемое исполнение",
    "en": "CLIs, worktrees, controlled execution",
    "projects": [
      "ForgeQuorum",
      "Sentinel"
    ],
    "proof": "ForgeQuorum · trust model",
    "url": "cases/forgequorum.html"
  }
];
