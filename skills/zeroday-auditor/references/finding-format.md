# Finding Format, Severity, and Identifiers

Every substantive finding in `02`–`08` uses the template below. Consistency is what makes the report feel like it came from one firm and lets the roadmap (`09`) reference findings unambiguously.

## Severity levels

| Level | Meaning |
|-------|---------|
| **Critical** | Immediate production or security risk. Exploitable now, or causes outage/data loss. Fix before shipping. |
| **High** | Serious issue that should be addressed soon. Real risk, but gated by a precondition or narrower blast radius. |
| **Medium** | Important improvement; meaningful risk or cost, not urgent. |
| **Low** | Minor improvement; small or defense-in-depth. |
| **Informational** | Observation only; no action strictly required. |

Assign severity by realistic impact × exploitability/likelihood in *this* system's context — not by category prestige. A theoretical weakness that the framework already neutralizes is Low, not Critical, and the finding should say why.

## Identifier scheme

Assign IDs at the synthesis stage (after de-duplication), unique within each category:

| Category | Prefix | Example |
|----------|--------|---------|
| Security | `SEC-<sev>-NNN` | `SEC-C-001`, `SEC-H-004`, `SEC-M-012`, `SEC-L-020` |
| Performance | `PERF-<sev>-NNN` | `PERF-C-001`, `PERF-H-003` |
| Architecture | `ARCH-<sev>-NNN` | `ARCH-H-002` |
| Code Quality | `CQ-<sev>-NNN` | `CQ-M-011` |
| Platform | `PLAT-<sev>-NNN` | `PLAT-L-004` |
| Technical Debt | `TD-NNN` | `TD-018` |
| Modernization | `MOD-NNN` | `MOD-006` |
| Roadmap task | `TASK-NNN` | `TASK-001` |

`<sev>` is the severity initial: `C` / `H` / `M` / `L` / `I`. Number sequentially within the category (zero-padded to 3). Once assigned, an ID is stable — the roadmap and cross-references depend on it.

## The finding template

```markdown
### <ID> — <Concise title>

- **Severity:** <Critical | High | Medium | Low | Informational>
- **Category:** <Security | Performance | Architecture | Code Quality | Platform | Technical Debt | Modernization>
- **Description:** What the issue is, in one or two precise sentences.
- **Evidence:** The verbatim code/config that demonstrates it, in a fenced block. Include the `file:line`.
- **Root Cause:** Why it exists (the underlying design/coding decision), not just the symptom.
- **Potential Impact:** What goes wrong, and the realistic worst case, in this system.
- **Affected Files:** `path/one.ts:42`, `path/two.ts`
- **Affected Modules:** The logical component(s) involved.
- **Recommendation:** The concrete fix. Include a short before/after code snippet when it clarifies.
- **Estimated Engineering Effort:** Low | Medium | High
- **Risk of Change:** Low | Medium | High  (how likely the fix is to cause regressions)
- **Expected Outcome:** What "fixed" looks like.
- **References:** OWASP / CWE / CVE / best-practice links — only when directly relevant.
```

### Worked example

```markdown
### SEC-C-001 — Password reset not bound to the token's subject

- **Severity:** Critical
- **Category:** Security
- **Description:** `resetPassword` selects the account to modify by the request-body email and only verifies the reset token's signature — never checking `payload.email === email` or `payload.purpose`.
- **Evidence:**
  ```ts
  // src/api/v1/services/auth.service.ts:441
  const { email, password, resetToken } = resetPasswordData;
  const user = await prisma.user.findUnique({ where: { email } });   // body email
  const { payload } = verifyJwtToken<ResetTPayload>(resetToken, { secret: ... });
  if (!payload) throw new UnauthorizedException('Invalid reset token');
  // payload.email / payload.purpose never compared to `email`
  ```
- **Root Cause:** The reset flow trusts a user-controlled key (body email) instead of the identity asserted by the signed token.
- **Potential Impact:** Any user with a valid reset token for their own account can set the password of any other account → full account takeover.
- **Affected Files:** `src/api/v1/services/auth.service.ts:439-457`
- **Affected Modules:** Authentication / password recovery
- **Recommendation:** Derive the target from the token; ignore the body email.
  ```ts
  if (!payload || payload.purpose !== 'PASSWORD_RESET') throw new UnauthorizedException(...);
  const user = await prisma.user.findUnique({ where: { email: payload.email } });
  ```
- **Estimated Engineering Effort:** Low
- **Risk of Change:** Low
- **Expected Outcome:** A reset token can only ever change the password of the account it was issued for.
- **References:** CWE-640, CWE-639, OWASP A01:2021.
```

For lighter categories (Technical Debt, Modernization) that carry their own field lists per `file-specs.md`, use those fields instead — but keep the same evidence-first discipline.
