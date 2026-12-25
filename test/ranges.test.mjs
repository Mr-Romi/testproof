import test from "node:test";
import assert from "node:assert/strict";
import { ranges } from "../.chainguard/ranges.mjs";

test("selects only changed nonblank lines", () => {
  assert.deepEqual(ranges("a.js", "a\r\nbb\r\n\r\nc", "@@ -2 +2,2 @@\n@@ -4 +4 @@"),
    ["a.js:2:0-2:2", "a.js:4:0-4:1"]);
});

test("end deletion selects the last line with or without a final newline", () => {
  for (const source of ["a\nb", "a\nb\n"]) {
    assert.deepEqual(ranges("a.js", source, "@@ -3 +2,0 @@"), ["a.js:2:0-2:1"]);
  }
});

test("deleting the first line selects its successor", () => {
  assert.deepEqual(ranges("a.js", "abc", "@@ -1 +0,0 @@"), ["a.js:1:0-1:3"]);
});
