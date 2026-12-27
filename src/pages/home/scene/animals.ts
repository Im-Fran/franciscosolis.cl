import * as THREE from "three";
import {Batch} from "./batch.ts";
import {ball, box, cylinder, INK, roundedBox} from "./geometry.ts";

export const addDog = (batch: Batch, x: number, z: number, color = "#a8652e", turn = 0, scale = 1) => {
  const dog = new Batch()
    .add(new THREE.CapsuleGeometry(0.17, 0.42, 5, 12), color, 0, 0.42, 0, 0, 0, Math.PI / 2)
    .add(ball(0.19, 2), color, 0.42, 0.66, 0)
    .add(roundedBox(0.2, 0.13, 0.16, 0.05), "#fff1e0", 0.6, 0.54, 0)
    .add(ball(0.04, 1), INK, 0.71, 0.64, 0)
    .add(new THREE.CapsuleGeometry(0.04, 0.22, 4, 6), color, -0.42, 0.62, 0, 0, 0, 0.7)
    .add(new THREE.TorusGeometry(0.15, 0.03, 6, 14), "#ef5f43", 0.3, 0.56, 0, 0, Math.PI / 2, 0.3);
  for (const side of [-1, 1]) {
    dog
      .add(roundedBox(0.06, 0.2, 0.12, 0.03), "#5a3322", 0.38, 0.68, side * 0.16)
      .add(ball(0.026, 1), INK, 0.56, 0.72, side * 0.09);
    for (const legX of [-0.24, 0.24]) dog.add(cylinder(0.05, 0.055, 0.3, 7), color, legX, 0, side * 0.1);
  }
  batch.merge(dog, x, 0, z, 0, turn, 0, scale);
};

export const addCat = (batch: Batch, x: number, y: number, z: number, color = "#3a2a4a") => {
  batch
    .add(new THREE.CapsuleGeometry(0.13, 0.2, 4, 10), color, x, y + 0.24, z)
    .add(ball(0.14, 2), color, x, y + 0.54, z + 0.03)
    .add(new THREE.CapsuleGeometry(0.03, 0.4, 4, 6), color, x + 0.2, y + 0.12, z, 0, 0, 1.2);
  for (const side of [-1, 1]) {
    batch
      .add(new THREE.ConeGeometry(0.05, 0.11, 4), color, x + side * 0.08, y + 0.7, z + 0.03)
      .add(ball(0.022, 1), "#ffd05a", x + side * 0.055, y + 0.56, z + 0.16);
  }
};

export const addPigeon = (batch: Batch, x: number, y: number, z: number, turn = 0) => {
  const pigeon = new Batch()
    .add(new THREE.CapsuleGeometry(0.09, 0.14, 4, 8), "#9a94b8", 0, 0.17, 0, 0, 0, 1.2)
    .add(ball(0.075, 1), "#7d779f", 0.15, 0.31, 0)
    .add(new THREE.ConeGeometry(0.025, 0.08, 5), "#ffb02e", 0.24, 0.3, 0, 0, 0, -1.57)
    .add(box(0.16, 0.02, 0.1), "#7d779f", -0.2, 0.16, 0)
    .add(box(0.02, 0.1, 0.02), "#ef7d63", 0.02, 0, 0.03)
    .add(box(0.02, 0.1, 0.02), "#ef7d63", 0.02, 0, -0.03);
  batch.merge(pigeon, x, y, z, 0, turn);
};
