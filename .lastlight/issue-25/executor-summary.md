# Executor summary — issue #25: Add a `constantCase` helper

## What was done

Followed the architect plan and issue #25. The issue body (fetched during this
phase; the architect could not see it) matches the plan exactly: split on
spaces, underscores, dashes and case changes, uppercase every word, join with
underscores. No contradiction found.

Work was done TDD: tests were appended first and confirmed red (the import
failed because `constantCase` did not exist), then the helper was implemented
and the suite went green.

## Files changed

| Path | Change |
|------|--------|
| `src/case.js` | Appended exported `constantCase(text)` (+ JSDoc), after `kebabCase`. Lines 1–131 unchanged. |
| `test/case.test.js` | Added `constantCase` to the import; appended 9 tests. |

No other files changed (no README, `package.json`, CI, or new helpers).

Implementation copies the `snakeCase`/`kebabCase` split exactly and uppercases
each word directly with `String#toUpperCase` (not `snakeCase(text).toUpperCase()`,
so a lowercase→uppercase round trip cannot alter characters). Complexity is
flat: one guard plus a linear map/filter chain.

## Test / lint / typecheck / build results

Install: `npm install --no-package-lock` → EXIT=0 (`up to date, audited 1 package`).

Targeted — `node --test test/case.test.js` (red first, then green):

```
ℹ tests 45
ℹ pass 45
ℹ fail 0
```

Full gate — `npm test`:

```
ℹ tests 71
ℹ pass 71
ℹ fail 0
ℹ duration_ms 321.704857
EXIT=0
```

- Lint: not configured in this repo (per guardrails report and `package.json`).
- Typecheck: not configured.
- Build: no build script; plain ESM source, nothing to build.

## Deviations from the plan

One assertion in the plan's test block contradicted the plan's own algorithm:
`constantCase("Hello wORLD")` was expected to be `"HELLO_WORLD"`, but the
specified split breaks at every lowercase→uppercase boundary (`w|ORLD`), which
both `snakeCase` and `kebabCase` already do (`snakeCase("Hello wORLD")` →
`"hello_w_orld"`, `kebabCase` → `"hello-w-orld"`, covered by existing tests).
The helper therefore correctly produces `"HELLO_W_ORLD"`. I changed that single
expected value to `"HELLO_W_ORLD"` so the test asserts the documented contract
rather than a value the contract cannot produce. Every other plan assertion and
the implementation are verbatim.

## Known issues

- Documented limitation shared with siblings: runs of capitals are not split
  (`"parseHTTPResponse"` → `"PARSE_HTTPRESPONSE"`). Covered by a test.
- `"ß"` uppercases to `"SS"`, so output length can differ from input; documented
  and tested.

## Scope-risk

Low: purely additive export plus tests, single module, no dependencies or CI
changes.
