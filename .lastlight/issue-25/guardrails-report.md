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

## Full test suite gate (run by the harness)

- Verdict: READY — full test suite passed (exit 0) in 0s
- Command (`.git/lastlight-gate.sh`):
```sh
#!/usr/bin/env bash
set -euo pipefail
npm test
```
- Exit code: 0 · duration: 0s · limit: gate.timeoutSeconds=900s

Last 60 lines of output:
```
✔ snakeCase returns an empty string when there are no words (0.662944ms)
✔ snakeCase drops leading, trailing and repeated separators (0.277772ms)
✔ snakeCase leaves snake_case input unchanged (2.443947ms)
✔ snakeCase splits after a digit before an uppercase letter (0.174858ms)
✔ snakeCase splits non-ASCII camelCase (0.143538ms)
✔ snakeCase keeps a run of capitals together (0.134232ms)
✔ snakeCase keeps other characters inside words (0.096291ms)
✔ snakeCase throws a TypeError for non-string text (0.242896ms)
✔ camelCase joins words split on spaces, dashes and underscores (0.359015ms)
✔ camelCase lowercases the first word and capitalises later words (0.102632ms)
✔ camelCase returns an empty string when there are no words (0.12818ms)
✔ camelCase drops leading, trailing and repeated separators (0.144462ms)
✔ camelCase does not split existing camel humps (0.220334ms)
✔ camelCase is the inverse of snakeCase for snake_case input (0.278633ms)
✔ camelCase keeps other characters inside words (0.159379ms)
✔ camelCase does not split a surrogate pair (0.316332ms)
✔ camelCase throws a TypeError for non-string text (0.200226ms)
✔ kebabCase splits on spaces, underscores and case changes (0.563978ms)
✔ kebabCase lowercases mixed-case and all-uppercase words (0.140354ms)
✔ kebabCase returns an empty string when there are no words (0.116308ms)
✔ kebabCase drops leading, trailing and repeated separators (0.31942ms)
✔ kebabCase leaves kebab-case input unchanged (0.161864ms)
✔ kebabCase is the dash-joined form of snakeCase (0.173185ms)
✔ kebabCase splits non-ASCII camelCase (0.37866ms)
✔ kebabCase keeps a run of capitals together and other characters inside words (0.113333ms)
✔ kebabCase throws a TypeError for non-string text (0.195907ms)
✔ joins words with dashes (3.43041ms)
✔ strips accents (0.239129ms)
✔ drops leading, trailing and repeated separators (0.203411ms)
✔ returns an empty string when nothing is left (0.25646ms)
✔ keeps behaviour unchanged without maxLength (0.375614ms)
✔ cuts at a word boundary (0.255831ms)
✔ does not cut a word in half when it can drop it (0.271018ms)
✔ cuts a single over-long word at maxLength (0.268414ms)
✔ throws a RangeError for a non-positive maxLength (4.169407ms)
✔ throws a RangeError for any invalid maxLength (0.699442ms)
✔ returns the full slug when maxLength is not binding (0.212208ms)
✔ returns the full slug unchanged when maxLength is longer than the slug (0.247925ms)
✔ keeps an exact fit (0.209783ms)
✔ never exceeds maxLength and never ends with a dash (0.386616ms)
✔ returns text at most maxLength characters unchanged (4.204492ms)
✔ returns a string of exactly maxLength characters unchanged (0.365878ms)
✔ cuts at a word boundary and drops the trailing space (0.717416ms)
✔ rewinds to the last space instead of splitting a word (0.283422ms)
✔ hard-cuts a single long word without spaces (0.347481ms)
✔ uses the whole budget for the ellipsis when maxLength is 1 (0.217769ms)
✔ throws a RangeError when maxLength is less than 1 (0.965563ms)
✔ throws a RangeError for a non-integer maxLength (0.376846ms)
✔ throws a TypeError for non-string text (0.620535ms)
✔ never exceeds maxLength and never leaves whitespace before the ellipsis (1.23037ms)
✔ trims trailing punctuation before adding the ellipsis (0.562156ms)
✔ keeps punctuation on text that already fits (0.370576ms)
ℹ tests 62
ℹ suites 0
ℹ pass 62
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 360.905779
```
