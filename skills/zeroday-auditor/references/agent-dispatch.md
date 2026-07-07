# Subagent Dispatch Templates

Dispatch the parallel passes (SKILL.md step 3) in a **single message** so they run concurrently. Prefer the `audit-specialist` agent type; fall back to `general-purpose`. Give each pass an explicit, bounded file list — subagents stay focused when scoped tightly and drift when told to "review everything."

Every prompt must demand the same output contract: **structured findings with exact `file:line` references and verbatim evidence snippets**, read (not skimmed) files, and **no source modifications**.

## Shared contract to include in every prompt

```
You are a <ROLE(S)> auditing <PROJECT> at "<ABS PATH>". READ-ONLY — do not modify any file.

Read (use the Read tool on each; do not skim): <explicit file list>

For EACH issue, return:
- Title
- Severity (Critical/High/Medium/Low/Informational) with a one-line justification
- Description
- Evidence: the verbatim vulnerable/relevant snippet WITH its file:line
- Root cause
- Potential impact (realistic worst case in THIS system)
- Affected files + modules
- Recommendation (+ short improved-code snippet where useful)
- Relevant OWASP/CWE/CVE or best-practice reference, if any

Be evidence-based: cite exact lines. Do not fabricate issues; if the code is sound in an area, say so. Note genuine strengths. Return a structured findings list — not prose. Do not write any files.
```

## Example pass prompts (adapt file lists to the repo)

**Architecture & Product**
> ...as a Principal Software Architect + Senior Technical Lead + Product Engineer + API Architect. Read the route/controller/service layout, entrypoint, config, ORM schema, README/docs, and package manifest. Produce: (1) an architecture summary + Mermaid/ASCII diagram; (2) the request lifecycle and auth flow end-to-end; (3) module/dependency relationships; (4) architectural risks; (5) the software category, likely competitors, and capability gaps. ...

**Security — core**
> ...as a Principal Cybersecurity + Senior AppSec Engineer. Read auth/session/user services & controllers, JWT/crypto/cookie/hashing utils, passport/JWT strategies, auth middleware, validators, security-relevant config. Hunt: broken/weak authn, JWT flaws, broken authz/IDOR/privilege-escalation, session/cookie/CSRF issues, weak hashing, missing input validation, brute-force gaps, info disclosure, timing attacks, MFA bypass. ...

**Security — surface & infra**
> ...as a Senior AppSec + Cloud + DevOps engineer. Read the app entrypoint (CORS/helmet/middleware order), redirect/URL utils, mailer, OAuth/OIDC/SSO handlers, adapters, Dockerfile, compose files, CI/CD, `.gitignore`/`.dockerignore`, `.env`/`.env.example`, ORM schema. Check: CORS misconfig, missing/weak headers, SSRF/open-redirect, dependency vulns, secrets in repo/image (run `git ls-files | grep -iE "\.env|secret"` and report exactly what is tracked), insecure Docker (root user, secrets in image), datastore auth, sensitive-data logging, missing rate limits on sensitive endpoints, email/injection. ...

**Performance & Data**
> ...as a Principal Performance + Database + Backend engineer. Read all services, the data layer, ORM schema (check for missing indexes on filtered columns), caching helpers, entrypoint (compression/middleware), rate limiter, build/Docker config. Hunt: N+1, repeated/unbounded queries, missing indexes, missing pagination, sequential awaits that could be parallel, work held inside transactions, connection pooling, caching gaps. State current vs. better implementation and expected gain per finding. Group into Quick Wins / Medium / Long-term. ...

**Platform & Reliability**
> ...as a Principal DevOps + SRE + Cloud engineer. Read Dockerfile(s), compose, CI/CD workflows, health checks, logging setup, deployment/env config, entrypoint. Assess: image build quality (multi-stage, non-root, caching), CI/CD gates, observability (metrics/tracing/request IDs), health-check depth (do probes actually check dependencies?), horizontal-scaling readiness, secrets management, backup/DR posture. Strengths + weaknesses + risks + recommendations per area. ...

**Code Quality & Testing**
> ...as a Senior QA/Test-Automation engineer + Technical Lead. Read a representative cross-section of services/controllers/utils, validators, error handling, logging, and the test setup (report whether real application tests exist — check that `*.test.*`/`*.spec.*` are not all in dependencies). Assess SOLID/DRY/SRP adherence, dead code, oversized files, naming, error-handling consistency, and test coverage/quality. Cite representative examples, not every instance. ...

**Frontend & Accessibility** — only if a client app exists
> ...as a Distinguished Frontend engineer + Accessibility specialist. Read the frontend source, bundler config, component tree, state management. Assess: bundle size/code-splitting/lazy-loading, unnecessary re-renders/memoization, hydration, image/font optimization, duplicate requests, and WCAG accessibility (semantic markup, ARIA, keyboard nav, contrast, focus management). If there is no frontend, this pass is skipped and recorded as N/A. ...

## After the passes return

Do not paste subagent output into the report verbatim. Per SKILL.md steps 4–6: **re-verify every Critical/High finding against source yourself**, reconcile duplicates across passes into single canonical findings, downgrade over-rated items with a written reason, then assign IDs and write the ten documents.
