import * as THREE from "three";
import {addCat, addPigeon} from "./animals.ts";
import {ball, box, cylinder, INK, pane, roundedBox} from "./geometry.ts";
import type {SceneKit} from "./kit.ts";
import {random} from "./math.ts";
import type {Zone} from "./zones.ts";

const WALLS = ["#f7a072", "#8fc6ee", "#fff1dc", "#ef7d63", "#b7a3ea", "#7fcdbd"];
const TRIM = ["#d97f52", "#6ba7d3", "#ecd6b4", "#cc5d45", "#957fce", "#5cad9c"];
const DOORS = ["#5a3f86", "#8a4270", "#2f6f6a", "#7a4b3a"];

/** Depth of the row of houses, and of their front walls. */
const Z = -11.4;
const FRONT = -8.88;

/** `index` seeds everything that varies from one house to the next. */
type House = {zone: Zone; index: number; x: number; height: number; trim: string};

const addGroundFloor = ({zone, index, x}: House) => {
  const {solid, litWindows, darkWindows} = zone;
  if (index % 3 === 0) {
    /* A small shop, with its awning and a few goods on the sill. */
    litWindows.add(pane(3, 1.3), "#fff", x - 1.4, 1.4, FRONT + 0.01);
    solid.add(box(3.2, 0.1, 0.2), "#ffffff", x - 1.4, 0.66, FRONT + 0.05);
    for (let k = 0; k < 6; k++) {
      solid.add(box(0.56, 0.06, 0.95), k % 2 ? "#ffffff" : "#ef5f43", x - 2.8 + k * 0.56, 2.05, FRONT + 0.4, 0.38);
    }
    for (let k = 0; k < 4; k++) {
      solid.add(ball(0.13, 1), ["#ffd05a", "#ef5f43", "#4fa77a"][k % 3], x - 2.4 + k * 0.62, 0.92, FRONT + 0.12);
    }
  } else {
    (random(index) > 0.5 ? litWindows : darkWindows).add(pane(1, 1.1), "#fff", x - 2, 1.55, FRONT + 0.05);
    solid
      .add(box(1.2, 1.3, 0.06), "#ffffff", x - 2, 0.9, FRONT - 0.01)
      .add(box(1.4, 0.1, 0.24), "#ffffff", x - 2, 0.84, FRONT + 0.08);
  }
  solid
    .add(box(1.4, 2.15, 0.08), "#ffffff", x + 1.5, 0, FRONT)
    .add(roundedBox(1.1, 1.95, 0.1, 0.03), DOORS[index % 4], x + 1.5, 0.05, FRONT + 0.04)
    .add(box(0.7, 0.5, 0.04), "#ffe9b8", x + 1.5, 1.25, FRONT + 0.11)
    .add(ball(0.06, 1), "#ffd05a", x + 1.85, 1, FRONT + 0.14)
    .add(box(1.7, 0.14, 0.6), "#e4d3b0", x + 1.5, 0, FRONT + 0.35)
    .add(box(0.05, 0.24, 0.05), INK, x + 2.5, 1.6, FRONT + 0.06);
  litWindows.add(ball(0.1, 1), "#fff", x + 2.5, 1.95, FRONT + 0.1);
};

const addBalcony = ({zone: {solid}, x}: House, y: number) => {
  solid.add(box(6, 0.12, 0.95), "#ffffff", x, y - 0.12, FRONT + 0.48).add(box(6, 0.06, 0.06), INK, x, y + 0.6, FRONT + 0.93);
  for (let q = 0; q < 21; q++) solid.add(box(0.035, 0.6, 0.035), INK, x - 3 + q * 0.3, y, FRONT + 0.93);
  solid
    .add(cylinder(0.17, 0.12, 0.3, 8), "#ef5f43", x + 2.6, y, FRONT + 0.6)
    .add(ball(0.25, 1), "#4fa77a", x + 2.6, y + 0.45, FRONT + 0.6);
};

const addUpperFloor = (house: House, floor: number) => {
  const {zone: {solid, litWindows, darkWindows}, index, x, trim} = house;
  const y = 2.55 + floor * 1.9;
  solid.add(box(7.1, 0.09, 5.1), trim, x, y - 0.24, Z);
  for (const offset of [-2, 0, 2]) {
    const seed = index * 7 + floor * 3 + offset;
    const windowX = x + offset;
    (random(seed) > 0.42 ? litWindows : darkWindows).add(pane(0.95, 1.05), "#fff", windowX, y + 0.68, FRONT + 0.05);
    solid
      .add(box(1.17, 1.27, 0.06), "#ffffff", windowX, y + 0.05, FRONT - 0.01)
      .add(box(0.05, 1.05, 0.03), "#ffffff", windowX, y + 0.15, FRONT + 0.05)
      .add(box(0.95, 0.05, 0.03), "#ffffff", windowX, y + 0.7, FRONT + 0.05)
      .add(box(1.36, 0.09, 0.24), "#ffffff", windowX, y - 0.02, FRONT + 0.08);
    if (index % 4 === 1) {
      for (const side of [-1, 1]) solid.add(box(0.3, 1.2, 0.06), trim, windowX + side * 0.76, y + 0.08, FRONT + 0.02);
    }
    if (random(seed + 9) > 0.62) {
      solid.add(box(1.1, 0.22, 0.28), "#c9824f", windowX, y + 0.02, FRONT + 0.22);
      ["#ff8fa9", "#4fa77a", "#ffd05a", "#4fa77a", "#ef5f43"].forEach((color, q) => {
        solid.add(ball(0.1, 1), color, windowX - 0.4 + q * 0.2, y + 0.3, FRONT + 0.24);
      });
    } else if (random(seed + 5) > 0.86) {
      solid
        .add(roundedBox(0.75, 0.5, 0.34, 0.04), "#f1ecf7", windowX, y - 0.42, FRONT + 0.2)
        .add(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 12), "#8d83a3", windowX, y - 0.17, FRONT + 0.38, Math.PI / 2);
    }
  }
  if (index % 5 === 2 && floor === 0) addBalcony(house, y);
  /* The side wall, which only shows once the camera turns. */
  for (const z of [-12.4, -10.6]) {
    (random(index + floor + z) > 0.5 ? litWindows : darkWindows).add(pane(0.85, 1), "#fff", x + 3.56, y + 0.68, z, 0, Math.PI / 2);
    solid.add(box(0.05, 1.2, 1.05), "#ffffff", x + 3.51, y + 0.07, z);
  }
};

const addPitchedRoof = ({zone: {solid}, index, x, height}: House) => {
  solid
    .add(new THREE.CylinderGeometry(0.05, 5.15, 2.2, 4), "#c9503a", x, height + 1.05, Z, 0, Math.PI / 4)
    .add(box(7.35, 0.16, 7.35 * 0.72), "#a83e2b", x, height - 0.08, Z);
  for (let q = 1; q < 5; q++) {
    const radius = 5.15 * (1 - q / 5.2);
    solid.add(new THREE.CylinderGeometry(radius * 0.995, radius + 0.09, 0.09, 4), "#b24531", x, height - 0.03 + q * 0.42, Z, 0, Math.PI / 4);
  }
  solid
    .add(box(0.7, 1.6, 0.7), "#e8a088", x + 1.7, height + 0.4, Z - 0.3)
    .add(box(0.86, 0.14, 0.86), "#ffffff", x + 1.7, height + 2, Z - 0.3);
  if (index % 4 === 1) addCat(solid, x - 1.1, height + 1.1, Z + 1.2);
};

const addFlatRoof = ({zone: {solid}, index, x, height}: House) => {
  for (const dz of [2.55, -2.55]) solid.add(box(7.3, 0.55, 0.22), "#ffffff", x, height - 0.05, Z + dz);
  for (const dx of [-3.55, 3.55]) solid.add(box(0.22, 0.55, 5.3), "#ffffff", x + dx, height - 0.05, Z);
  solid.add(box(6.9, 0.05, 4.9), "#e9dcc6", x, height, Z);

  if (index % 3 === 0) {
    /* Water tank */
    solid
      .add(cylinder(0.75, 0.75, 1.3, 16), "#8fc6ee", x - 1.8, height + 0.6, Z - 0.6)
      .add(new THREE.ConeGeometry(0.82, 0.4, 16), "#5a68c4", x - 1.8, height + 2.1, Z - 0.6);
    for (const dx of [-0.5, 0.5]) {
      for (const dz of [-0.1, -1.1]) solid.add(box(0.08, 0.7, 0.08), INK, x - 1.8 + dx, height, Z + dz);
    }
  } else {
    for (let q = 0; q < 2; q++) {
      const panelX = x - 1.7 + q * 1.9;
      solid
        .add(box(1.7, 0.06, 1.2), "#2f4a8a", panelX, height + 0.5, Z, 0.5)
        .add(box(1.6, 0.02, 0.04), "#9fb4ee", panelX, height + 0.57, Z, 0.5)
        .add(box(0.05, 0.5, 0.05), INK, panelX, height, Z - 0.2);
    }
  }
  solid
    .add(cylinder(0.03, 0.03, 2.2, 5), INK, x + 2.4, height, Z - 1)
    .add(box(0.9, 0.04, 0.04), INK, x + 2.4, height + 1.9, Z - 1)
    .add(box(0.6, 0.04, 0.04), INK, x + 2.4, height + 1.6, Z - 1);

  if (index % 4 === 0) {
    /* A clothesline */
    for (const dx of [0.4, 2.9]) solid.add(box(0.06, 1.3, 0.06), INK, x + dx, height, Z + 1.5);
    solid.add(box(2.5, 0.02, 0.02), "#ffffff", x + 1.65, height + 1.25, Z + 1.5);
    ["#ef5f43", "#ffffff", "#5a68c4", "#ffd05a"].forEach((color, q) => {
      solid.add(box(0.42, 0.6, 0.03), color, x + 0.75 + q * 0.6, height + 0.63, Z + 1.5);
    });
  } else addPigeon(solid, x + 1.2, height + 0.5, Z + 2.55, 1);
};

/** The row of houses behind the shops. */
export const addHouses = ({zones}: SceneKit) => {
  for (let index = 0; index < 36; index++) {
    const x = -92 + index * 9;
    /* Gaps in the row: they let the sky through, and leave the plaza open. */
    if (index % 4 === 3 || index === 6 || (x > 154 && x < 203)) continue;
    const height = 3.6 + Math.abs(Math.sin(index * 2.7 + 4)) * 5.2;
    const house: House = {zone: zones.at(x), index, x, height, trim: TRIM[index % 6]};
    house.zone.solid.add(roundedBox(7, height, 5, 0.12), WALLS[index % 6], x, 0, Z).add(box(7.12, 0.55, 5.12), house.trim, x, 0, Z);
    addGroundFloor(house);
    const floors = Math.max(1, Math.floor((height - 2.2) / 1.9));
    for (let floor = 0; floor < floors; floor++) addUpperFloor(house, floor);
    if (index % 2) addPitchedRoof(house);
    else addFlatRoof(house);
  }
};
