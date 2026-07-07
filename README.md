# ZeroDay Auditor

An enterprise-grade, multi-specialist **engineering audit** plugin for Claude Code. It reviews an entire repository through fifteen senior-specialist lenses and produces a coherent, evidence-backed **production-readiness report** — ten cross-referenced Markdown documents under `engineering-audit/`.

It is **analysis and documentation only** — it never modifies application source.

## Skills

One orchestrator for the full report, plus five focused skills for single-dimension reviews. Ask in natural language or use the command — the right skill triggers on its own.

| Skill | Use it for | Output |
|-------|-----------|--------|
| `zeroday-auditor` | A complete, all-dimension audit / production-readiness assessment | 10 docs in `engineering-audit/` |
| `security-audit` | Focused AppSec review (auth, injection, CSRF, IDOR, secrets, headers…) | `security-audit.md` |
| `performance-audit` | Focused performance review (N+1, indexes, caching, latency, infra) | `performance-audit.md` |
| `architecture-review` | Focused design review (structure, flows, coupling, scalability) | `architecture-review.md` |
| `code-quality-review` | Focused maintainability review (SOLID/DRY, smells, tests) | `code-quality-review.md` |
| `modernization-audit` | Focused dependency & modernization review (outdated/vulnerable deps, upgrades, cloud readiness) | `modernization-audit.md` |

The focused skills share the plugin's `audit-specialist` agent and follow the same evidence-first method (understand → dispatch specialists → verify Critical/High findings against source → write). Use `zeroday-auditor` when you want everything; use a focused skill when you want one dimension fast.

## What the full audit produces

```
engineering-audit/
├── 00-summary.md              Executive summary, engineering scores, statistics
├── 01-architecture.md         Structure, request lifecycle, dependencies, risks
├── 02-security.md             Full AppSec review (OWASP/CWE-referenced)
├── 03-performance.md          Backend/frontend/db/infra performance
├── 04-code-quality.md         Maintainability, SOLID/DRY, code smells
├── 05-platform-review.md      Backend/API/DB/testing/infra/CI/DX by section
├── 06-product-recommendations.md   Competitive feature-gap analysis
├── 07-technical-debt.md       Debt grouped by domain, with interest
├── 08-modernization.md        Versions, tooling, cloud readiness, AI opportunities
└── 09-roadmap.md              Phased plan cross-referencing every finding ID
```

Every finding gets a stable ID (`SEC-C-001`, `PERF-H-003`, `ARCH-H-002`, …) so the roadmap can reference exactly what each task resolves.

## How it works

1. **Understand first** — maps the repo and reads real code to model the stack, architecture, request lifecycle, and auth flow.
2. **Parallel specialists** — dispatches focused read-only subagents (via the bundled `audit-specialist` agent) covering security, performance, architecture, platform, quality, and product.
3. **Verify the load-bearing findings** — re-checks every Critical/High finding directly against source before publishing, downgrading over-rated items with a written reason. This is the step that keeps the report honest.
4. **Reconcile & write** — de-duplicates across passes, assigns IDs, and writes the ten documents with a regression-minimizing roadmap.

## Installation (Claude Code)

This repository is itself a Claude Code plugin marketplace, so installation is two commands. Run them in an interactive `claude` session (the `/plugin` commands open an interactive panel — they are not available in headless/non-interactive runs).

**1. Register the marketplace.** From GitHub (recommended once the repo is public):

```
/plugin marketplace add AmanKrSahu/zeroday-auditor
```

Or from a local clone during development (point at the repo root — the folder containing `.claude-plugin/marketplace.json`):

```
/plugin marketplace add "E:/GitHub/Admin/Agent Skills/zeroday-auditor"
```

**2. Install the plugin** from the marketplace you just registered:

```
/plugin install zeroday-auditor@zeroday-auditor-dev
```

**3. Verify.** The plugin registers a `zeroday-auditor` skill and a `/zeroday-audit` command. Check with:

```
/plugin           # zeroday-auditor should be listed as enabled
/help             # /zeroday-audit should appear under commands
```

To update later, re-run `/plugin marketplace update zeroday-auditor-dev` (or re-add a local path), then reinstall.

> **Note on the marketplace name.** The marketplace is `zeroday-auditor-dev` (from `.claude-plugin/marketplace.json`) and the plugin inside it is `zeroday-auditor` (from `.claude-plugin/plugin.json`) — hence `zeroday-auditor@zeroday-auditor-dev`.

## Usage

- **Slash command:** `/zeroday-audit` — optionally scope it, e.g. `/zeroday-audit focus on the payments API`.
- **Natural language:** just ask. The skill triggers on audit/review/production-readiness requests such as *"audit this codebase"*, *"do a security and performance review of the repo"*, or *"is this production-ready?"* — even without the word "audit".

The report is written to `engineering-audit/` in the repository you are auditing. Your application source is never modified.

## Layout

```
zeroday-auditor/
├── .claude-plugin/
│   ├── plugin.json                     plugin manifest
│   └── marketplace.json                marketplace manifest (name: zeroday-auditor-dev)
├── commands/
│   └── zeroday-audit.md                /zeroday-audit slash command
├── agents/
│   └── audit-specialist.md             read-only specialist subagent type (shared by all skills)
├── skills/
│   ├── zeroday-auditor/                full audit (orchestrator)
│   │   ├── SKILL.md
│   │   └── references/
│   │       ├── finding-format.md       severity, ID scheme, finding template
│   │       ├── file-specs.md           spec for each of the 10 documents
│   │       └── agent-dispatch.md       parallel-pass prompt templates
│   ├── security-audit/SKILL.md
│   ├── performance-audit/SKILL.md
│   ├── architecture-review/SKILL.md
│   ├── code-quality-review/SKILL.md
│   └── modernization-audit/SKILL.md
└── tests/
    ├── validate-plugin.mjs             structure/manifest smoke test (node, no deps)
    ├── triggering-evals.json           should-trigger vs. near-miss prompts
    └── README.md

`commands/`, `agents/`, and `skills/` are auto-discovered by Claude Code — no extra declaration in `plugin.json` is required.

## Development

Validate structure before committing manifest/skill changes:

```bash
node tests/validate-plugin.mjs
```

See [`tests/README.md`](tests/README.md) for the triggering eval set and how to tune skill descriptions.
