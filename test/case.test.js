import { test } from "node:test";
import assert from "node:assert/strict";
import { camelCase, kebabCase, snakeCase, titleCase } from "../src/case.js";

test("uppercases the first letter of each word and lowercases the rest", () => {
  assert.equal(titleCase("hello WORLD"), "Hello World");
  assert.equal(titleCase("hELLO"), "Hello");
});

test("returns an empty string for an empty string", () => {
  assert.equal(titleCase(""), "");
});

test("keeps multiple consecutive spaces", () => {
  assert.equal(titleCase("hello   WORLD"), "Hello   World");
});

test("keeps leading and trailing spaces", () => {
  assert.equal(titleCase("  hello world "), "  Hello World ");
  assert.equal(titleCase("   "), "   ");
});

test("only splits words on spaces", () => {
  assert.equal(titleCase("foo\tBAR"), "Foo\tbar");
  assert.equal(titleCase("jean-PAUL o'NEIL"), "Jean-paul O'neil");
});

test("leaves a non-letter first character as is", () => {
  assert.equal(titleCase("1ST place"), "1st Place");
});

test("does not split a surrogate pair", () => {
  assert.equal(titleCase("\u{10428}\u{10428}"), "\u{10400}\u{10428}");
});

test("throws a TypeError for non-string text", () => {
  assert.throws(() => titleCase(null), TypeError);
  assert.throws(() => titleCase(undefined), TypeError);
  assert.throws(() => titleCase(42), TypeError);
});

test("snakeCase splits on spaces, dashes and camelCase boundaries", () => {
  assert.equal(snakeCase("helloWorld-foo bar"), "hello_world_foo_bar");
});

test("snakeCase lowercases mixed-case and all-uppercase words", () => {
  assert.equal(snakeCase("Hello WORLD"), "hello_world");
  assert.equal(snakeCase("FOO-Bar"), "foo_bar");
});

test("snakeCase returns an empty string when there are no words", () => {
  assert.equal(snakeCase(""), "");
  assert.equal(snakeCase("   "), "");
  assert.equal(snakeCase("- _ -"), "");
});

test("snakeCase drops leading, trailing and repeated separators", () => {
  assert.equal(snakeCase("  hello -- world  "), "hello_world");
  assert.equal(snakeCase("-foo__bar-"), "foo_bar");
  assert.equal(snakeCase("foo\tbar\nbaz"), "foo_bar_baz");
});

test("snakeCase leaves snake_case input unchanged", () => {
  assert.equal(snakeCase("hello_world_foo"), "hello_world_foo");
});

test("snakeCase splits after a digit before an uppercase letter", () => {
  assert.equal(snakeCase("version2Beta"), "version2_beta");
});

test("snakeCase splits non-ASCII camelCase", () => {
  assert.equal(snakeCase("gr\u00f6\u00dfeWert"), "gr\u00f6\u00dfe_wert");
});

test("snakeCase keeps a run of capitals together", () => {
  assert.equal(snakeCase("parseHTTPResponse"), "parse_httpresponse");
});

test("snakeCase keeps other characters inside words", () => {
  assert.equal(snakeCase("don't Stop"), "don't_stop");
});

test("snakeCase throws a TypeError for non-string text", () => {
  assert.throws(() => snakeCase(null), TypeError);
  assert.throws(() => snakeCase(undefined), TypeError);
  assert.throws(() => snakeCase(42), TypeError);
});

test("camelCase joins words split on spaces, dashes and underscores", () => {
  assert.equal(camelCase("hello_world foo"), "helloWorldFoo");
  assert.equal(camelCase("foo-bar_baz qux"), "fooBarBazQux");
});

test("camelCase lowercases the first word and capitalises later words", () => {
  assert.equal(camelCase("HELLO_WORLD"), "helloWorld");
  assert.equal(camelCase("Hello wORLD"), "helloWorld");
});

test("camelCase returns an empty string when there are no words", () => {
  assert.equal(camelCase(""), "");
  assert.equal(camelCase("   "), "");
  assert.equal(camelCase("- _ -"), "");
});

test("camelCase drops leading, trailing and repeated separators", () => {
  assert.equal(camelCase("__hello--world  "), "helloWorld");
  assert.equal(camelCase(" -_foo _- bar_ "), "fooBar");
  assert.equal(camelCase("foo\tbar\nbaz"), "fooBarBaz");
});

test("camelCase does not split existing camel humps", () => {
  assert.equal(camelCase("helloWorld foo"), "helloworldFoo");
});

test("camelCase is the inverse of snakeCase for snake_case input", () => {
  assert.equal(camelCase(snakeCase("helloWorld-foo bar")), "helloWorldFooBar");
});

test("camelCase keeps other characters inside words", () => {
  assert.equal(camelCase("don't stop"), "don'tStop");
  assert.equal(camelCase("version 2nd"), "version2nd");
});

test("camelCase does not split a surrogate pair", () => {
  assert.equal(camelCase("a \u{10428}\u{10428}"), "a\u{10400}\u{10428}");
});

test("camelCase throws a TypeError for non-string text", () => {
  assert.throws(() => camelCase(null), TypeError);
  assert.throws(() => camelCase(undefined), TypeError);
  assert.throws(() => camelCase(42), TypeError);
});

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
  assert.equal(kebabCase("gr\u00f6\u00dfeWert"), "gr\u00f6\u00dfe-wert");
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
