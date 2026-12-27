import * as THREE from "three";
import {addCat, addDog, addPigeon} from "../animals.ts";
import {Batch} from "../batch.ts";
import {addBench, addPlanter} from "../furniture.ts";
import {ball, box, cylinder, INK, roundedBox} from "../geometry.ts";
import type {SceneKit, Shop} from "../kit.ts";
import {lerp} from "../math.ts";
import {addTree} from "../trees.ts";

const TABLE_Z = -3.6;

/** Francisco (left) and whoever came to talk, larger than the rest and sitting down. */
const addSitters = (solid: Batch) => {
  for (const side of [-1, 1]) {
    const isFrancisco = side < 0;
    const x = side * 2.3;
    const shirt = isFrancisco ? "#1f1a28" : "#ef5f43";
    solid
      .add(roundedBox(1, 0.14, 1, 0.05), "#5a3f86", x, 0.8, TABLE_Z)
      .add(roundedBox(0.14, 1.3, 1, 0.05), "#5a3f86", x + side * 0.5, 0.8, TABLE_Z);
    for (const dx of [-0.35, 0.35]) {
      for (const dz of [-0.35, 0.35]) solid.add(cylinder(0.05, 0.05, 0.8, 6), INK, x + dx, 0, TABLE_Z + dz);
    }
    solid
      .add(cylinder(0.34, 0.42, 1.05, 16), shirt, x, 0.94, TABLE_Z)
      .add(ball(0.38, 2), isFrancisco ? "#e0ab88" : "#c98d68", x, 2.32, TABLE_Z)
      .add(new THREE.CapsuleGeometry(0.17, 0.7, 4, 10), isFrancisco ? "#4d5f9b" : INK, x - side * 0.45, 1.05, -3.35, 0, 0, Math.PI / 2)
      .add(new THREE.CapsuleGeometry(0.12, 0.55, 4, 10), shirt, x - side * 0.55, 1.6, -3.25, 0, 0, (Math.PI / 2.3) * side);
    if (isFrancisco) {
      for (const [dx, y, dz] of [[0, 0.3, 0], [0.25, 0.24, 0.12], [-0.25, 0.22, 0], [0.05, 0.26, 0.25], [0.05, 0.2, -0.28], [-0.16, 0.3, 0.2]]) {
        solid.add(ball(0.2, 2), "#1a1320", x + dx, 2.4 + y, TABLE_Z + dz);
      }
    } else {
      solid
        .add(new THREE.SphereGeometry(0.41, 16, 10, 0, 7, 0, 1.6), "#6a3520", x + 0.03, 2.36, -3.62)
        .add(ball(0.2, 2), "#6a3520", x + 0.42, 2.5, -3.7);
    }
  }
};

const addTable = (solid: Batch, bulbs: Batch) => {
  solid
    .add(cylinder(1.3, 1.3, 0.14, 28), "#ffffff", 0, 1.25, TABLE_Z)
    .add(cylinder(0.1, 0.1, 1.25, 8), INK, 0, 0, TABLE_Z)
    .add(cylinder(0.6, 0.6, 0.08, 20), INK, 0, 0.17, TABLE_Z)
    .add(roundedBox(0.62, 0.04, 0.44, 0.02), "#3a2a4a", 0, 1.4, -3.75)
    .add(box(0.6, 0.42, 0.03), "#3a2a4a", 0, 1.42, -3.98, -0.25);
  bulbs.add(box(0.52, 0.34, 0.01), "#fff", 0, 1.46, -3.95, -0.25);
  for (const side of [-1, 1]) {
    solid
      .add(cylinder(0.24, 0.18, 0.32, 14), "#ef5f43", side * 0.6, 1.39, -3.4)
      .add(cylinder(0.2, 0.2, 0.02, 14), "#5a2b18", side * 0.6, 1.7, -3.4)
      .add(cylinder(0.34, 0.34, 0.03, 18), "#ffffff", side * 0.6, 1.385, -3.4)
      .add(new THREE.TorusGeometry(0.13, 0.05, 6, 12, 4), "#d99a5b", side * 0.95, 1.42, -3.75, 1.57);
  }
};

/** A cart selling mote con huesillo, a Chilean summer drink. The name is not translated. */
const addCart = ({signs, people}: SceneKit, solid: Batch) => {
  const x = -6.4;
  const z = 0.1;
  solid.add(roundedBox(2.4, 1.05, 1.2, 0.1), "#ef5f43", x, 0.55, z).add(box(2.5, 0.1, 1.3), "#fff3da", x, 1.6, z);
  for (const dx of [-1.05, 1.05]) for (const dz of [-0.5, 0.5]) solid.add(cylinder(0.04, 0.04, 1.5, 6), INK, x + dx, 1.65, z + dz);
  for (let i = 0; i < 7; i++) solid.add(box(0.4, 0.09, 1.7), i % 2 ? "#ffffff" : "#ef5f43", x - 1.2 + i * 0.4, 3.1, z);
  for (const dx of [-0.75, 0.75]) {
    solid
      .add(new THREE.TorusGeometry(0.42, 0.06, 6, 22), INK, x + dx, 0.46, z + 0.64)
      .add(box(0.05, 0.8, 0.04), "#ffd05a", x + dx, 0.06, z + 0.64)
      .add(box(0.05, 0.8, 0.04), "#ffd05a", x + dx, 0.46, z + 0.64, 0, 0, 1.57);
  }
  for (let i = 0; i < 4; i++) {
    solid
      .add(cylinder(0.15, 0.12, 0.42, 12), "#e8973a", x - 0.8 + i * 0.42, 1.7, z + 0.3)
      .add(ball(0.09, 1), "#b85a1c", x - 0.8 + i * 0.42, 1.84, z + 0.3);
  }
  solid.add(cylinder(0.32, 0.32, 0.6, 16), "#f2dca8", x + 0.8, 1.7, z - 0.1);
  people.add(solid, x + 0.2, z - 1.1, {shirt: "#ffffff", style: "cap", hat: "#ef5f43", accessory: "apron", turn: 0});
  people.add(solid, x + 2.1, z + 0.4, {shirt: "#5a68c4", pants: "#4d5f9b", turn: -1.9, holding: "coffee"});

  const sign = signs.createSign("MOTE CON HUESILLO", 2.2, 0.4, "#fff3da", "#d9482e");
  sign.position.set(x, 1.12, z + 0.63);
  return sign;
};

/** The plaza where the tour ends: a table for two under the string lights. */
export const createPlaza = (kit: SceneKit): Shop => {
  const {materials, people} = kit;
  const group = new THREE.Group();
  const solid = new Batch();
  const lit = new Batch();
  const bulbs = new Batch();

  solid.add(cylinder(9, 9, 0.14, 48), "#ffdf94", 0, 0, -4.4).add(cylinder(5.4, 5.4, 0.17, 48), "#fff3da", 0, 0, -4.4);
  for (let k = 1; k < 5; k++) solid.add(new THREE.TorusGeometry(k * 1.32, 0.035, 4, 60), "#ecd3a0", 0, 0.18, -4.4, Math.PI / 2);
  for (let i = 0; i < 16; i++) {
    const angle = i * 0.3927;
    solid.add(box(0.05, 0.02, 3.4), "#f0cd80", Math.sin(angle) * 7.2, 0.14, -4.4 + Math.cos(angle) * 7.2, 0, angle);
  }
  for (const [x, z, size] of [[-6.4, -7.6, 1.25], [6.8, -8, 1.6], [-8.6, -1.5, 1.1], [8.8, -2.6, 1.2], [0, -12, 1.4]]) addTree(solid, x, z, size);

  addTable(solid, bulbs);
  addSitters(solid);

  /* Four poles and the lights strung between them */
  const poles = [[-6.4, -8.6], [6.4, -8.6], [6.8, 0.4], [-6.8, 0.4]];
  poles.forEach(([x, z], i) => {
    solid.add(cylinder(0.09, 0.12, 5.4, 8), INK, x, 0, z);
    const [nextX, nextZ] = poles[(i + 1) % 4];
    for (let k = 1; k < 11; k++) {
      const t = k / 11;
      lit.add(ball(0.17, 1), "#fff", lerp(x, nextX, t), 5.3 - Math.sin(t * Math.PI) * 1.1, lerp(z, nextZ, t));
    }
  });

  addBench(solid, -5.2, -6.6, 0.7);
  addBench(solid, 5.3, -6.4, -0.75);
  for (const x of [-3.4, 3.4]) addPlanter(solid, x, -8.6, 2.2);
  const cartSign = addCart(kit, solid);
  addDog(solid, 1.6, -1.7, "#c9824f", 2.6);
  addCat(solid, 6.9, 0, -2, "#ffffff");
  for (let i = 0; i < 5; i++) addPigeon(solid, 3.4 + i * 0.55, 0.15, -1.5 + (i % 2) * 0.6, i * 1.7);

  /* Somebody playing the guitar */
  people.add(solid, 4.6, -3.4, {shirt: "#8a4270", style: "cap", hat: INK, turn: -0.5, leftArm: -0.9, rightArm: -0.7, accessory: "none"});
  solid
    .add(new THREE.CylinderGeometry(0.27, 0.27, 0.13, 18), "#d08f52", 4.42, 0.98, -3.02, Math.PI / 2, 0, 0.5)
    .add(new THREE.CylinderGeometry(0.2, 0.2, 0.13, 18), "#d08f52", 4.68, 1.12, -3.05, Math.PI / 2, 0, 0.5)
    .add(box(0.8, 0.07, 0.05), "#6e4a3c", 5.05, 1.28, -3.08, 0, 0, 0.5)
    .add(cylinder(0.08, 0.08, 0.02, 12), "#3a1a10", 4.5, 1.02, -2.94, Math.PI / 2);

  group.add(solid.toMesh(materials.solid), lit.toMesh(materials.litWindow, false), bulbs.toMesh(materials.bulb, false), cartSign);
  return {group};
};
