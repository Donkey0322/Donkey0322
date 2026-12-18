import { test } from "node:test";
import assert from "node:assert/strict";
import { seasonAt, seasons, themeFor } from "./seasons.mjs";

test("northern hemisphere seasons switch at local midnight", () => {
  const expected = [
    "winter",
    "winter",
    "spring",
    "spring",
    "spring",
    "summer",
    "summer",
    "summer",
    "autumn",
    "autumn",
    "autumn",
    "winter",
  ];
  for (let i = 0; i < 12; i++) {
    const midnight = Date.UTC(2026, i, 1, -8);
    assert.equal(seasonAt(midnight), expected[i]);
    assert.equal(seasonAt(midnight - 1), expected[(i + 11) % 12]);
    assert.equal(
      seasonAt(midnight, "America/Chicago"),
      expected[(i + 11) % 12],
    );
  }
  assert.throws(() => seasonAt(Date.now(), "Invalid/Zone"), RangeError);
});

test("each palette changes the card background and preserves data", () => {
  for (const season of seasons) {
    const { paper, recolor } = themeFor(season);
    assert.equal(
      recolor('<svg fill="#FFFFFF">105</svg>'),
      `<svg fill="#${paper}">105</svg>`,
    );
    assert.throws(() => recolor("missing"));
  }
});
