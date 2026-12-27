import * as THREE from "three";
import type {Batch} from "./batch.ts";
import {ball, box, cylinder} from "./geometry.ts";
import {random} from "./math.ts";

const BLOSSOM = ["#8a69d1", "#a184e0", "#b59cec", "#7857bd"];

/** A jacaranda in bloom, with its fallen petals and, sometimes, a nest. */
export const addTree = (batch: Batch, x: number, z: number, s = 1) => {
  batch
    .add(box(1.5 * s, 0.04, 1.5 * s), "#c9b08a", x, 0, z)
    .add(box(1.2 * s, 0.06, 1.2 * s), "#6e4a3c", x, 0, z)
    .add(cylinder(0.15 * s, 0.27 * s, 1.7 * s, 9), "#7a4b3a", x, 0, z);
  for (const [lean, tilt] of [[0.55, 0.25], [-0.6, 0.1], [0.1, -0.6]]) {
    batch.add(cylinder(0.07 * s, 0.13 * s, 1.5 * s, 7), "#7a4b3a", x, 1.55 * s, z, tilt, 0, -lean);
  }
  [
    [0, 3.5, 0, 1.25], [0.95, 2.95, 0.35, 0.92], [-0.95, 3, -0.2, 0.95], [0.15, 2.8, 0.95, 0.85], [0.1, 4.35, -0.15, 0.88],
    [-0.6, 3.85, 0.55, 0.72], [0.75, 3.9, -0.4, 0.7], [-0.2, 3, -0.95, 0.8], [1.25, 3.4, -0.2, 0.5], [-1.3, 3.45, 0.25, 0.5],
  ].forEach(([dx, y, dz, radius], index) => {
    batch.add(ball(radius * s, 2), BLOSSOM[index % 4], x + dx * s, y * s, z + dz * s);
  });
  for (let i = 0; i < 14; i++) {
    batch.add(
      cylinder(0.09, 0.09, 0.025, 5),
      i % 3 ? "#b9a2ec" : "#d4c4f7",
      x + Math.sin(i * 2.4) * (1 + random(i + x)) * s,
      0.01,
      z + Math.cos(i * 3.1) * (0.9 + random(i * 2 + x) * 0.7) * s,
    );
  }
  if (random(x) > 0.6) {
    batch
      .add(new THREE.TorusGeometry(0.2, 0.08, 6, 12), "#6e4a3c", x + 0.5 * s, 3.75 * s, z + 0.9 * s, Math.PI / 2)
      .add(ball(0.09, 1), "#ffd05a", x + 0.5 * s, 3.86 * s, z + 0.9 * s);
  }
};
