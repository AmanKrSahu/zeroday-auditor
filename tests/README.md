# Tests

Two lightweight checks for the ZeroDay Auditor plugin.

## 1. Structure & manifest validation

Catches the failure modes that stop a plugin from loading — malformed manifests, skills missing `name`/`description` frontmatter, a skill whose `name` doesn't match its directory, missing referenced resource files, and commands/agents without frontmatter. No dependencies (plain Node).

```bash
node tests/validate-plugin.mjs
```

Exits `0` on success, non-zero (with a list of problems) on failure. Run it before committing changes to any manifest or skill.

## 2. Triggering eval set

`triggering-evals.json` — realistic prompts labelled with whether any ZeroDay skill should fire (`should_trigger`) and which one should win (`expected_skill`). The negatives are deliberate **near-misses**: prompts that share keywords with an audit (e.g. "fix this SQL injection", "upgrade express", "write JWT validation") but actually call for a fix or implementation, not an audit report.

Use it to:
- **Manually sanity-check** description changes — read each query and confirm the routing still makes sense.
- **Feed the skill-creator description optimizer**, which runs each query and tunes the `description` frontmatter for triggering accuracy:

  ```bash
  # from the skill-creator skill directory
  python -m scripts.run_loop \
    --eval-set <abs-path>/tests/triggering-evals.json \
    --skill-path <abs-path>/skills/security-audit \
    --model <session-model-id> --max-iterations 5 --verbose
  ```

  Optimize one skill's description at a time (point `--skill-path` at each skill dir). The most important thing the eval set guards is **routing between the focused skills and the full `zeroday-auditor`** — a single-dimension request should reach the focused skill, and "audit everything / production-ready?" should reach the orchestrator.

## End-to-end quality

Structure and triggering are necessary but not sufficient — the real test is report quality. Validate that by running an actual audit (`/zeroday-audit`, or ask for a single-dimension review) against a real repository and reviewing the output against the finding-format and file-spec expectations. The skill-creator eval harness can automate this with with-skill vs. baseline comparison if you want quantitative iteration.
