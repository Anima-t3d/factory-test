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

## Full test suite gate (run by the harness)

- Verdict: READY — full test suite passed (exit 0) in 1s
- Command (`.git/lastlight-gate.sh`):
```sh
#!/usr/bin/env bash
set -euo pipefail
npm test
```
- Exit code: 0 · duration: 1s · limit: gate.timeoutSeconds=900s

Last 60 lines of output:
```
✔ camelCase lowercases the first word and capitalises later words (0.104696ms)
✔ camelCase returns an empty string when there are no words (0.086242ms)
✔ camelCase drops leading, trailing and repeated separators (0.110617ms)
✔ camelCase does not split existing camel humps (0.084409ms)
✔ camelCase is the inverse of snakeCase for snake_case input (0.128531ms)
✔ camelCase keeps other characters inside words (0.131436ms)
✔ camelCase does not split a surrogate pair (0.194726ms)
✔ camelCase throws a TypeError for non-string text (0.180559ms)
✔ kebabCase splits on spaces, underscores and case changes (0.451117ms)
✔ kebabCase lowercases mixed-case and all-uppercase words (0.114044ms)
✔ kebabCase returns an empty string when there are no words (0.093986ms)
✔ kebabCase drops leading, trailing and repeated separators (0.105507ms)
✔ kebabCase leaves kebab-case input unchanged (0.088978ms)
✔ kebabCase is the dash-joined form of snakeCase (0.113924ms)
✔ kebabCase splits non-ASCII camelCase (0.083607ms)
✔ kebabCase keeps a run of capitals together and other characters inside words (0.091342ms)
✔ kebabCase throws a TypeError for non-string text (0.173044ms)
✔ constantCase splits on spaces, dashes, underscores and case changes (0.364012ms)
✔ constantCase uppercases mixed-case and lowercase words (0.104446ms)
✔ constantCase returns an empty string when there are no words (0.131428ms)
✔ constantCase drops leading, trailing and repeated separators (0.18635ms)
✔ constantCase leaves CONSTANT_CASE input unchanged (0.093646ms)
✔ constantCase is the uppercase form of snakeCase (0.10642ms)
✔ constantCase splits non-ASCII camelCase and may change length (0.085813ms)
✔ constantCase keeps a run of capitals together and other characters inside words (0.094228ms)
✔ constantCase throws a TypeError for non-string text (0.210215ms)
✔ joins words with dashes (2.02433ms)
✔ strips accents (0.565301ms)
✔ drops leading, trailing and repeated separators (0.275477ms)
✔ returns an empty string when nothing is left (0.250951ms)
✔ keeps behaviour unchanged without maxLength (0.253616ms)
✔ cuts at a word boundary (0.265739ms)
✔ does not cut a word in half when it can drop it (0.167073ms)
✔ cuts a single over-long word at maxLength (0.194696ms)
✔ throws a RangeError for a non-positive maxLength (0.691779ms)
✔ throws a RangeError for any invalid maxLength (0.330881ms)
✔ returns the full slug when maxLength is not binding (0.187661ms)
✔ returns the full slug unchanged when maxLength is longer than the slug (0.163957ms)
✔ keeps an exact fit (0.10631ms)
✔ never exceeds maxLength and never ends with a dash (0.462016ms)
✔ returns text at most maxLength characters unchanged (1.51825ms)
✔ returns a string of exactly maxLength characters unchanged (3.624252ms)
✔ cuts at a word boundary and drops the trailing space (0.490651ms)
✔ rewinds to the last space instead of splitting a word (0.25029ms)
✔ hard-cuts a single long word without spaces (0.222477ms)
✔ uses the whole budget for the ellipsis when maxLength is 1 (0.176461ms)
✔ throws a RangeError when maxLength is less than 1 (0.6556ms)
✔ throws a RangeError for a non-integer maxLength (0.272903ms)
✔ throws a TypeError for non-string text (0.273042ms)
✔ never exceeds maxLength and never leaves whitespace before the ellipsis (1.602739ms)
✔ trims trailing punctuation before adding the ellipsis (0.209243ms)
✔ keeps punctuation on text that already fits (0.09627ms)
ℹ tests 71
ℹ suites 0
ℹ pass 71
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 364.482703
```
