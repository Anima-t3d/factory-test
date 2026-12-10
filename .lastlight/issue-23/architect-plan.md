# Architect plan — issue #23: Add a `kebabCase` helper to `src/case.js`

## Problem Statement

`src/case.js` exports `titleCase` (`src/case.js:18`), `snakeCase`
(`src/case.js:53`) and `camelCase` (`src/case.js:88`), but no kebab-case
conversion. Issue #23 asks for `kebabCase(text)` that splits on spaces,
underscores and case changes, lowercases every word and joins with dashes
(`"Hello worldFoo_bar"` → `"hello-world-foo-bar"`), with tests in
`test/case.test.js` (currently 132 lines, import on line 3). The issue says
"No other files".

## Summary

- Append an exported `kebabCase(text)` to the end of `src/case.js` (after
  `camelCase`, line 100), JSDoc in the same style as its siblings.
- Word splitting is identical to `snakeCase` (`src/case.js:58-62`): camel
  boundary `([\p{Ll}\p{Nd}])(\p{Lu})`, then split on runs of `[\s_-]`. Dashes
  are included as separators (not named in the issue) so already-kebab input is
  idempotent and `kebabCase` stays the dash-joined twin of `snakeCase`.
- Purely additive: do not refactor `snakeCase`/`camelCase`/`titleCase`.
- No other files change (no README, package.json, CI).

## Files to modify (exhaustive)

| # | Path | Anchor | Change |
|---|------|--------|--------|
| 1 | `src/case.js` | end of file, after `camelCase` (line 100) | Append blank line + JSDoc + `export function kebabCase(text)`. Lines 1–100 unchanged. |
| 2 | `test/case.test.js` | line 3: `import { camelCase, snakeCase, titleCase } from "../src/case.js";` | Change to `import { camelCase, kebabCase, snakeCase, titleCase } from "../src/case.js";` |
| 3 | `test/case.test.js` | end of file (after line 132) | Append the `kebabCase` tests under *Test strategy*. Existing tests unchanged. |

Set check: `src/` = `case.js`, `slugify.js`; `test/` = `case.test.js`,
`slugify.test.js`, `truncate.test.js`. Only `case.js` / `case.test.js` belong to
the touched module. `slugify.js` is a different (accent-stripping, URL) helper —
do not touch or reuse it.

## Commands (from guardrails-report.md)

- Install: `npm install --no-package-lock` (no deps; keeps tree clean)
- Test (CI + gate): `npm test` (runs `node --test`)
- Focused: `node --test test/case.test.js`
- Lint: not configured — nothing to run
- Typecheck: not configured — nothing to run

## Implementation approach

1. Append to `src/case.js`:

```js

/**
 * Kebab-case text: lowercase words joined by single dashes, so
 * "Hello worldFoo_bar" becomes "hello-world-foo-bar".
 *
 * Words are split exactly as in `snakeCase`: on runs of whitespace, dashes
 * ("-") and underscores ("_"), and at camelCase boundaries (a lowercase letter
 * or digit followed by an uppercase letter). Leading, trailing and repeated
 * separators never produce leading, trailing or doubled dashes, and input with
 * no words returns "". Already kebab-cased input comes back unchanged.
 *
 * Any other character (punctuation, accented letters, emoji) is kept inside its
 * word as is. A run of capitals is not split, so "parseHTTPResponse" becomes
 * "parse-httpresponse".
 *
 * @param {string} text
 * @returns {string}
 * @throws {TypeError} when `text` is not a string
 */
export function kebabCase(text) {
  if (typeof text !== "string") {
    throw new TypeError("text must be a string");
  }

  return text
    .replace(/([\p{Ll}\p{Nd}])(\p{Lu})/gu, "$1 $2")
    .split(/[\s_-]+/u)
    .filter((word) => word !== "")
    .map((word) => word.toLowerCase())
    .join("-");
}
```

2. Update the import on `test/case.test.js:3`.
3. Append the tests below, then run `npm test` (expect 53 + 9 = 62 passing).
4. Commit as `feat(case): add kebabCase helper (#23)`.

## Risks and edge cases

- **Non-string input** (`null`, `undefined`, numbers, objects): warn-and-surface
  — throw `TypeError("text must be a string")`, same as siblings. No silent
  coercion.
- **No words** (`""`, `"   "`, `"- _ -"`): returns `""` — this is the defined
  result (documented in JSDoc), not a dropped output.
- **Runs of capitals** (`"parseHTTPResponse"`): not split →
  `"parse-httpresponse"`. Known limitation shared with `snakeCase`; documented in
  the JSDoc so it is surfaced to callers rather than silently surprising.
- **Punctuation / accents / emoji**: kept inside words, not stripped (unlike
  `slugify`). Documented.
- **Dashes as separators**: issue lists only spaces/underscores; including `-`
  is required for idempotence (otherwise `"foo--bar"` would yield doubled
  dashes). Note this in the executor summary.
- **Case mapping length changes** (`"ß"` stays `"ß"` on lowercase; Unicode
  `\p{Lu}`/`\p{Ll}` used so non-ASCII camel boundaries split).
- Risk to existing code: none — additive only.

## Test strategy

Append to `test/case.test.js`:

```js
test("kebabCase splits on spaces, underscores and case changes", () => {
  assert.equal(kebabCase("Hello worldFoo_bar"), "hello-world-foo-bar");
});

test("kebabCase lowercases mixed-case and all-uppercase words", () => {
  assert.equal(kebabCase("Hello WORLD"), "hello-world");
  assert.equal(kebabCase("FOO_Bar"), "foo-bar");
});

test("kebabCase returns an empty string when there are no words", () => {
  assert.equal(kebabCase(""), "");
  assert.equal(kebabCase("   "), "");
  assert.equal(kebabCase("- _ -"), "");
});

test("kebabCase drops leading, trailing and repeated separators", () => {
  assert.equal(kebabCase("  hello __ world  "), "hello-world");
  assert.equal(kebabCase("-foo--bar-"), "foo-bar");
  assert.equal(kebabCase("foo\tbar\nbaz"), "foo-bar-baz");
});

test("kebabCase leaves kebab-case input unchanged", () => {
  assert.equal(kebabCase("hello-world-foo"), "hello-world-foo");
});

test("kebabCase is the dash-joined form of snakeCase", () => {
  assert.equal(kebabCase("helloWorld-foo bar"), "hello-world-foo-bar");
  assert.equal(kebabCase(snakeCase("version2Beta")), "version2-beta");
});

test("kebabCase splits non-ASCII camelCase", () => {
  assert.equal(kebabCase("größeWert"), "größe-wert");
});

test("kebabCase keeps a run of capitals together and other characters inside words", () => {
  assert.equal(kebabCase("parseHTTPResponse"), "parse-httpresponse");
  assert.equal(kebabCase("don't Stop"), "don't-stop");
});

test("kebabCase throws a TypeError for non-string text", () => {
  assert.throws(() => kebabCase(null), TypeError);
  assert.throws(() => kebabCase(undefined), TypeError);
  assert.throws(() => kebabCase(42), TypeError);
});
```

Gate: `npm test` must exit 0 with 62 tests passing, 0 failing/skipped.

## Estimated complexity

simple
