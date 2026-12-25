import test from "node:test";
import assert from "node:assert/strict";
import { qualifiesForDiscount } from "../src/discount.js";

test("discount starts at exactly 100", () => {
  assert.equal(qualifiesForDiscount(99), false);
  assert.equal(qualifiesForDiscount(100), true);
  assert.equal(qualifiesForDiscount(101), true);
});
