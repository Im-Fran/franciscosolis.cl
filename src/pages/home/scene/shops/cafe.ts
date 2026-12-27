import * as THREE from "three";
import {addCat} from "../animals.ts";
import {Batch} from "../batch.ts";
import {ball, box, cylinder, INK, lathe, pane, roundedBox} from "../geometry.ts";
import type {SceneKit, Shop} from "../kit.ts";

/** Taschino: a coffee shop with a giant cup on the roof. */
export const createCafe = ({materials, signs, people}: SceneKit): Shop => {
  const group = new THREE.Group();
  const solid = new Batch();
  const lit = new Batch();

  solid.add(roundedBox(9.5, 4.4, 7, 0.2), "#fff8ec", 0, 0, -4).add(roundedBox(9.9, 0.5, 7.4, 0.12), "#ef5f43", 0, 4.4, -4);
  for (let i = 0; i < 9; i++) {
    solid.add(roundedBox(1.02, 0.14, 2, 0.04), i % 2 ? "#ffffff" : "#ef5f43", -4.08 + i * 1.02, 3.05, 0.35, 0.32);
  }
  lit
    .add(pane(5, 1.9), "#fff", -1.6, 1.55, -0.47)
    .add(pane(1, 1.3), "#fff", 2.9, 1.5, -0.35)
    .add(pane(4.4, 1.8), "#fff", 4.78, 1.7, -4, 0, Math.PI / 2);
  solid.add(roundedBox(1.5, 2.5, 0.16, 0.05), "#5a2b18", 2.9, 0, -0.45);

  /* The cup and its saucer */
  solid
    .add(cylinder(2.5, 2.5, 0.22, 36), "#ffffff", -0.4, 4.9, -4.2)
    .add(lathe([[0, 0], [0.9, 0], [1.3, 0.5], [1.62, 1.4], [1.7, 2.3], [1.56, 2.3], [1.5, 1.95], [0, 1.95]], 36), "#ffffff", -0.4, 5.1, -4.2)
    .add(cylinder(1.47, 1.47, 0.06, 30), "#6a3520", -0.4, 7.05, -4.2)
    .add(new THREE.TorusGeometry(0.66, 0.2, 10, 24), "#ffffff", 1.55, 6.35, -4.2)
    .add(box(0.1, 0.05, 1.3), "#c9c2d6", -2.3, 5.18, -3.1, 0, 0.5)
    .add(ball(0.2, 2), "#c9c2d6", -1.95, 5.2, -2.5)
    .add(roundedBox(0.42, 0.36, 0.42, 0.05), "#fff", 1.1, 5.12, -2.6, 0, 0.4)
    .add(roundedBox(0.38, 0.34, 0.38, 0.05), "#fff", 0.75, 5.12, -2.3, 0, -0.3);

  /* Tables outside, with two chairs, a coffee and something sweet each */
  for (const x of [-3.4, 0]) {
    solid
      .add(cylinder(0.7, 0.7, 0.1, 24), "#ffd05a", x, 1, 1.2)
      .add(cylinder(0.07, 0.07, 1, 8), INK, x, 0, 1.2)
      .add(cylinder(0.35, 0.35, 0.05, 16), INK, x, 0, 1.2)
      .add(cylinder(0.12, 0.09, 0.18, 10), "#ffffff", x + 0.2, 1.1, 1.2)
      .add(cylinder(0.19, 0.19, 0.03, 14), "#fff", x + 0.2, 1.09, 1.2)
      .add(new THREE.TorusGeometry(0.09, 0.05, 6, 10, 4), "#d99a5b", x - 0.25, 1.14, 1.35, 1.57);
    for (const side of [-1, 1]) {
      solid
        .add(cylinder(0.34, 0.34, 0.1, 14), "#5a3f86", x + side, 0.55, 1.2)
        .add(cylinder(0.05, 0.05, 0.55, 6), INK, x + side, 0, 1.2)
        .add(new THREE.TorusGeometry(0.3, 0.04, 6, 14, Math.PI), "#5a3f86", x + side * 1.2, 0.72, 1.2, 0, Math.PI / 2);
    }
  }
  solid
    .add(cylinder(0.05, 0.05, 2.5, 8), "#fff", -3.4, 0, 1.2)
    .add(new THREE.ConeGeometry(1.25, 0.55, 8), "#ef5f43", -3.4, 2.65, 1.2)
    .add(new THREE.ConeGeometry(0.75, 0.36, 8), "#fff", -3.4, 2.79, 1.2)
    .add(ball(0.09, 1), "#ffd05a", -3.4, 3, 1.2);

  const sign = signs.createSign("TASCHINO", 6, 1.05, "#5a2b18", "#ffe6c9");
  sign.position.set(0, 5.45, -0.35);
  solid.add(roundedBox(6.3, 1.3, 0.2, 0.06), "#5a2b18", 0, 4.82, -0.48);

  /* Shop window, with its pastries */
  for (const x of [-3.27, -1.6, 0.07]) solid.add(box(0.08, 1.9, 0.08), "#5a2b18", x, 0.6, -0.44);
  solid
    .add(box(5.2, 0.1, 0.1), "#5a2b18", -1.6, 2.45, -0.42)
    .add(box(5.3, 0.16, 0.4), "#5a2b18", -1.6, 0.48, -0.3)
    .add(box(5, 0.07, 0.3), "#e8b98c", -1.6, 1.05, -0.4);
  for (let i = 0; i < 8; i++) {
    solid.add(new THREE.TorusGeometry(0.13, 0.06, 6, 10, 4), i % 3 === 1 ? "#ff8fa9" : "#d99a5b", -3.7 + i * 0.6, 1.18, -0.36, Math.PI / 2);
  }

  /* Door, its two plants and the chalkboard */
  solid.add(ball(0.07, 1), "#ffd05a", 3.45, 1.2, -0.32).add(box(1.9, 0.12, 0.8), "#e4d3b0", 2.9, 0, -0.1);
  for (const x of [1.75, 4.1]) {
    solid.add(cylinder(0.28, 0.2, 0.5, 12), "#ef5f43", x, 0, 0.05);
    for (let i = 0; i < 5; i++) {
      solid.add(
        ball(0.24, 1),
        i % 2 ? "#4fa77a" : "#3f9b6c",
        x + Math.sin(i * 2) * 0.13, 0.62 + i * 0.17, 0.05 + Math.cos(i * 2) * 0.13,
      );
    }
  }
  solid
    .add(box(0.9, 1.15, 0.05), "#2f2438", 4.4, 0.05, 1.25, -0.2, -0.2)
    .add(box(1, 0.07, 0.07), "#c9824f", 4.4, 1.15, 1.02, 0, -0.2);
  for (let i = 0; i < 4; i++) {
    solid.add(box(0.55 - (i % 2) * 0.15, 0.05, 0.02), i ? "#fff" : "#ffd05a", 4.38, 0.92 - i * 0.2, 1.12 + i * 0.045, -0.2, -0.2);
  }

  /* String lights and the side window */
  for (let i = 0; i < 14; i++) lit.add(ball(0.085, 1), "#fff", -4.6 + i * 0.71, 5.05 - Math.abs(Math.sin(i * 0.9)) * 0.22, -0.16);
  solid.add(box(1.9, 1.5, 0.06), "#5a2b18", 4.8, 1, -2.2, 0, Math.PI / 2).add(box(0.06, 0.36, 7.42), "#d9482e", 4.96, 4.46, -4);

  addCat(solid, -4.4, 0, 0.5, INK);
  people.add(solid, -1.7, 1.3, {shirt: "#ffffff", accessory: "apron", holding: "tray", style: "short", turn: -0.5});

  const steamMaterial = new THREE.MeshLambertMaterial({color: "#fff", transparent: true, opacity: 0.85});
  const steam = [0, 1, 2].map(() => new THREE.Mesh(ball(0.42, 2), steamMaterial));
  group.add(solid.toMesh(materials.solid), lit.toMesh(materials.litWindow, false), sign, ...steam);

  return {
    group,
    update: ({time}) => {
      steam.forEach((puff, k) => {
        const t = (time * 0.35 + k / 3) % 1;
        puff.position.set(-0.4 + Math.sin(t * 6 + k) * 0.4, 7.5 + t * 3, -4.2);
        puff.scale.setScalar(Math.sin(t * Math.PI) * 1.2 + 0.01);
      });
    },
  };
};
