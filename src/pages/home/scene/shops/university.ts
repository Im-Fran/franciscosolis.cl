import * as THREE from "three";
import {addPigeon} from "../animals.ts";
import {Batch} from "../batch.ts";
import {addPlanter} from "../furniture.ts";
import {ball, box, cylinder, extrudeProfile, INK, pane, roundedBox, slab} from "../geometry.ts";
import type {SceneKit, Shop} from "../kit.ts";
import {HAIR_COLORS, posedFigure, SKIN_TONES} from "../people.ts";

/** The student ID screen of the app, on a giant phone. The code on it is a pattern, not a real QR. */
const paintPhone = (context: CanvasRenderingContext2D) => {
  const card = (color: string, x: number, y: number, width: number, height: number, radius: number) => {
    context.fillStyle = color;
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
    context.fill();
  };
  context.fillStyle = "#f7f9fd";
  context.fillRect(0, 0, 270, 510);
  card("#2b74cf", 20, 40, 230, 320, 24);
  context.fillStyle = "#ffd9b8";
  context.beginPath();
  context.arc(135, 120, 42, 0, 7);
  context.fill();
  context.fillStyle = "#fff";
  context.beginPath();
  context.ellipse(135, 205, 70, 34, 0, Math.PI, 0);
  context.fill();
  context.fillRect(85, 230, 100, 100);
  context.fillStyle = "#0c2547";
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) if ((i * 7 + j * 5 + i * j) % 3 < 1.2) context.fillRect(90 + i * 10, 235 + j * 10, 10, 10);
  }
  card("#ffc44d", 20, 384, 108, 96, 18);
  card("#dce8f8", 142, 384, 108, 96, 18);
};

/** Mi UTEM: a university building with a phone as tall as its columns. */
export const createUniversity = ({materials, signs, people}: SceneKit): Shop => {
  const group = new THREE.Group();
  const solid = new Batch();
  const lit = new Batch();

  for (let i = 0; i < 4; i++) solid.add(roundedBox(14 - i * 0.5, 0.32, 9 - i * 0.7, 0.05), "#ffffff", 0, i * 0.3, -3.6);
  solid
    .add(roundedBox(12, 5.4, 6, 0.12), "#8fb8f0", 0, 1.2, -4.6)
    .add(roundedBox(13, 0.7, 7.6, 0.1), "#ffffff", 0, 6.5, -4)
    .add(slab([[-6.5, 0], [0, 2.5], [6.5, 0]], 6.8), "#2566b8", 0, 7.2, -7.3)
    .add(roundedBox(1.9, 3.4, 0.2, 0.05), "#1c3f73", 0, 1.2, -1.6);

  /* Columns, with their capitals and flutes */
  for (let i = 0; i < 6; i++) {
    const x = -5 + i * 2;
    solid
      .add(cylinder(0.34, 0.4, 5.3, 16), "#ffffff", x, 1.2, -0.9)
      .add(roundedBox(0.95, 0.2, 0.95, 0.05), "#dfe6f5", x, 1.2, -0.9)
      .add(roundedBox(0.95, 0.22, 0.95, 0.05), "#dfe6f5", x, 6.3, -0.9);
    for (let k = 0; k < 5; k++) {
      const angle = (k - 2) * 0.5;
      solid.add(box(0.05, 4.6, 0.05), "#d3dcf0", x + Math.sin(angle) * 0.37, 1.5, -0.9 + Math.cos(angle) * 0.37);
    }
  }
  for (const x of [-4, -2, 2, 4]) {
    lit.add(pane(1.1, 2.4), "#fff", x, 3.6, -1.57);
    solid
      .add(box(1.3, 0.1, 0.1), "#fff", x, 4.85, -1.55)
      .add(box(1.3, 0.12, 0.16), "#fff", x, 2.28, -1.52)
      .add(box(0.06, 2.4, 0.05), "#fff", x, 2.4, -1.53)
      .add(box(1.1, 0.05, 0.05), "#fff", x, 3.5, -1.53);
  }
  solid
    .add(box(0.05, 3.2, 0.04), "#8fb8f0", 0, 1.3, -1.48)
    .add(ball(0.07, 1), "#ffd05a", 0.18, 2.7, -1.45)
    .add(ball(0.07, 1), "#ffd05a", -0.18, 2.7, -1.45)
    .add(box(2.3, 0.16, 0.3), "#ffffff", 0, 4.62, -1.5);

  /* The clock */
  solid
    .add(cylinder(0.82, 0.82, 0.14, 30), "#ffffff", 0, 8.2, -0.55, Math.PI / 2)
    .add(cylinder(0.7, 0.7, 0.05, 30), "#fff1d6", 0, 8.2, -0.4, Math.PI / 2)
    .add(box(0.07, 0.5, 0.04), INK, 0, 8.2, -0.33)
    .add(box(0.06, 0.36, 0.04), INK, 0, 8.2, -0.33, 0, 0, -1.9);
  for (let i = 0; i < 12; i++) {
    solid.add(box(0.05, 0.09, 0.03), INK, Math.sin(i * 0.5236) * 0.58, 8.16 + Math.cos(i * 0.5236) * 0.58, -0.34);
  }

  /* Flags and handrails */
  for (const [x, color] of [[-5.6, "#ef5f43"], [5.6, "#ffd05a"]] as const) {
    solid
      .add(cylinder(0.06, 0.06, 3.4, 8), INK, x, 7.2, -1)
      .add(extrudeProfile([[0, 0], [1.7, -0.15], [1.4, -0.5], [1.7, -0.9], [0, -1]], 0.05, 0.01), color, x, 10.4, -1);
  }
  for (const x of [-6.1, 6.1]) {
    for (let i = 0; i < 4; i++) solid.add(cylinder(0.04, 0.04, 0.9, 6), INK, x, 1 - i * 0.28, -0.4 + i * 0.36);
    solid.add(box(0.07, 0.07, 1.7), INK, x, 1.4, 0.2, 0.62);
  }

  /* The phone */
  solid.add(roundedBox(3, 5.6, 0.5, 0.24), "#1b2744", 8.6, 0, 1).add(roundedBox(3.6, 0.25, 1.2, 0.08), "#ffffff", 8.6, 0, 1);
  const phone = new THREE.Mesh(pane(2.6, 4.95), signs.createPanel(270, 510, paintPhone));
  phone.position.set(8.6, 2.8, 1.27);
  solid
    .add(box(0.9, 0.06, 0.06), "#8fb8f0", 8.6, 5.35, 1.28)
    .add(cylinder(0.05, 0.05, 0.03, 10), "#8fb8f0", 9.3, 5.35, 1.27, Math.PI / 2);
  const sign = signs.createSign("MI UTEM", 5, 0.62, "#ffffff", "#1c3f73");
  sign.position.set(0, 6.86, -0.18);

  /* Students: four standing, two sitting on the steps with a laptop */
  people.add(solid, -3, 1.4, {shirt: "#ef5f43", accessory: "backpack"});
  people.add(solid, -2, 1.2, {shirt: "#ffd05a", accessory: "backpack"});
  people.add(solid, 3.2, 1.3, {shirt: "#5a3f86", accessory: "bag"});
  people.add(solid, 6.2, 1.1, {shirt: "#3aa6a0", accessory: "bag", holding: "phone"});
  (["long", "bun"] as const).forEach((style, k) => {
    const student = posedFigure(
      {shirt: k ? "#ff8fa9" : "#3aa6a0", pants: "#4d5f9b", skin: SKIN_TONES[k + 1], hair: HAIR_COLORS[k + 1], style},
      {leftLeg: -1.45, rightLeg: -1.45, leftArm: -0.9, rightArm: -0.9, hips: {y: 0.72, z: 0.05}},
    );
    solid
      .merge(student, -4.6 + k, 0.1, 0.35)
      .add(roundedBox(0.5, 0.05, 0.36, 0.02), k ? "#ffd05a" : "#ef5f43", -4.6 + k, 0.92, 0.95, 0.3);
  });
  for (const x of [-7.6, -8.9]) addPlanter(solid, x, 0.4, 1.1);
  ["#ef5f43", "#ffd05a", "#5a68c4", "#3aa6a0"].forEach((color, i) => {
    solid.add(roundedBox(0.62, 0.13, 0.44, 0.02), color, 4.6, 0.34 + i * 0.13, 0.35, 0, i * 0.3);
  });
  for (let i = 0; i < 3; i++) addPigeon(solid, 1.2 + i * 0.7, 0.9, 0.1, i * 2);

  group.add(solid.toMesh(materials.solid), lit.toMesh(materials.litWindow, false), phone, sign);
  return {group};
};
