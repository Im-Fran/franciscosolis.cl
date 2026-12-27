import * as THREE from "three";
import {Batch} from "../batch.ts";
import {addPlanter} from "../furniture.ts";
import {ball, box, cylinder, INK, pane, roundedBox} from "../geometry.ts";
import type {SceneKit, Shop} from "../kit.ts";
import {posedFigure, SKIN_TONES} from "../people.ts";
import {createVehicle} from "../vehicles.ts";

const BLACK = "#0d1517";
const TURQUOISE = "#05c1ca";

const createSnowflake = (radius: number) => {
  const flake = new Batch();
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI) / 3;
    flake.add(roundedBox(0.14, 2 * radius, 0.12, 0.05), "#ffffff", Math.sin(angle) * radius, -Math.cos(angle) * radius, 0, 0, 0, angle);
  }
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    for (const side of [-0.8, 0.8]) {
      flake.add(
        roundedBox(0.11, 0.4 * radius, 0.11, 0.04), "#c9fbfd",
        Math.sin(angle) * radius * 0.55, Math.cos(angle) * radius * 0.55, 0,
        0, 0, -angle + side,
      );
    }
  }
  return flake;
};

/** Clima Space: an air-conditioning shop with a giant split unit blowing over the street. */
export const createClimate = ({materials, signs, people}: SceneKit): Shop => {
  const group = new THREE.Group();
  const solid = new Batch();
  const lit = new Batch();

  solid
    .add(roundedBox(11, 4.8, 6.6, 0.18), "#ffffff", 0, 0, -4.4)
    .add(roundedBox(11.4, 0.5, 7.1, 0.12), BLACK, 0, 4.8, -4.4)
    .add(roundedBox(11.1, 0.7, 6.7, 0.08), TURQUOISE, 0, 0, -4.4);

  /* Shop window */
  lit.add(pane(4.6, 2.3), "#fff", -2.6, 2.1, -1.02).add(pane(1.4, 2.2), "#fff", 2.2, 1.55, -0.89);
  solid.add(roundedBox(4.9, 0.16, 0.3, 0.04), BLACK, -2.6, 0.86, -1);
  for (let i = 0; i < 2; i++) {
    solid
      .add(roundedBox(1.9, 0.62, 0.4, 0.14), "#f4fbfc", -3.7 + i * 2.2, 2.2, -0.85)
      .add(roundedBox(1.5, 0.08, 0.06, 0.02), TURQUOISE, -3.7 + i * 2.2, 2.3, -0.62)
      .add(roundedBox(0.5, 0.9, 0.4, 0.1), i ? TURQUOISE : "#e7eff0", -4.4 + i * 3.6, 0.95, -0.8)
      .add(new THREE.TorusGeometry(0.17, 0.03, 6, 16), BLACK, -4.4 + i * 3.6, 1.45, -0.58);
  }
  for (const x of [-4.9, -3.75, -1.45, -0.3]) solid.add(box(0.09, 2.35, 0.08), BLACK, x, 0.96, -0.96);
  solid.add(box(4.7, 0.1, 0.1), BLACK, -2.6, 3.25, -0.95);

  /* Door */
  solid
    .add(roundedBox(1.9, 2.9, 0.18, 0.05), BLACK, 2.2, 0, -1)
    .add(ball(0.07, 1), TURQUOISE, 2.85, 1.35, -0.84)
    .add(box(2.3, 0.1, 0.9), "#c9dfe1", 2.2, 0, -0.6)
    .add(box(0.5, 0.3, 0.03), "#ffffff", 2.2, 2.2, -0.86)
    .add(box(0.36, 0.05, 0.02), TURQUOISE, 2.2, 2.33, -0.84);

  /* Outdoor units, one on the sidewalk and two on the roof */
  const fans = [[4.5, 0, -0.4], [4.4, 5.3, -6], [-4.2, 5.3, -6]].map(([x, y, z]) => {
    solid
      .add(roundedBox(1.9, 1.6, 0.9, 0.1), "#e7eff0", x, y, z)
      .add(new THREE.TorusGeometry(0.56, 0.07, 8, 26), BLACK, x - 0.2, y + 0.8, z + 0.47)
      .add(new THREE.CylinderGeometry(0.54, 0.54, 0.05, 26), "#3b4b4e", x - 0.2, y + 0.8, z + 0.44, Math.PI / 2);
    const blades = new Batch();
    for (let i = 0; i < 4; i++) blades.add(roundedBox(0.2, 0.46, 0.04, 0.015), "#d8f7f8", 0, 0.04, 0, 0, 0, (i * Math.PI) / 2);
    const fan = blades.toMesh(materials.solid, false);
    fan.position.set(x - 0.2, y + 0.8, z + 0.5);
    group.add(fan);
    return fan;
  });
  for (const y of [1.7, 2.1]) solid.add(cylinder(0.05, 0.05, 3, 7), "#e0a56b", 5.62, y, -1.6);
  solid.add(cylinder(0.05, 0.05, 3.4, 7), "#ffffff", 5.62, 0.2, -2);

  /* The giant split unit */
  solid
    .add(roundedBox(8.4, 2.7, 2.5, 0.55), "#ffffff", 0, 5.7, -2.5)
    .add(roundedBox(7.4, 0.5, 0.5, 0.18), "#c9dfe1", 0, 5.85, -1.35)
    .add(roundedBox(7, 0.12, 0.16, 0.04), BLACK, 0, 6.05, -1.06)
    .add(ball(0.07, 1), "#2fe08a", -1.6, 7.35, -1.2)
    .add(ball(0.07, 1), "#ffc21f", -1.35, 7.35, -1.2)
    .add(box(0.9, 0.1, 0.03), TURQUOISE, 2.7, 7.5, -1.22);
  for (const x of [-2.6, 2.6]) solid.add(cylinder(0.14, 0.14, 0.5, 8), BLACK, x, 5.25, -2.6);
  for (let i = 0; i < 13; i++) solid.add(box(0.42, 0.06, 0.05), "#c9dfe1", -3 + i * 0.5, 8.4, -2.9);
  for (const x of [-3.9, 3.9]) solid.add(box(0.04, 1.7, 2), "#d8e6e8", x, 6.2, -2.5);
  const temperature = signs.createSign("24°", 1.7, 0.85, BLACK, "#5ff0f5");
  temperature.position.set(-2.7, 7.55, -1.23);
  const sign = signs.createSign("CLIMA SPACE", 5.4, 1, BLACK, "#ffffff");
  sign.position.set(-1.2, 4.05, -0.86);
  solid.add(roundedBox(5.7, 1.25, 0.2, 0.06), TURQUOISE, -1.2, 3.42, -1);

  const gusts = [-3, -1.8, -0.6, 0.6, 1.8, 3].map((x, k) => {
    const curve = new THREE.CatmullRomCurve3(
      Array.from({length: 14}, (_, i) => new THREE.Vector3(x + Math.sin(i * 0.75 + k) * 0.22, -i * 0.03 - (i / 13) ** 2 * 1.3, i * 0.3)),
    );
    const gust = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 40, 0.19, 8),
      new THREE.MeshBasicMaterial({color: "#9df1f5", transparent: true, opacity: 0}),
    );
    gust.position.y = 6;
    group.add(gust);
    return gust;
  });
  const snowflakes = [[-5.6, 8.6, 0.1, 0.6], [5.4, 8.9, -0.4, 0.75], [-6.7, 5.6, 1, 0.42], [6.6, 6.2, 0.8, 0.45], [1.9, 10, -2, 0.5]].map(
    ([x, y, z, radius]) => {
      const flake = createSnowflake(radius).toMesh(materials.snow, false);
      flake.position.set(x, y, z);
      group.add(flake);
      return {flake, y};
    },
  );

  /* The team, their tools and a technician up the ladder */
  people.add(solid, 3.5, 1.3, {shirt: TURQUOISE, pants: BLACK, style: "cap", hat: TURQUOISE, holding: "phone", accessory: "none"});
  solid
    .add(roundedBox(0.7, 0.42, 0.36, 0.06), "#ef5f43", 4.2, 0, 1.3)
    .add(new THREE.TorusGeometry(0.13, 0.03, 6, 12, Math.PI), BLACK, 4.2, 0.42, 1.3);
  people.add(solid, 0.9, 1.35, {shirt: "#ffd05a", pants: INK, skin: "#c98d68", holding: "sheet"});
  for (const side of [-0.32, 0.32]) solid.add(box(0.07, 4.6, 0.07), "#ffc927", -4.8 + side, 0, -0.1, -0.12);
  for (let i = 0; i < 9; i++) solid.add(box(0.62, 0.06, 0.06), "#f0a800", -4.8, 0.4 + i * 0.48, -0.15 - i * 0.058);
  const technician = posedFigure(
    {shirt: TURQUOISE, pants: BLACK, style: "helmet", hat: "#ffffff", skin: SKIN_TONES[2], accessory: "vest"},
    {leftLeg: -0.5, rightLeg: 0.1, leftArm: -2.5, rightArm: -2.1},
  );
  solid.merge(technician, -4.8, 2.5, 0.12, 0, Math.PI);
  for (const x of [-5.9, -3.7]) {
    solid
      .add(new THREE.ConeGeometry(0.2, 0.62, 12), "#ff6a13", x, 0.33, 1)
      .add(box(0.46, 0.05, 0.46), "#ff6a13", x, 0, 1)
      .add(cylinder(0.13, 0.15, 0.1, 12), "#ffffff", x, 0.3, 1);
  }
  for (const [x, z, color] of [[5.4, 0.9, "#8fc6ee"], [5.9, 0.7, "#ff8fa9"]] as const) {
    solid.add(cylinder(0.2, 0.2, 0.85, 14), color, x, 0, z).add(cylinder(0.07, 0.12, 0.2, 8), BLACK, x, 0.85, z);
  }
  addPlanter(solid, 7.6, 0.6, 1.7);

  const van = createVehicle("van", TURQUOISE, materials);
  van.beam.visible = false;
  van.group.position.set(-8.6, 0, 0.9);

  group.add(van.group, solid.toMesh(materials.solid), lit.toMesh(materials.litWindow, false), temperature, sign);
  return {
    group,
    update: ({time, motion}) => {
      for (const fan of fans) fan.rotation.z = -time * 7;
      gusts.forEach((gust, k) => {
        const u = motion === "full" ? (time * 0.55 + k * 0.37) % 1 : 0.4;
        gust.position.z = -1.1 + u * 1.5;
        gust.scale.setScalar(0.55 + u * 0.6);
        gust.material.opacity = Math.sin(u * Math.PI) * 0.55;
      });
      snowflakes.forEach(({flake, y}, k) => {
        flake.position.y = y + Math.sin(time * 0.8 + k * 2) * 0.4;
        flake.rotation.set(0, Math.sin(time * 0.5 + k) * 0.5 + 0.4, time * 0.35 + k);
      });
    },
  };
};
