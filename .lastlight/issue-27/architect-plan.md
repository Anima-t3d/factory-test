# Architect plan — issue #27: add `pascalCase` to `src/case.js`

## Problem Statement
`src/case.js` exports `titleCase` (L18), `snakeCase` (L53), `camelCase` (L88),
`kebabCase` (L120) and `constantCase` (L152), but no PascalCase helper. The issue
asks for `pascalCase(text)` that splits on spaces, underscores, dashes **and case
changes**, capitalises every word and joins with nothing, so
`"hello worldFoo-bar"` → `"HelloWorldFooBar"`. Tests go in `test/case.test.js`;
no other files may change.

## Summary
Add one exported function `pascalCase` to the end of `src/case.js`, built from
the existing pieces: the `snakeCase`/`kebabCase`/`constantCase` splitting
pipeline (camel-boundary regex at L59/L126/L158 + `/[\s_-]+/u` split + empty
filter) and the private `capitalizeWord` helper (L27). Add a block of
`pascalCase` tests to `test/case.test.js` mirroring the `constantCase` block.

## Files to modify (exhaustive)
1. `src/case.js`
   - Append after `constantCase` (after L163) a JSDoc block + `export function pascalCase(text)`.
   - Do NOT change any existing function. Do not refactor the shared split
     pipeline into a helper (keeps the diff minimal and consistent with how
     kebabCase/constantCase were added).
2. `test/case.test.js`
   - L3: extend the import to
     `import { camelCase, constantCase, kebabCase, pascalCase, snakeCase, titleCase } from "../src/case.js";`
     (alphabetical, matching current style).
   - Append the new `pascalCase` tests after the last test (after L223).

No other files: README.md, package.json, `.github/workflows/` stay untouched
(issue says "No other files"; AGENTS.md forbids workflow/dependency changes).

## Commands (from guardrails-report.md)
- Test (full suite / gate): `npm test`   (runs `node --test`, Node >= 22)
- Lint: not configured — none to run.
- Typecheck: not configured — none to run.

## Implementation approach
1. In `src/case.js`, after `constantCase`, add:

```js
/**
 * Pascal-case text: every word capitalised and joined with no separator, so
 * "hello worldFoo-bar" becomes "HelloWorldFooBar".
 *
 * Words are split exactly as in `snakeCase`: on runs of whitespace, dashes
 * ("-") and underscores ("_"), and at camelCase boundaries (a lowercase letter
 * or digit followed by an uppercase letter). Leading, trailing and repeated
 * separators are dropped, and input with no words returns "". Already
 * PascalCased input comes back unchanged.
 *
 * Each word is capitalised as in `titleCase`: the first code point is
 * uppercased and the rest lowercased, so a surrogate pair is never split and a
 * character can change length ("ß" uppercases to "SS"). Any other character
 * (punctuation, digits, accented letters, emoji) is kept inside its word as is;
 * a word that starts with a non-letter keeps that character ("version 2nd"
 * becomes "Version2nd"). A run of capitals is not split, so "parseHTTPResponse"
 * becomes "ParseHttpresponse".
 *
 * @param {string} text
 * @returns {string}
 * @throws {TypeError} when `text` is not a string
 */
export function pascalCase(text) {
  if (typeof text !== "string") {
    throw new TypeError("text must be a string");
  }

  return text
    .replace(/([\p{Ll}\p{Nd}])(\p{Lu})/gu, "$1 $2")
    .split(/[\s_-]+/u)
    .filter((word) => word !== "")
    .map(capitalizeWord)
    .join("");
}
```

2. Update the import on `test/case.test.js:3` and append the tests below.
3. Run `npm test`; all existing 71 tests plus the new ones must pass.
4. Commit message: `feat(case): add pascalCase helper (#27)`.

## Risks and edge cases
All outputs below were verified with a prototype of the exact pipeline.
- Non-string input → throws `TypeError("text must be a string")` (surfaced error,
  same as siblings). Never silently coerced.
- Empty / separator-only input (`""`, `"   "`, `"- _ -"`) → `""`. This is the
  documented, tested behaviour of every sibling, not a silent drop: there are no
  words to output.
- Run of capitals is not split (`"parseHTTPResponse"` → `"ParseHttpresponse"`;
  `"HELLO_WORLD"` → `"HelloWorld"`). Acronym splitting is out of scope and
  consistent with `snakeCase`; documented in JSDoc and pinned by a test so the
  behaviour is explicit, not silent.
- Mixed-case word split at the case change: `"Hello wORLD"` → `"HelloWOrld"`
  (the `w|ORLD` boundary splits). Consistent with `constantCase` (`"HELLO_W_ORLD"`).
  Pin with a test.
- Non-letter first char kept as is: `"version 2nd"` → `"Version2nd"`; digit
  before capital splits: `"version2Beta"` → `"Version2Beta"`.
- Unicode: `"größeWert"` → `"GrößeWert"`; `"ßtraße"` → `"SStraße"` (length
  change documented); surrogate pair `"a \u{10428}\u{10428}"` → `"A\u{10400}\u{10428}"`.
- Punctuation kept inside words: `"don't stop"` → `"Don'tStop"`.
- No input is silently dropped beyond separators; nothing needs warn-and-skip
  because every string input has a defined output and every non-string throws.

## Test strategy
Append to `test/case.test.js` (names prefixed `pascalCase`, like other blocks):

```js
test("pascalCase splits on spaces, underscores, dashes and case changes", () => {
  assert.equal(pascalCase("hello worldFoo-bar"), "HelloWorldFooBar");
  assert.equal(pascalCase("foo-bar_baz qux"), "FooBarBazQux");
});

test("pascalCase capitalises every word and lowercases the rest", () => {
  assert.equal(pascalCase("HELLO_WORLD"), "HelloWorld");
  assert.equal(pascalCase("Hello wORLD"), "HelloWOrld");
});

test("pascalCase returns an empty string when there are no words", () => {
  assert.equal(pascalCase(""), "");
  assert.equal(pascalCase("   "), "");
  assert.equal(pascalCase("- _ -"), "");
});

test("pascalCase drops leading, trailing and repeated separators", () => {
  assert.equal(pascalCase("  hello -- world  "), "HelloWorld");
  assert.equal(pascalCase("-foo__bar-"), "FooBar");
  assert.equal(pascalCase("foo\tbar\nbaz"), "FooBarBaz");
});

test("pascalCase leaves PascalCase input unchanged", () => {
  assert.equal(pascalCase("HelloWorldFoo"), "HelloWorldFoo");
});

test("pascalCase is camelCase with the first word capitalised", () => {
  assert.equal(pascalCase(snakeCase("helloWorld-foo bar")), "HelloWorldFooBar");
  assert.equal(pascalCase("version2Beta"), "Version2Beta");
});

test("pascalCase splits non-ASCII camelCase and may change length", () => {
  assert.equal(pascalCase("größeWert"), "GrößeWert");
  assert.equal(pascalCase("ßtraße"), "SStraße");
});

test("pascalCase keeps a run of capitals together and other characters inside words", () => {
  assert.equal(pascalCase("parseHTTPResponse"), "ParseHttpresponse");
  assert.equal(pascalCase("don't stop"), "Don'tStop");
  assert.equal(pascalCase("version 2nd"), "Version2nd");
});

test("pascalCase does not split a surrogate pair", () => {
  assert.equal(pascalCase("a \u{10428}\u{10428}"), "A\u{10400}\u{10428}");
});

test("pascalCase throws a TypeError for non-string text", () => {
  assert.throws(() => pascalCase(null), TypeError);
  assert.throws(() => pascalCase(undefined), TypeError);
  assert.throws(() => pascalCase(42), TypeError);
});
```

Run `npm test`; expect 81 tests, 0 failures.

## Estimated complexity
simple
