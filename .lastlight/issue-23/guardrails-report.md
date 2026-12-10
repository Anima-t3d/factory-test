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
✔ returns an empty string for an empty string (0.155533ms)
✔ keeps multiple consecutive spaces (0.1545ms)
✔ keeps leading and trailing spaces (0.240492ms)
✔ only splits words on spaces (0.305614ms)
✔ leaves a non-letter first character as is (0.167124ms)
✔ does not split a surrogate pair (0.243386ms)
✔ throws a TypeError for non-string text (0.484ms)
✔ snakeCase splits on spaces, dashes and camelCase boundaries (1.108992ms)
✔ snakeCase lowercases mixed-case and all-uppercase words (0.396866ms)
✔ snakeCase returns an empty string when there are no words (0.193233ms)
✔ snakeCase drops leading, trailing and repeated separators (0.236775ms)
✔ snakeCase leaves snake_case input unchanged (0.132368ms)
✔ snakeCase splits after a digit before an uppercase letter (0.1543ms)
✔ snakeCase splits non-ASCII camelCase (0.111459ms)
✔ snakeCase keeps a run of capitals together (0.12719ms)
✔ snakeCase keeps other characters inside words (1.44854ms)
✔ snakeCase throws a TypeError for non-string text (0.316043ms)
✔ camelCase joins words split on spaces, dashes and underscores (0.237806ms)
✔ camelCase lowercases the first word and capitalises later words (0.130355ms)
✔ camelCase returns an empty string when there are no words (0.091261ms)
✔ camelCase drops leading, trailing and repeated separators (0.158619ms)
✔ camelCase does not split existing camel humps (0.11146ms)
✔ camelCase is the inverse of snakeCase for snake_case input (0.133701ms)
✔ camelCase keeps other characters inside words (0.13795ms)
✔ camelCase does not split a surrogate pair (0.184455ms)
✔ camelCase throws a TypeError for non-string text (0.301026ms)
✔ joins words with dashes (2.701282ms)
✔ strips accents (0.300365ms)
✔ drops leading, trailing and repeated separators (0.198302ms)
✔ returns an empty string when nothing is left (0.19107ms)
✔ keeps behaviour unchanged without maxLength (0.227146ms)
✔ cuts at a word boundary (0.248847ms)
✔ does not cut a word in half when it can drop it (0.255219ms)
✔ cuts a single over-long word at maxLength (0.240892ms)
✔ throws a RangeError for a non-positive maxLength (0.942771ms)
✔ throws a RangeError for any invalid maxLength (0.503776ms)
✔ returns the full slug when maxLength is not binding (0.169639ms)
✔ returns the full slug unchanged when maxLength is longer than the slug (0.125135ms)
✔ keeps an exact fit (0.156363ms)
✔ never exceeds maxLength and never ends with a dash (0.424888ms)
✔ returns text at most maxLength characters unchanged (2.392283ms)
✔ returns a string of exactly maxLength characters unchanged (0.318117ms)
✔ cuts at a word boundary and drops the trailing space (0.374073ms)
✔ rewinds to the last space instead of splitting a word (0.216027ms)
✔ hard-cuts a single long word without spaces (0.177965ms)
✔ uses the whole budget for the ellipsis when maxLength is 1 (0.166091ms)
✔ throws a RangeError when maxLength is less than 1 (0.443101ms)
✔ throws a RangeError for a non-integer maxLength (0.307476ms)
✔ throws a TypeError for non-string text (0.29366ms)
✔ never exceeds maxLength and never leaves whitespace before the ellipsis (0.790234ms)
✔ trims trailing punctuation before adding the ellipsis (0.174327ms)
✔ keeps punctuation on text that already fits (0.133531ms)
ℹ tests 53
ℹ suites 0
ℹ pass 53
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 252.829963
```
