# Architect plan — issue #25: Add a `constantCase` helper to `src/case.js`

## Problem Statement

`src/case.js` exports `titleCase` (`src/case.js:18`), `snakeCase`
(`src/case.js:53`), `camelCase` (`src/case.js:88`) and `kebabCase`
(`src/case.js:120`), but has no CONSTANT_CASE (screaming snake case)
conversion. Issue #25 ("Add a constantCase helper to src/case.js") asks for
`constantCase(text)`, which turns `"helloWorld-foo bar"` into
`"HELLO_WORLD_FOO_BAR"`. Tests belong in `test/case.test.js` (177 lines, import
on line 3), following the pattern used for `snakeCase` and `kebabCase`.

Note: the issue body was not available in this phase's context (only the title,
via guardrails-report.md). The behaviour below copies the established siblings
(#12 snakeCase, #23 kebabCase). If the issue body contradicts anything here,
the issue wins. The executor should follow the issue and note the difference
in its summary.

## Summary

- Append an exported `constantCase(text)` to the end of `src/case.js` (after
  `kebabCase`, line 131), with JSDoc in the same style as its siblings.
- Words are split exactly as in `snakeCase`/`kebabCase` (`src/case.js:58-61`,
  `125-128`):
  - first insert a split at the camel boundary `([\p{Ll}\p{Nd}])(\p{Lu})`,
  - then split on runs of `[\s_-]`,
  - then drop empty words.
- Each word is **uppercased** with `toUpperCase()` and the words are joined
  with `"_"`.
- Uppercase each word directly. Do **not** implement this as
  `snakeCase(text).toUpperCase()`: the lowercase→uppercase round trip is not
  identity for some characters (e.g. `"İ"` lowercases to `"i̇"`).
- The change is purely additive. Do not refactor or extract shared helpers
  from `snakeCase`/`kebabCase`; the repo keeps each helper self-contained, as
  #23 did.
- No other files change: no README, package.json or CI.

## Files to modify (exhaustive)

| # | Path | Anchor | Change |
|---|------|--------|--------|
| 1 | `src/case.js` | end of file, after `kebabCase` (closing `}` at line 131) | Append a blank line, the JSDoc and `export function constantCase(text)` (code below). Lines 1–131 stay unchanged. |
| 2 | `test/case.test.js` | line 3: `import { camelCase, kebabCase, snakeCase, titleCase } from "../src/case.js";` | Change to `import { camelCase, constantCase, kebabCase, snakeCase, titleCase } from "../src/case.js";` (alphabetical, as now). |
| 3 | `test/case.test.js` | end of file (after line 177) | Append the `constantCase` tests listed under *Test strategy*. Existing tests stay unchanged. |

Set check:
- `src/` contains `case.js` and `slugify.js`.
- `test/` contains `case.test.js`, `slugify.test.js` and `truncate.test.js`.
- Only `case.js` and `case.test.js` belong to the touched module.
- There is no index/barrel file to re-export from, and `package.json` has no
  `exports` map.

### Code for `src/case.js` (append)

```js

/**
 * Constant-case text: uppercase words joined by single underscores, so
 * "helloWorld-foo bar" becomes "HELLO_WORLD_FOO_BAR".
 *
 * Words are split exactly as in `snakeCase`: on runs of whitespace, dashes
 * ("-") and underscores ("_"), and at camelCase boundaries (a lowercase letter
 * or digit followed by an uppercase letter). Leading, trailing and repeated
 * separators never produce leading, trailing or doubled underscores, and input
 * with no words returns "". Already CONSTANT_CASE input comes back unchanged.
 *
 * Any other character (punctuation, accented letters, emoji) is kept inside its
 * word as is. A run of capitals is not split, so "parseHTTPResponse" becomes
 * "PARSE_HTTPRESPONSE". Case mapping uses `String#toUpperCase`, so a character
 * can change length ("ß" uppercases to "SS").
 *
 * @param {string} text
 * @returns {string}
 * @throws {TypeError} when `text` is not a string
 */
export function constantCase(text) {
  if (typeof text !== "string") {
    throw new TypeError("text must be a string");
  }

  return text
    .replace(/([\p{Ll}\p{Nd}])(\p{Lu})/gu, "$1 $2")
    .split(/[\s_-]+/u)
    .filter((word) => word !== "")
    .map((word) => word.toUpperCase())
    .join("_");
}
```

## Commands (from guardrails-report.md)

- Install: `npm install --no-package-lock`. There are no dependencies, so this
  keeps the tree clean; `npm ci` fails because there is no lockfile.
- Test (CI and gate): `npm test`, which runs `node --test`. It must exit 0.
- Lint: not configured. There is nothing to run; do not add a linter.
- Typecheck: not configured. There is nothing to run.

## Implementation approach

1. Append the code block above to `src/case.js`.
2. Update the import on `test/case.test.js:3`.
3. Append the tests below to `test/case.test.js`.
4. Run `npm test` and confirm the 62 existing tests plus the new ones all pass.
5. Use a Conventional Commit, e.g. `feat(case): add constantCase helper`.

## Risks and edge cases

The rule for this plan: no input may be silently mishandled. Every unsupported
or unusual input must be either surfaced or documented.

- **Non-string input** (`null`, `undefined`, numbers, objects): throws
  `TypeError("text must be a string")`, the same as all siblings. This is the
  only unsupported input, and it is surfaced as an error, not coerced.
- **No words** (`""`, `"   "`, `"- _ -"`): returns `""`. This is the
  documented contract shared with `snakeCase`/`kebabCase`; nothing is dropped,
  because the input has no word content.
- **Runs of capitals** (`"parseHTTPResponse"` → `"PARSE_HTTPRESPONSE"`): the
  acronym boundary is not split. This is a documented limitation in the JSDoc,
  consistent with the siblings, and covered by a test.
- **Length-changing case maps** (`"ß"` → `"SS"`): documented in the JSDoc and
  tested.
- **Other characters** (apostrophes, digits, accents, emoji): kept inside
  their word, documented and tested.
- **Idempotence**: `"HELLO_WORLD"` has no `Ll→Lu` boundary, so it comes back
  unchanged (verified locally).
- **Separators other than space, tab, newline, `_` and `-`** (e.g. `.`, `/`):
  these are not separators and stay inside the word (`"a.b"` → `"A.B"`). This
  matches the siblings and is covered by the "other characters" JSDoc
  sentence.

## Test strategy

Append to `test/case.test.js`, one `test()` per behaviour, with names prefixed
`constantCase` like the siblings:

```js
test("constantCase splits on spaces, dashes, underscores and case changes", () => {
  assert.equal(constantCase("helloWorld-foo bar"), "HELLO_WORLD_FOO_BAR");
  assert.equal(constantCase("Hello worldFoo_bar"), "HELLO_WORLD_FOO_BAR");
});

test("constantCase uppercases mixed-case and lowercase words", () => {
  assert.equal(constantCase("Hello wORLD"), "HELLO_WORLD");
  assert.equal(constantCase("foo-bar"), "FOO_BAR");
});

test("constantCase returns an empty string when there are no words", () => {
  assert.equal(constantCase(""), "");
  assert.equal(constantCase("   "), "");
  assert.equal(constantCase("- _ -"), "");
});

test("constantCase drops leading, trailing and repeated separators", () => {
  assert.equal(constantCase("  hello -- world  "), "HELLO_WORLD");
  assert.equal(constantCase("-foo__bar-"), "FOO_BAR");
  assert.equal(constantCase("foo\tbar\nbaz"), "FOO_BAR_BAZ");
});

test("constantCase leaves CONSTANT_CASE input unchanged", () => {
  assert.equal(constantCase("HELLO_WORLD_FOO"), "HELLO_WORLD_FOO");
});

test("constantCase is the uppercase form of snakeCase", () => {
  assert.equal(constantCase(snakeCase("version2Beta")), "VERSION2_BETA");
  assert.equal(constantCase("version2Beta"), "VERSION2_BETA");
});

test("constantCase splits non-ASCII camelCase and may change length", () => {
  assert.equal(constantCase("größeWert"), "GRÖSSE_WERT");
});

test("constantCase keeps a run of capitals together and other characters inside words", () => {
  assert.equal(constantCase("parseHTTPResponse"), "PARSE_HTTPRESPONSE");
  assert.equal(constantCase("don't Stop"), "DON'T_STOP");
});

test("constantCase throws a TypeError for non-string text", () => {
  assert.throws(() => constantCase(null), TypeError);
  assert.throws(() => constantCase(undefined), TypeError);
  assert.throws(() => constantCase(42), TypeError);
});
```

Expected result: 62 + 9 = 71 tests passing.

## Estimated complexity

simple
