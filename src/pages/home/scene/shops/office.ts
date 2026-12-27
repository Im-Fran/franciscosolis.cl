import * as THREE from "three";
import {addCat} from "../animals.ts";
import {Batch} from "../batch.ts";
import {addPlanter} from "../furniture.ts";
import {ball, box, cylinder, INK, pane, roundedBox} from "../geometry.ts";
import type {SceneKit, Shop} from "../kit.ts";
import {smoothstep} from "../math.ts";
import type {SceneLabels} from "../signs.ts";

type Draw = (context: CanvasRenderingContext2D) => void;

const PAPER = "#fff8ec";

const paintScreen = (context: CanvasRenderingContext2D, labels: SceneLabels) => {
  context.fillStyle = PAPER;
  context.fillRect(0, 0, 1170, 720);
  context.fillStyle = "#ffd05a";
  context.fillRect(0, 0, 1170, 64);
  ["#ef5f43", "#5a3f86", "#3aa6a0"].forEach((color, i) => {
    context.fillStyle = color;
    context.beginPath();
    context.arc(40 + i * 36, 32, 11, 0, 7);
    context.fill();
  });
  context.fillStyle = "#fff";
  context.beginPath();
  context.roundRect(330, 14, 510, 36, 18);
  context.fill();
  context.textAlign = "center";
  context.fillStyle = "#5f5270";
  context.font = "500 24px Figtree, sans-serif";
  context.fillText("franciscosolis.cl", 585, 40);
  context.fillStyle = INK;
  context.font = "800 82px Gabarito, sans-serif";
  context.fillText(labels.greeting, 585, 186, 1090);
  context.font = "700 38px Gabarito, sans-serif";
  ([["custom", 165], ["apps", 445], ["products", 725], ["security", 1005]] as const).forEach(([key, x]) => {
    context.fillText(labels[key], x, 600, 270);
  });
};

/** One tile per service: its colour and its icon, on a 256 px canvas. */
const TILES: ReadonlyArray<readonly [string, Draw]> = [
  ["#ef5f43", (c) => {
    c.moveTo(78, 82); c.lineTo(40, 128); c.lineTo(78, 174);
    c.moveTo(178, 82); c.lineTo(216, 128); c.lineTo(178, 174);
    c.moveTo(146, 66); c.lineTo(110, 190);
  }],
  ["#5a68c4", (c) => {
    c.roundRect(78, 36, 100, 184, 22);
    c.moveTo(116, 190); c.lineTo(140, 190);
  }],
  ["#3aa6a0", (c) => {
    c.roundRect(44, 58, 168, 152, 20);
    c.moveTo(44, 104); c.lineTo(212, 104);
    c.moveTo(88, 38); c.lineTo(88, 74);
    c.moveTo(168, 38); c.lineTo(168, 74);
    c.moveTo(96, 156); c.lineTo(120, 178); c.lineTo(164, 132);
  }],
  ["#8a4270", (c) => {
    c.moveTo(128, 34);
    c.bezierCurveTo(156, 54, 184, 60, 208, 62);
    c.bezierCurveTo(210, 150, 184, 196, 128, 224);
    c.bezierCurveTo(72, 196, 46, 150, 48, 62);
    c.bezierCurveTo(72, 60, 100, 54, 128, 34);
    c.moveTo(94, 128); c.lineTo(120, 154); c.lineTo(166, 104);
  }],
];

/** The company's mark, on top of the computer like a shop sign. */
const paintMark: Draw = (context) => {
  const gradient = context.createLinearGradient(0, 256, 256, 0);
  gradient.addColorStop(0, "#5a68c4");
  gradient.addColorStop(1, "#8a4270");
  context.fillStyle = gradient;
  context.beginPath();
  context.roundRect(0, 0, 256, 256, 51);
  context.fill();
  context.fillStyle = "#fff";
  context.beginPath();
  for (const [x, y] of [[32, 14], [50, 50], [37.5, 50], [32, 39], [26.5, 50], [14, 50]]) context.lineTo(x * 4, y * 4);
  context.fill();
};

/** The virtual office: a computer floating on a cloud, with the team standing on its keyboard. */
export const createOffice = ({materials, signs, people}: SceneKit): Shop => {
  const group = new THREE.Group();
  const office = new THREE.Group();
  const street = new Batch();
  const cloud = new Batch();
  const keyboard = new Batch();
  const casing = new Batch();
  const desk = new Batch();

  for (const x of [-5.6, 5.6]) {
    street
      .add(roundedBox(1.8, 0.6, 0.8), "#ef5f43", x, 0, 1)
      .add(ball(0.5, 1), "#8a69d1", x - 0.4, 0.85, 1)
      .add(ball(0.45, 1), "#a184e0", x + 0.4, 0.8, 1);
  }
  people.add(street, -2.2, 1.8, {shirt: "#5a68c4"});
  people.add(street, 2.6, 1.5, {shirt: "#ffd05a", skin: "#c98d68"});

  for (const [x, y, z, radius] of [
    [0, 0, 0, 2.3], [-3, 0.1, 0.4, 2], [3, 0.1, 0.4, 2.1], [-5.6, 0.1, -0.6, 1.5], [5.7, 0.2, -0.6, 1.5],
    [-1.7, -0.4, 2, 1.7], [1.7, -0.3, 2.1, 1.6], [-4, -0.2, 1.9, 1.2], [4.1, -0.1, 1.8, 1.25], [-1.8, 0.1, -2.6, 2],
    [2, 0.1, -2.7, 2], [-7, -0.1, 0.1, 0.85], [7.1, 0, 0.2, 0.8],
  ]) cloud.add(ball(radius, 3), "#ffffff", x, 1.75 + y, -2.6 + z);

  keyboard
    .add(roundedBox(12.4, 0.55, 7, 0.25), "#ece3fa", 0, 4, -2.6)
    .add(roundedBox(3.4, 0.06, 1.7, 0.03), "#cdbdea", 0, 4.54, -0.35)
    .add(roundedBox(4.6, 0.16, 0.72, 0.05), "#6b52a0", 0, 4.53, -2.25);
  for (let row = 0; row < 4; row++) {
    for (let column = 0; column < 11; column++) {
      if (row === 3 && column >= 3 && column <= 7) continue;
      keyboard.add(
        roundedBox(0.8, 0.16, 0.72, 0.05),
        (column + row * 3) % 13 === 5 ? "#ef5f43" : "#6b52a0",
        -4.85 + column * 0.97, 4.53, -4.95 + row * 0.9,
      );
    }
  }

  const screen = new THREE.Group();
  screen.position.set(0, 4.5, -6);
  screen.rotation.x = -0.16;
  casing.add(roundedBox(12.4, 7.9, 0.45, 0.2), "#4a3374");
  const display = new THREE.Mesh(pane(11.7, 7.2), signs.createPanel(1170, 720, paintScreen));
  display.position.set(0, 3.95, 0.24);
  screen.add(display);

  const tiles = TILES.map(([color, drawIcon], i) => {
    const tile = new THREE.Group();
    const icon = new THREE.Mesh(
      pane(1.6, 1.6),
      signs.createPanel(256, 256, (context) => {
        context.fillStyle = color;
        context.fillRect(0, 0, 256, 256);
        context.strokeStyle = "#fff";
        context.lineWidth = 19;
        context.beginPath();
        drawIcon(context);
        context.stroke();
      }),
    );
    icon.position.z = 0.29;
    tile.add(new Batch().add(roundedBox(2.15, 2.15, 0.55, 0.22), color, 0, -1.07, 0).toMesh(materials.solid), icon);
    tile.position.set(-4.2 + i * 2.8, 3.35, 0.55);
    screen.add(tile);
    return tile;
  });

  const mark = new THREE.Mesh(pane(2.6, 2.6), signs.createPanel(256, 256, paintMark, true));
  mark.position.set(0, 9.6, 0.05);
  for (const x of [-0.8, 0.8]) casing.add(cylinder(0.08, 0.08, 0.7, 6), INK, x, 7.8, 0);

  /* On the desk: the team, a mug, a plant and a few notes. */
  people.add(desk, -4.9, 0.2, {shirt: "#1f1a28", pants: "#4d5f9b", skin: "#e0ab88"});
  desk
    .add(roundedBox(1, 0.06, 0.7, 0.03), "#fff", 4.7, 0.95, 0.1)
    .add(roundedBox(1.2, 0.9, 0.8, 0.1), "#ffd05a", 4.7, 0, 0.1)
    .add(cylinder(0.16, 0.12, 0.24, 12), "#ef5f43", 4.95, 1, 0.2);
  people.add(desk, 0.9, -0.05, {shirt: "#3aa6a0", accessory: "headphones", holding: "phone", turn: 0.3});
  people.add(desk, 3.3, 0.35, {shirt: "#ff8fa9", pants: "#4d5f9b", style: "long", holding: "coffee", turn: -0.4});
  desk.add(cylinder(0.3, 0.2, 0.4, 12), "#ef7d63", -5.7, 0, -0.3);
  for (let i = 0; i < 7; i++) {
    desk.add(
      new THREE.CapsuleGeometry(0.07, 0.6, 4, 7),
      i % 2 ? "#4fa77a" : "#3f9b6c",
      -5.7 + Math.sin(i) * 0.16, 0.75, -0.3 + Math.cos(i) * 0.16,
      Math.cos(i) * 0.5, 0, -Math.sin(i) * 0.5,
    );
  }
  desk
    .add(box(0.8, 0.03, 0.8), "#ffd05a", -3.2, 0.01, 0.45, 0, 0.2)
    .add(box(0.8, 0.03, 0.8), "#ff8fa9", -2.6, 0.02, 0.2, 0, -0.15);
  for (let i = 0; i < 3; i++) desk.add(box(0.5, 0.01, 0.05), "#5a3f86", -3.2, 0.045, 0.25 + i * 0.18, 0, 0.2);

  /* On the casing: webcam, stickers, vents and a cat. */
  casing
    .add(cylinder(0.09, 0.09, 0.06, 14), "#1b1426", 0, 7.62, 0.26, Math.PI / 2)
    .add(ball(0.05, 1), "#2fe08a", 0.3, 7.62, 0.24)
    .add(roundedBox(0.16, 1.6, 0.5, 0.05), "#4a3374", -6.4, 0.4, -0.1);
  addCat(casing, 4.7, 7.85, 0, "#ef8a4f");
  for (let i = 0; i < 6; i++) casing.add(box(0.4, 0.05, 0.04), "#6b52a0", 6.22, 1 + i * 0.3, 0, 0, Math.PI / 2);
  ["#ef5f43", "#ffd05a", "#3aa6a0"].forEach((color, i) => {
    casing.add(new THREE.TorusGeometry((i + 1) * 0.38, 0.075, 6, 20, Math.PI / 2), color, -4.7, 8.1, 0, 0, 0, Math.PI / 4);
  });
  casing.add(ball(0.13, 1), "#ffffff", -4.7, 8.12, 0);

  /* A mouse on its own puff of cloud, and the ladder up from the street. */
  keyboard
    .add(roundedBox(1.2, 0.42, 1.9, 0.2), "#ffffff", 7.35, 3.6, -1.2)
    .add(box(0.05, 0.05, 0.8), "#b7a3ea", 7.35, 4, -1.75)
    .add(roundedBox(0.2, 0.12, 0.4, 0.05), "#ef5f43", 7.35, 3.98, -1.6);
  cloud.add(ball(1.3, 3), "#ffffff", 7.4, 2.4, -1.1);
  for (let i = 0; i < 4; i++) keyboard.add(box(0.5, 0.16, 0.06), "#cdbdea", -5 + i * 0.9, 4.15, 0.92);
  keyboard.add(box(0.7, 0.12, 0.05), "#ffd05a", 4.6, 4.18, 0.92);
  for (const side of [-0.3, 0.3]) keyboard.add(box(0.05, 4.1, 0.05), "#c9824f", -4.6 + side, 0.35, 1.05);
  for (let i = 0; i < 9; i++) keyboard.add(box(0.62, 0.06, 0.09), "#e0a56b", -4.6, 0.55 + i * 0.45, 1.05);

  const bubbles = ([["#ffffff", "#5a3f86", -8.3, 9.6, -1.5], ["#ffd05a", INK, 7.9, 8.4, 0.2]] as const).map(
    ([color, dotColor, x, y, z]) => {
      const side = x < 0 ? 1 : -1;
      const bubble = new Batch()
        .add(roundedBox(2.3, 1.25, 0.36, 0.3), color, 0, -0.62, 0)
        .add(new THREE.ConeGeometry(0.26, 0.6, 4), color, side * 0.55, -0.78, 0, Math.PI, 0, side * 0.4)
        .toMesh(materials.solid);
      bubble.position.set(x, y, z);
      const dotMaterial = new THREE.MeshBasicMaterial({color: dotColor});
      const dots = [-1, 0, 1].map((k) => {
        const dot = new THREE.Mesh(ball(0.15, 2), dotMaterial);
        dot.position.set(k * 0.55, 0, 0.24);
        bubble.add(dot);
        return dot;
      });
      office.add(bubble);
      return {bubble, dots, y};
    },
  );

  street
    .add(cylinder(0.06, 0.08, 1, 8), INK, 7.6, 0, 1)
    .add(roundedBox(0.6, 0.5, 0.75, 0.12), "#ef5f43", 7.6, 1, 1)
    .add(box(0.34, 0.05, 0.02), "#fff", 7.6, 1.3, 1.39);
  addPlanter(street, -7.6, 0.9, 1.6);

  const deskMesh = desk.toMesh(materials.solid);
  deskMesh.position.y = 4.55;
  screen.add(casing.toMesh(materials.solid), mark);
  office.add(cloud.toMesh(materials.solid), keyboard.toMesh(materials.solid), screen, deskMesh);
  group.add(street.toMesh(materials.solid), office);

  return {
    group,
    update: ({time, stop}) => {
      office.position.y = Math.sin(time * 0.9) * 0.28;
      tiles.forEach((tile, k) => {
        tile.position.z = 0.55 + Math.max(0, Math.sin(time * 1.6 - k * 0.9)) * 0.45 * smoothstep(0.4, 0.9, stop);
      });
      bubbles.forEach(({bubble, dots, y}, k) => {
        bubble.position.y = y + Math.sin(time * 1.3 + k * 2) * 0.25;
        dots.forEach((dot, i) => {
          dot.position.y = Math.max(0, Math.sin(time * 4 - i * 0.9 - k)) * 0.2;
        });
      });
    },
  };
};
