# Executor summary — issue #23: add `kebabCase` to `src/case.js`

## What was done

Implemented the architect plan exactly, additively (no refactor of the existing
helpers):

1. **`src/case.js`** — appended an exported `kebabCase(text)` after `camelCase`,
   with JSDoc in the same style as `titleCase` / `snakeCase` / `camelCase`.
   - Throws `TypeError("text must be a string")` for non-string input, like its
     siblings (no silent coercion).
   - Word splitting is identical to `snakeCase`: camel boundary
     `([\p{Ll}\p{Nd}])(\p{Lu})`, then split on runs of `[\s_-]`; lowercase
     each word and join with `-`.
   - Lines 1–100 of `src/case.js` are unchanged.
2. **`test/case.test.js`** — added `kebabCase` to the import on line 3 and
   appended the 9 planned tests at the end of the file. Existing tests are
   unchanged.

## Deviations from the plan

None functional. Two documented judgement calls, both as planned:

- **Dashes are treated as separators**, although the issue only names spaces
  and underscores. Required for idempotence (`kebabCase("foo--bar")` →
  `"foo-bar"`, not `"foo--bar"`) and to keep `kebabCase` the dash-joined twin
  of `snakeCase`.
- **Runs of capitals are not split** (`"parseHTTPResponse"` →
  `"parse-httpresponse"`), a known limitation shared with `snakeCase` and
  documented in the JSDoc.

No other files touched (no README, package.json or `.github/workflows/`). No
dependencies added. No `as any`-style assertions (plain JS; no typecheck
configured).

## Verification

TDD: the appended tests were run before the implementation existed and failed
(`node --test test/case.test.js` → EXIT=1, no `kebabCase` export). After the
implementation:

### Targeted tests — `node --test test/case.test.js` (EXIT=0)

```
ℹ tests 36
ℹ pass 36
ℹ fail 0
```

### Full suite — `npm test` (EXIT=0)

```
ℹ tests 62
ℹ suites 0
ℹ pass 62
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 255.656713
```

62 = the 53 pre-existing tests + the 9 new `kebabCase` tests, matching the
plan's expectation.

### Lint / typecheck / build

Not configured in this repo (`package.json` has only a `test` script; guardrails
report agrees) — nothing to run.

## Known issues

None. Purely additive; no existing behaviour changed.
