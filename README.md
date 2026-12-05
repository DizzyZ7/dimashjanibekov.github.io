# Dimash Janibekov — Backend & Automation Engineering Portfolio

Bilingual engineering portfolio for **Backend & Automation Engineer**, intended for technical hiring teams and potential engineering project collaborators.

Public site: <https://dizzyz7.github.io/dimashjanibekov.github.io/>

## Positioning

The portfolio is deliberately centered on one professional line:

**Backend engineering → integrations/event processing → reliability/security → production ownership.**

AI/RAG, QA automation, monitoring, Go and TypeScript are shown as engineering breadth around that core rather than separate professions.

## Evidence model

The site separates three types of evidence:

- **Commercial experience** — MedTech, HoReCa integrations/automation and Python product development.
- **Independent product engineering** — Dota Exchange (private source, MVP), Zvuk and additional prototypes. Real-money payments are not claimed to be live.
- **Public source evidence** — ChainScribe API, StormRelay, SignalBox, Intelligent Support Orchestrator, WTF, QA E2E, HomeLedger and other repositories.

Claims are intentionally scoped:

- independent engineering practice is shown separately from commercial experience;
- private work is labeled as private and is not linked to a non-public repository.

## Positioning and contact

The site says only that Dimash is **open to engineering roles and projects**. It does not discuss contracting, legal status, tax regimes or employment arrangements. The front page now includes a compact overview of engineering focus areas, while keeping substantiated project details and separate commercial experience.

## What the portfolio emphasizes

- Python / FastAPI / PostgreSQL / Redis backend engineering;
- REST/OpenAPI, webhooks and system integrations;
- transactions, idempotency, deduplication, retries/backoff and replay;
- event-driven processing, durable queues and transactional outbox patterns;
- RBAC/OIDC, token security, HMAC and SSRF-aware integration design;
- Docker/Linux, CI/CD, observability and production recovery;
- RAG/LLM integration as a controlled backend capability;
- system analysis, BPMN, domain boundaries, API contracts and acceptance criteria.

## Local preview

```bash
python3 -m http.server 8080
```

Then open <http://localhost:8080>.

## Verification

Run the existing regression suite from the repository root:

```bash
node verify-security.mjs
node verify-site.mjs
node verify-browser.mjs
```

The browser check requires a recent Node.js with built-in WebSocket and installed Chrome/Chromium (set CHROME_BIN if needed). CI runs the same checks, including CSP, safe translations/links, responsive layouts, theme and language, role filters, six deterministic simulations and Interview Lab. Results are scoped to the tested commit, not a guarantee of production reliability.

## Engineering evidence

- [Engineering review index](engineering.html) — 29 bilingual case studies, seven role-based review paths and explicit verification boundaries.
- [Selected projects](index.html#start-here) — six flagship entry points.
- [Interview Lab](interview.html) — 48 case-based questions, local self-assessment only.
- [Engineering quality standard](docs/ENGINEERING_QUALITY_STANDARD.md) — release gates and flagship backlog.
- [Security policy](SECURITY.md) and [scoped security review](docs/PORTFOLIO_SECURITY.md).

Case diagrams and browser simulations explain design; they do not establish live service behavior. No private product source is published. Fresh project-level tests, load measurements and deployment validation need separate evidence.
