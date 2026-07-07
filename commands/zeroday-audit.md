---
description: Run a full enterprise-grade engineering audit of the repository (security, performance, architecture, quality, platform, product) into engineering-audit/
argument-hint: "[optional: path or scope, e.g. 'focus on the API' or 'src/payments only']"
---

Invoke the `zeroday-auditor` skill and perform a complete engineering audit of this repository.

Scope / focus (optional): $ARGUMENTS

Follow the skill's workflow exactly:
1. Understand the project first (stack, architecture, request lifecycle, auth flow) by reading real code.
2. Create `engineering-audit/` and produce all ten documents.
3. Dispatch parallel specialist passes, then **re-verify every Critical/High finding against source yourself** before publishing.
4. Reconcile duplicates, assign stable finding IDs, and cross-reference them in the roadmap.

This is analysis and documentation only — do not modify any application source. If a scope was given above, weight the depth of analysis toward it but still produce the full report structure.
