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

test("every season has six-digit card colors on the shared paper", () => {
  const paper = themeFor(seasons[0]).paper;
  for (const season of seasons) {
    const theme = themeFor(season);
    assert.equal(theme.paper, paper);
    for (const color of [theme.ink, theme.koi, theme.accent, ...Object.values(theme.banner)])
      assert.match(color, /^[0-9a-f]{6}$/);
  }
  assert.throws(() => themeFor("monsoon"), RangeError);
});
