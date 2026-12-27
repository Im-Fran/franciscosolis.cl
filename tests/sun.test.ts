import assert from "node:assert/strict";
import {test} from "node:test";
import {isNight, skyWeights, sunAt} from "../src/pages/home/scene/sun.ts";

/** Elevation without refraction at 33.45° S, 70.67° W, computed with Python's `astral`. */
const REFERENCE: ReadonlyArray<readonly [string, number]> = [
  ["2026-01-08T05:17:00Z", -33.9214],
  ["2026-01-08T16:17:00Z", 76.6475],
  ["2026-02-15T10:17:00Z", -1.1724],
  ["2026-02-15T21:17:00Z", 27.5405],
  ["2026-03-22T15:17:00Z", 49.4274],
  ["2026-03-22T02:17:00Z", -41.4272],
  ["2026-04-01T20:17:00Z", 27.2869],
  ["2026-04-01T07:17:00Z", -44.6607],
  ["2026-05-08T01:17:00Z", -41.9477],
  ["2026-05-08T12:17:00Z", 9.6272],
  ["2026-06-15T06:17:00Z", -67.0773],
  ["2026-06-15T17:17:00Z", 32.6548],
  ["2026-07-22T11:17:00Z", -5.4888],
  ["2026-07-22T22:17:00Z", -4.5864],
  ["2026-08-01T16:17:00Z", 38.0944],
  ["2026-08-01T03:17:00Z", -64.2670],
  ["2026-09-08T21:17:00Z", 14.0602],
  ["2026-09-08T08:17:00Z", -32.7173],
  ["2026-10-15T02:17:00Z", -37.7203],
  ["2026-10-15T13:17:00Z", 39.5202],
  ["2026-11-22T07:17:00Z", -23.0561],
  ["2026-11-22T18:17:00Z", 62.6248],
  ["2026-12-01T12:17:00Z", 33.2652],
  ["2026-12-01T23:17:00Z", 3.1148],
];

test("the sun is within 0.1° of the reference all year round", () => {
  for (const [instant, elevation] of REFERENCE) {
    const error = Math.abs(sunAt(Date.parse(instant)).elevation - elevation);
    assert.ok(error < 0.1, `${instant} is off by ${error.toFixed(3)}°`);
  }
});

test("it is day at 13:00 in Santiago and night at 23:30, in both seasons", () => {
  /* UTC-3 in January, UTC-4 in July. */
  for (const instant of ["2026-01-15T16:00:00Z", "2026-07-15T17:00:00Z"]) {
    assert.equal(skyWeights(sunAt(Date.parse(instant))).day, 1);
  }
  for (const instant of ["2026-01-16T02:30:00Z", "2026-07-16T03:30:00Z"]) {
    assert.ok(isNight(skyWeights(sunAt(Date.parse(instant)))));
  }
});
