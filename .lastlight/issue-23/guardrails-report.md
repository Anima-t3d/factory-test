# Guardrails check — issue #23

Issue: "Add a kebabCase helper to src/case.js" (feature work, not a bootstrap build).

## Environment

- Node `v24.22.1`, npm `11.19.1`
- No lockfile and no dependencies in `package.json`; install run as
  `npm install --no-package-lock` → exit 0 (`up to date, audited 1 package`).
  Working tree stayed clean (no lockfile generated).

## 1. Test Framework — PRESENT

- Built-in `node:test` runner; `package.json` script: `"test": "node --test"`.
- Test files: `test/case.test.js`, `test/slugify.test.js`, `test/truncate.test.js`.
- CI (`.github/workflows/test.yml`) and `AGENTS.md` both use `npm test`.
- Full command (not run here, per instructions): `npm test`

## 2. Linting — NOT CONFIGURED

No eslint / biome / oxlint / prettier config anywhere in the repo, and no
`lint` script in `package.json`. Absent, so not a gate.

## 3. Type Checking — NOT CONFIGURED

No `tsconfig.json`, no `jsconfig.json`, no `check-types`/`tsc` script. The
sources are plain ESM JavaScript with JSDoc annotations and no type checker is
wired up. Absent, so not a gate.

## 4. CI Pipeline — PRESENT (informational)

`.github/workflows/test.yml`: on `pull_request` and pushes to `main`, Node 22,
single step `npm test`. No lint or typecheck jobs.

## Gate script

`.git/lastlight-gate.sh` (never committed) contains only the test suite:

```sh
#!/usr/bin/env bash
set -euo pipefail
npm test
```

Status: GATE_PENDING — setup complete, awaiting the harness's full-suite run.
