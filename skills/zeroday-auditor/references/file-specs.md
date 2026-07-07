# Output File Specifications

The ten documents under `engineering-audit/`. Each finding follows the template in `finding-format.md`. Order sections as listed. Omit a subsection only when genuinely N/A — and say so explicitly (e.g., "No frontend in this repository — N/A").

---

## 00-summary.md — Executive Summary

Written last (it summarizes the other nine). Sections:

- **Executive Summary** — 2–4 paragraphs a CTO could read standalone: what the system is, its overall health, and the headline risks/opportunities.
- **Project Overview** — purpose, software category, primary users/workflows.
- **Technology Stack** — languages, frameworks, datastores, infra, key libraries.
- **Architecture Summary** — one-paragraph description + a small ASCII/Mermaid diagram.
- **Overall Assessment** — honest prose verdict on production readiness.
- **Engineering Scores** — table scoring each 1–10 with a one-line justification: Architecture, Security, Performance, Code Quality, Maintainability, Scalability, Developer Experience, Testing, Infrastructure, and an **Overall Score**.
- **Top Strengths** — 3–5, with evidence.
- **Top Risks** — 3–5, each linking its finding ID(s).
- **Top Opportunities** — 3–5.
- **Executive Recommendations** — the 3–5 highest-leverage actions.
- **Audit Statistics** — total findings and the count of Critical / High / Medium / Low / Informational.

## 01-architecture.md

Describe (with evidence): project structure; architecture style; major modules; request lifecycle; authentication flow; state management; database interactions; dependency relationships (a diagram helps). Then: Strengths; Weaknesses; Architectural risks (as `ARCH-*` findings); Scalability observations; Maintainability observations; Suggested architectural improvements.

## 02-security.md

Complete application security review. Work through each area and record findings (`SEC-*`) where they exist; note areas reviewed and found sound. Cover: Authentication; Authorization; Session Management; JWT; Cookies; CSRF; XSS; SQL Injection; NoSQL Injection; Command Injection; SSRF; RCE; IDOR; Secrets; Environment configuration; Dependency vulnerabilities; File upload; Logging; Rate limiting; API security; Security headers; Encryption; CORS. End with: **Security Score**; **Security Statistics** (counts by severity); **Prioritized Remediation Order** (by ID).

## 03-performance.md

Review Backend, Frontend, Database, Infrastructure, Caching, Concurrency, Algorithms, Rendering, Bundle optimization, Database indexes, Compression, Network efficiency, Docker, CI/CD. Each `PERF-*` finding additionally states: **Current implementation**, **Better implementation** (with snippet), **Expected gain**, **Estimated impact**. Group the close-out into **Quick Wins** (< 1 day), **Medium Improvements**, **Long-Term Improvements**. If there is no frontend, mark that subsection N/A and cover the build artifact instead.

## 04-code-quality.md

Review Maintainability, Readability, Consistency, SOLID, DRY, SRP, dead code, large files/classes/components, naming, validation, error handling, logging, code smells, refactoring opportunities. Findings are `CQ-*`. Favor patterns over nitpicks — cite representative examples rather than listing every instance.

## 05-platform-review.md

One section per area — **Backend, Frontend, API, Database, Testing, Infrastructure, CI/CD, Dependencies, Observability, Developer Experience** — each with **Strengths / Weaknesses / Risks / Recommendations**. Findings are `PLAT-*`. This is the operability and engineering-org view.

## 06-product-recommendations.md

Determine the software category; identify likely competitors; compare capabilities. Recommend only features that genuinely fit. Each feature: **Business Value; User Value; Technical Complexity; Dependencies; Estimated Effort; Priority; Reasoning; Implementation Strategy** (referencing this codebase's actual structure); **Expected ROI**. Do not recommend generic feature-list padding — tie each to a real gap versus the competition.

## 07-technical-debt.md

Group debt by: Architecture, Security, Performance, Testing, Infrastructure, Dependencies, Developer Experience. Each item (`TD-*`): **Description; Impact; Interest** (the compounding cost of leaving it); **Priority; Complexity; Suggested Resolution**. Distinguish deliberate/acceptable debt from accidental debt.

## 08-modernization.md

Evaluate: framework versions, libraries, language features, developer tooling, infrastructure, deployment, cloud readiness, scalability, observability, future-proofing, AI opportunities, migration opportunities. Each proposal (`MOD-*`): **Current State; Recommended State; Benefits; Migration Strategy; Risk; Estimated Effort**. Check actual installed versions against current releases before claiming something is outdated.

## 09-roadmap.md

Prioritized execution plan in three phases:

- **Phase 1 — Critical Fixes** (security criticals, breaking issues, auth fixes, secrets, urgent dependency upgrades)
- **Phase 2 — Stability & Performance** (performance, refactoring, tests, infra, DB, monitoring, logging)
- **Phase 3 — Modernization & Product Growth** (features, scalability, UX, architecture, DX, roadmap)

Every task:

```markdown
### TASK-003 — <title>
- **Priority:** ...
- **Complexity:** ...
- **Dependencies:** TASK-001
- **Resolves:** SEC-C-001, PERF-H-002, CQ-M-004
- **Expected Impact:** ...
- **Estimated Effort:** ...
```

Close with: **Overall Timeline**; **Parallel Work Opportunities**; **Critical Path**; **Highest ROI Tasks**; and a **Suggested Execution Order** that sequences work to minimize regression risk (isolated safe migrations first, a test net before broad refactors, secret rotation coordinated with dependents, and changes to the same file batched together).
