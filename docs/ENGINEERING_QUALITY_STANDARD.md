# Engineering Quality Standard v1

Date: 2026-12-05. Scope: independent software projects and public engineering evidence. This is a target release standard, not a certificate of production readiness. Use the requirements that match the actual risk and deployment model; justify non-applicable items. Do not add infrastructure just to satisfy a technology list.

## Evidence contract

Record a commit SHA, environment, exact commands, test date, result, relevant artifacts and limitations for each claim. Use one of: **not reviewed**, **reviewed (source)**, **verified (execution)**, **failed**, **not applicable (reason)**. Test definitions, configured thresholds and illustrative scenarios do not count as executed measurements. Never claim business outcomes, uptime or coverage without measured evidence. Keep private source, user data, secrets, payment details and internal infrastructure out of public evidence.

## Release gates

| Gate | Required evidence | Stop condition |
| --- | --- | --- |
| G1 Scope & architecture | README with purpose, non-goals, reproducible start, dependency boundaries, diagram; ADR for consequential trade-offs | Unsupported production claims or undocumented critical dependencies |
| G2 Correctness | Unit tests plus integration tests on the actual database/broker where relevant; migrations; negative paths, retry and concurrency invariants | Failing tests, unexpected skips, destructive migration or inconsistent state |
| G3 Security | Threat model; authentication/authorization boundary tests, input validation, secret handling, dependency audit and security reporting route; least privilege | Exposed credentials, unresolved critical/high risks relevant to the release, or missing access-control checks |
| G4 Reliability | Explicit timeout/retry policy, idempotency contracts, recovery from process interruption, structured logs with redaction, health/readiness semantics | Silent loss, unbounded retry, or unsupported delivery guarantee |
| G5 Performance | Reproducible synthetic workload, dataset, duration, warmup, hardware/environment, throughput, latency distribution and error rate; compare with baseline | Regression beyond agreed budget or incomplete evidence; no invented targets |
| G6 Deployment & recovery | Immutable version/commit, configuration instructions, backup/restore test where persistent data exists, migration and rollback plan | Cannot identify deployed version; no validated restore for stateful critical release |
| G7 Review & release | Reviewable PR, green relevant checks, release notes, known limitations, sanitized demo | Unresolved blocking findings or unverified release status |

For a local prototype, mark unavailable deployment measurements as not applicable or not reviewed, rather than calling it production-ready. For stateful/payment-related systems, G2, G3, G4 and G6 are mandatory before any real-money release. For AI projects, evaluation on independent data, source/access boundaries, prompt-injection testing and provider/cost limits belong in G2/G3/G5; a model response alone is not evidence.

## Flagship backlog (source review, not new execution)

| Product | First verification target | Acceptance criteria |
| --- | --- | --- |
| Dota Exchange (private MVP) | Ledger integrity and resolution races | No double debit/credit; balanced entries; conflicting resolution rejected; isolated synthetic DB tests, backup/restore before real payments |
| SignalBox | Lease recovery and delivery reliability | Stale completion rejected; bounded retry; receiver deduplication contract; workload report includes retry/failure rate and end-to-end delay |
| Zvuk | Queue admission and interruption recovery | Duplicate reservation does not create second active job; expired lease recovery; document external send uncertainty; measure resource usage |
| JANQOR (private) | Incident/SLA consistency | Duplicate/conflicting events and late responses tested on real PostgreSQL; tenant access boundaries; value only after confirmed outcome |
| ChainScribe API | Concurrent mutation and audit | Actual concurrent transactions, denied/authorized access, audit failure rollback, migration checks and real coverage output |
| Intelligent Support Orchestrator | Reliable task recovery and RAG evaluation | Busy/expired lease recovery; external-note deduplication and failure tests; independent retrieval and answer evaluation; private draft only |

## PR acceptance record (copy into each repository)

- Commit / PR / date:
- Scope and non-goals:
- Risk and relevant gates:
- Reproducible commands and environment:
- Tests executed, including skipped tests and why:
- Evidence links or sanitized artifacts:
- Observability and recovery impact:
- Open risks / rollback plan:
- Release decision: prototype / verified for stated scope / blocked.

A green CI checks the defined scenarios only. Production readiness is a release decision supported by the evidence above, not a badge.
