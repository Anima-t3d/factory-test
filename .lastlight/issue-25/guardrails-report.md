# Guardrails report — issue #25

Issue: Add a constantCase helper to src/case.js
Verdict: **GATE_PENDING** — setup ok; harness runs the full suite next.

This is normal feature work, not a bootstrap/guardrails task, so the
missing lint/typecheck tooling is noted rather than treated as a blocker.

## Dependency install
- Ecosystem: Node (`package.json`, `"type": "module"`, Node >= 22).
- No lockfile present (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock` absent).
- `npm ci` → exit 1 (expected: npm ci requires a lockfile). Not a repo defect.
- Fallback `npm install` → **exit 0** ("up to date, audited 1 package").
  The project has zero dependencies, so nothing was fetched.
- The `package-lock.json` that `npm install` generated was removed again to keep
  the working tree free of unrequested files.
- Installed Node in sandbox: v24.22.1 (repo requires >= 22).

## 1. Test framework — PRESENT
- Runner: Node's built-in test runner via `node --test`.
- Script: `"test": "node --test"` in `package.json`.
- Test files: `test/case.test.js`, `test/slugify.test.js`, `test/truncate.test.js`.
- Command in CI is `npm test`, so that is the full-suite command.
- **Not run here** (per guardrails policy); the harness executes it.
- The issue asks to extend `test/case.test.js`, matching the existing runner.

## 2. Linting — NOT CONFIGURED (not a blocker)
- No ESLint/Biome/oxlint/Prettier config, no `lint` script, no lint step in CI.
- Nothing to run; no blocker.

## 3. Type checking — NOT CONFIGURED (not a blocker)
- No `tsconfig.json`, no `mypy`/`pyproject` config, no `typecheck` script.
- Plain JavaScript; nothing to run; no blocker.

## 4. CI pipeline — PRESENT (informational)
- `.github/workflows/test.yml`: on `pull_request` and pushes to `main`,
  Node 22, single step `npm test`. No lint/typecheck jobs.

## Gate script
Path: `.git/lastlight-gate.sh` (inside `.git`, never committed). Contents:

```sh
#!/usr/bin/env bash
set -euo pipefail
npm test
```

This is the repo's full test suite exactly as CI runs it — no install, no
lint/typecheck, no error suppression.
