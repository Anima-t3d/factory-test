# Guardrails report — issue #27

Issue: Add a pascalCase helper to src/case.js
Verdict: **GATE_PENDING** — setup ok; harness runs the full suite next.

This is normal feature work (add a helper + tests), not a bootstrap/guardrails
task, so the absence of lint/typecheck tooling is noted rather than blocking.

## Dependency install
- Ecosystem: Node (`package.json`, `"type": "module"`, Node >= 22).
- No lockfile (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock` absent).
- Fallback `npm install` → **exit 0** ("up to date, audited 1 package").
  Zero dependencies; nothing fetched. Generated `package-lock.json` removed.
- Node in sandbox: v24.24.0; npm 11.21.3.

## 1. Test framework — PRESENT
- Runner: Node built-in via `"test": "node --test"` in `package.json`.
- Test files: `test/case.test.js`, `test/slugify.test.js`, `test/truncate.test.js`.
- CI runs `npm test`; that is the full-suite command. Not run here per policy.

## 2. Linting — NOT CONFIGURED (not a blocker)
- No ESLint/Biome/oxlint/Prettier config, no `lint` script, no lint step in CI.

## 3. Type checking — NOT CONFIGURED (not a blocker)
- No `tsconfig.json`, no `typecheck` script; plain JavaScript.

## 4. CI pipeline — PRESENT (informational)
- `.github/workflows/test.yml`: on `pull_request` and pushes to `main`,
  Node 22, single step `npm test`. No lint/typecheck jobs.

## Gate script
Path: `.git/lastlight-gate.sh` (never committed). Contents:

```sh
#!/usr/bin/env bash
set -euo pipefail
npm test
```

Full test command for harness: `npm test`.
