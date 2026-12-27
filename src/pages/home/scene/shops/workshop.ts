import * as THREE from "three";
import {Batch} from "../batch.ts";
import {ball, box, cylinder, INK, lathe, pane, roundedBox, slab} from "../geometry.ts";
import type {SceneKit, Shop} from "../kit.ts";
import {smoothstep} from "../math.ts";

const createRocket = ({materials}: SceneKit) => {
  const body = new Batch()
    .add(lathe([[0.75, 0], [1, 0.8], [1.12, 2], [1, 3.4], [0.6, 4.7], [0, 5.6]], 30), "#ffffff")
    .add(lathe([[0.83, 3.98], [0.6, 4.72], [0, 5.63]], 30), "#ef5f43")
    .add(cylinder(0.5, 0.72, 0.5, 20), INK, 0, -0.4, 0);
  for (let i = 0; i < 3; i++) {
    const fin = slab([[0.8, 1.7], [1.9, -0.3], [0.8, 0.2]], 0.16);
    fin.translate(0, 0, -0.08);
    body.add(fin, "#ef5f43", 0, 0, 0, 0, i * 2.094 + 0.5);
  }
  body
    .add(new THREE.TorusGeometry(0.46, 0.12, 10, 24), "#5a3f86", 0.62, 2.9, 0.86, 0, 0.62)
    .add(new THREE.CircleGeometry(0.42, 24), "#8fc6ee", 0.64, 2.9, 0.9, 0, 0.62);
  for (let i = 0; i < 12; i++) body.add(ball(0.045, 1), "#b9b3c9", Math.sin(i * 0.5236) * 1.1, 1.4, Math.cos(i * 0.5236) * 1.1);
  body
    .add(new THREE.TorusGeometry(1.1, 0.05, 6, 30), "#ef5f43", 0, 1.6, 0, Math.PI / 2)
    .add(new THREE.TorusGeometry(1.02, 0.05, 6, 30), "#5a68c4", 0, 3.3, 0, Math.PI / 2);

  const rocket = body.toMesh(materials.solid);
  rocket.position.set(5, 1.2, -3);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.6, 2.4, 16), new THREE.MeshBasicMaterial({color: "#ffd05a"}));
  flame.rotation.x = Math.PI;
  flame.position.y = -1.4;
  rocket.add(flame);
  return {rocket, flame};
};

/** The open workshop: open source, with a rocket on the launch pad that takes off as the tour moves on. */
export const createWorkshop = (kit: SceneKit): Shop => {
  const {materials, signs, people} = kit;
  const group = new THREE.Group();
  const solid = new Batch();
  const lit = new Batch();
  const bulbs = new Batch();

  solid.add(roundedBox(8, 4.2, 6.6, 0.16), "#3aa6a0", -2.4, 0, -4.5);
  for (let i = 0; i < 4; i++) solid.add(slab([[0, 0], [2, 0], [0, 1.6]], 6.6), i % 2 ? "#ffffff" : "#d8f1ee", -6.4 + i * 2, 4.2, -7.8);
  solid
    .add(roundedBox(3.6, 2.9, 0.2, 0.05), "#1d4f4c", -2.4, 0, -1.2)
    .add(box(3.7, 0.1, 0.12), "#ffffff", -2.4, 2.95, -1.05)
    .add(box(0.07, 2.4, 0.1), "#1d4f4c", -2.4, 0.3, -1.04);
  lit.add(pane(3, 2.2), "#fff", -2.4, 1.4, -1.08);
  const sign = signs.createSign((labels) => labels.workshop, 5.6, 0.85, "#1d4f4c", "#ffffff");
  sign.position.set(-2.4, 3.6, -1.13);

  /* Launch pad and its tower */
  solid.add(roundedBox(5, 0.4, 5, 0.1), "#6b5b93", 5, 0, -3).add(roundedBox(1.8, 0.14, 0.3, 0.04), "#ef5f43", 6.2, 4.6, -3.4);
  for (let i = 0; i < 6; i++) solid.add(roundedBox(0.9, 0.12, 0.9, 0.03), "#ef5f43", 7.1, 0.4 + i * 1.2, -3.4);
  for (const x of [6.7, 7.5]) solid.add(roundedBox(0.12, 7, 0.12, 0.03), "#ef5f43", x, 0.4, -3.8);
  for (let i = 0; i < 5; i++) solid.add(box(0.08, 1.5, 0.08), "#d9482e", 7.1, 0.5 + i * 1.2, -3.8, 0, 0, i % 2 ? 0.6 : -0.6);
  for (let i = 0; i < 13; i++) solid.add(box(0.38, 0.05, 0.3), i % 2 ? "#ffd05a" : INK, 2.6 + i * 0.4, 0.38, -0.58);
  solid.add(new THREE.TorusGeometry(1.7, 0.05, 6, 30), "#ffd05a", 5, 0.42, -3, Math.PI / 2);

  /* Wrench and hammer on the wall */
  solid
    .add(cylinder(0.07, 0.07, 1.3, 8), "#c9c2d6", -5.4, 1.6, -1.05, 0, 0, 0.5)
    .add(new THREE.TorusGeometry(0.2, 0.08, 6, 14, 4.6), "#c9c2d6", -6.08, 2.85, -1.05, 0, 0, 0.6)
    .add(cylinder(0.06, 0.06, 1.2, 8), "#c9824f", -5.8, 1.5, -1.03, 0, 0, -0.6)
    .add(roundedBox(0.55, 0.26, 0.24, 0.05), "#ef5f43", -5.15, 2.5, -1.03, 0, 0, -0.6);

  /* Barrels and crates */
  for (const [x, color] of [[0.6, "#5a68c4"], [1.35, "#ef5f43"]] as const) {
    solid.add(cylinder(0.34, 0.34, 0.95, 16), color, x, 0, 0.3);
    for (const y of [0.1, 0.45, 0.8]) solid.add(new THREE.TorusGeometry(0.345, 0.03, 6, 18), "#ffffff", x, y, 0.3, Math.PI / 2);
  }
  ["#e0a56b", "#d08f52", "#efc08c"].forEach((color, i) => {
    const x = -7.2 + (i % 2) * 0.95;
    const y = i > 1 ? 0.82 : 0;
    solid.add(roundedBox(0.85, 0.8, 0.8, 0.05), color, x, y, 0.4).add(box(0.87, 0.1, 0.82), "#fff3da", x, y + 0.35, 0.4);
  });

  /* The control desk */
  solid
    .add(roundedBox(1.7, 1, 0.7, 0.08), "#5a3f86", 2.9, 0, 1.1)
    .add(roundedBox(1.7, 0.12, 0.8, 0.04), "#7a5aa4", 2.9, 1, 1.15, 0.35);
  bulbs.add(box(0.6, 0.4, 0.03), "#fff", 2.55, 1.2, 1.2, -0.3);
  ["#ef5f43", "#ffd05a", "#2fe08a", "#ffffff"].forEach((color, i) => {
    solid.add(ball(0.07, 1), color, 3.05 + i * 0.17, 1.16, 1.35);
  });
  people.add(solid, 2.4, 1.65, {shirt: "#ff8b2e", style: "helmet", accessory: "vest", turn: 2.6, leftArm: -1, rightArm: -1});
  people.add(solid, -1, 0.9, {shirt: "#5a68c4", style: "helmet", hat: "#ef5f43", accessory: "vest", holding: "sheet"});
  people.skip();

  const {rocket, flame} = createRocket(kit);
  group.add(solid.toMesh(materials.solid), lit.toMesh(materials.litWindow, false), bulbs.toMesh(materials.bulb, false), sign, rocket);
  return {
    group,
    update: ({time, stop}) => {
      const launch = smoothstep(5.9, 6.5, stop);
      rocket.position.y = 1.2 + launch ** 2 * 22 + Math.sin(time * 2) * 0.05;
      const thrust = 0.01 + launch * 3;
      flame.scale.setScalar(thrust > 1 ? 1 + Math.sin(time * 30) * 0.15 : thrust);
    },
  };
};
