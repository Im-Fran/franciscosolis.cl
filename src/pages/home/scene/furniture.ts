import * as THREE from "three";
import {Batch} from "./batch.ts";
import {ball, box, cylinder, INK, roundedBox} from "./geometry.ts";
import type {SceneKit} from "./kit.ts";
import {random} from "./math.ts";

/** Street furniture. Everything here stands on the ground at the given x and z. */

export const addLamp = ({scene, materials, zones}: SceneKit, x: number, z: number) => {
  const {solid, bulbs} = zones.at(x);
  solid
    .add(cylinder(0.16, 0.22, 0.35, 10), INK, x, 0, z)
    .add(cylinder(0.06, 0.09, 3.7, 8), INK, x, 0.3, z)
    .add(new THREE.TorusGeometry(0.42, 0.045, 6, 14, Math.PI / 2), INK, x, 3.95, z - 0.42, 0, -Math.PI / 2)
    .add(cylinder(0.36, 0.2, 0.22, 12), INK, x, 4.18, z - 0.5)
    .add(cylinder(0.1, 0.1, 0.1, 8), "#ffd05a", x, 1.2, z);
  if (random(x * 3) > 0.35) {
    solid.add(box(0.5, 0.04, 0.04), INK, x + 0.25, 2.75, z).add(cylinder(0.2, 0.12, 0.2, 9), "#ef5f43", x + 0.5, 2.3, z);
    for (let i = 0; i < 5; i++) {
      solid.add(
        ball(0.11, 1),
        ["#ff8fa9", "#ffffff", "#7fcdbd"][i % 3],
        x + 0.5 + Math.sin(i * 1.26) * 0.13,
        2.53,
        z + Math.cos(i * 1.26) * 0.13,
      );
    }
  }
  bulbs.add(ball(0.2, 2), "#fff", x, 4.1, z - 0.5);

  const halo = new THREE.Sprite(materials.lightHalo);
  halo.position.set(x, 4.05, z - 0.5);
  halo.scale.setScalar(3.2);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), materials.lightPool);
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(x, 0.13, z - 1);
  scene.add(halo, pool);
};

export const addBench = (batch: Batch, x: number, z: number, turn = 0) => {
  const bench = new Batch();
  for (let i = 0; i < 3; i++) {
    bench
      .add(roundedBox(1.9, 0.07, 0.15, 0.02), "#c9824f", 0, 0.44, -0.2 + i * 0.19)
      .add(roundedBox(1.9, 0.15, 0.06, 0.02), "#c9824f", 0, 0.62 + i * 0.2, -0.32 - i * 0.03);
  }
  for (const side of [-0.75, 0.75]) {
    bench.add(box(0.08, 0.46, 0.5), INK, side, 0, 0).add(box(0.08, 1.12, 0.07), INK, side, 0, -0.38);
  }
  batch.merge(bench, x, 0, z, 0, turn);
};

export const addBicycle = (batch: Batch, x: number, z: number, color = "#ef5f43", turn = 0) => {
  const bicycle = new Batch();
  const addTube = (x1: number, y1: number, x2: number, y2: number) =>
    bicycle.add(
      new THREE.CylinderGeometry(0.035, 0.035, Math.hypot(x2 - x1, y2 - y1), 6),
      color,
      (x1 + x2) / 2,
      (y1 + y2) / 2,
      0,
      0,
      0,
      Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2,
    );
  for (const wheelX of [-0.55, 0.55]) {
    bicycle.add(new THREE.TorusGeometry(0.34, 0.04, 6, 20), INK, wheelX, 0.38, 0);
    for (let i = 0; i < 3; i++) {
      bicycle.add(new THREE.BoxGeometry(0.66, 0.014, 0.014), "#cfc6dc", wheelX, 0.38, 0, 0, 0, i * 1.05);
    }
  }
  addTube(-0.55, 0.38, -0.2, 0.85);
  addTube(-0.2, 0.85, 0.4, 0.88);
  addTube(-0.05, 0.38, 0.4, 0.88);
  addTube(-0.05, 0.38, -0.2, 0.85);
  addTube(-0.55, 0.38, -0.05, 0.38);
  addTube(0.55, 0.38, 0.38, 1.02);
  bicycle
    .add(roundedBox(0.3, 0.08, 0.14, 0.03), INK, -0.24, 0.92, 0)
    .add(box(0.05, 0.05, 0.52), INK, 0.37, 1.02, 0)
    .add(cylinder(0.1, 0.1, 0.04, 12), "#ffd05a", -0.05, 0.36, 0, Math.PI / 2)
    .add(roundedBox(0.26, 0.2, 0.3, 0.04), "#c9824f", 0.62, 0.92, 0);
  batch.merge(bicycle, x, 0, z, 0, turn);
};

export const addBin = (batch: Batch, x: number, z: number) =>
  batch
    .add(cylinder(0.26, 0.22, 0.75, 12), "#3aa6a0", x, 0.08, z)
    .add(cylinder(0.29, 0.29, 0.07, 12), INK, x, 0.82, z)
    .add(cylinder(0.1, 0.1, 0.02, 10), "#fff", x, 0.45, z + 0.24, Math.PI / 2);

export const addPlanter = (batch: Batch, x: number, z: number, width = 1.8) => {
  batch.add(roundedBox(width, 0.5, 0.7, 0.07), "#ef7d63", x, 0, z).add(box(width - 0.18, 0.06, 0.52), "#5a3a30", x, 0.48, z);
  const count = Math.round(width * 4.5);
  for (let i = 0; i < count; i++) {
    const plantX = x - width / 2 + 0.2 + (i * (width - 0.4)) / (count - 1);
    batch.add(ball(0.17 + random(i + x) * 0.08, 1), i % 2 ? "#4fa77a" : "#3f9b6c", plantX, 0.62, z + ((i % 2) - 0.5) * 0.24);
    if (i % 2) batch.add(ball(0.075, 1), ["#ffd05a", "#ff8fa9", "#ffffff"][i % 3], plantX + 0.05, 0.84, z + 0.1);
  }
};

export const addHydrant = (batch: Batch, x: number, z: number) =>
  batch
    .add(cylinder(0.15, 0.17, 0.5, 10), "#ffc927", x, 0, z)
    .add(ball(0.16, 2), "#ffc927", x, 0.52, z)
    .add(cylinder(0.07, 0.07, 0.44, 8), "#f0a800", x, 0.32, z + 0.22, Math.PI / 2)
    .add(cylinder(0.2, 0.2, 0.06, 10), "#f0a800", x, 0, z);
