import assert from "node:assert/strict";
import {test} from "node:test";
import {FLEET, VEHICLE_LENGTH} from "../src/pages/home/scene/fleet.ts";
import {wrap} from "../src/pages/home/scene/math.ts";
import {createTraffic, ROAD} from "../src/pages/home/scene/traffic.ts";

const HOURS = 30;

test(`no vehicle touches another or a pedestrian in ${HOURS} simulated hours`, () => {
  const traffic = createTraffic(
    FLEET.map((entry) => ({...entry, length: VEHICLE_LENGTH[entry.kind]})),
    ROAD.crossings.flatMap((_, crossing) => [{crossing, side: 0 as const}, {crossing, side: 1 as const}]),
  );

  let smallestGap = Infinity;
  let runOver = 0;
  let crossed = 0;
  let elapsed = 0;

  /* Uneven frame times, as in a browser, up to the 0.05 s cap the scene applies. */
  for (let index = 0; elapsed < HOURS * 3600; index += 1) {
    const dt = [0.0083, 0.0167, 0.0333, 0.05][index % 4];
    const walking = traffic.crossers.filter((crosser) => crosser.walking).length;
    traffic.step(dt);
    elapsed += dt;
    crossed += Math.max(0, walking - traffic.crossers.filter((crosser) => crosser.walking).length);

    for (const a of traffic.vehicles) {
      for (const b of traffic.vehicles) {
        if (a === b || a.direction !== b.direction) continue;
        smallestGap = Math.min(smallestGap, wrap(b.position - a.position, ROAD.length) - (a.length + b.length) / 2);
      }
    }
    for (const crosser of traffic.crossers) {
      if (!crosser.walking) continue;
      const x = ROAD.crossings[crosser.crossing];
      if (traffic.vehicles.some((vehicle) => Math.abs(vehicle.x - x) < vehicle.length / 2 + 0.62)) runOver += 1;
    }
  }

  assert.ok(smallestGap > 0, `smallest gap was ${smallestGap}`);
  assert.equal(runOver, 0);
  assert.ok(crossed > 1000, `only ${crossed} pedestrians crossed, so the check proves little`);
  /* A street that jams would pass everything above. */
  assert.ok(traffic.vehicles.every((vehicle) => vehicle.rolled > HOURS * 3600));
});
