import * as THREE from "three";
import {Batch} from "../batch.ts";
import {addPlanter} from "../furniture.ts";
import {ball, box, cylinder, INK, pane, roundedBox, slab} from "../geometry.ts";
import type {SceneKit, Shop} from "../kit.ts";
import {lerp, smoothstep} from "../math.ts";

const ORANGE = "#ff6a13";
const RUST = "#d9530a";
const BROWN = "#3a1605";

/** A quote with no text in it: bars stand for the lines, so there is nothing to translate or to read. */
const paintQuote = (context: CanvasRenderingContext2D) => {
  const bar = (x: number, y: number, width: number, height: number, color: string, radius = 8) => {
    context.fillStyle = color;
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
    context.fill();
  };
  context.fillStyle = "#fffdf8";
  context.fillRect(0, 0, 620, 800);
  bar(50, 50, 92, 92, ORANGE, 24);
  context.strokeStyle = "#fff";
  context.lineWidth = 13;
  context.beginPath();
  context.moveTo(74, 98);
  context.lineTo(90, 114);
  context.lineTo(119, 80);
  context.stroke();
  bar(170, 62, 250, 26, INK);
  bar(170, 106, 170, 18, "#cfc3d8");
  for (let i = 0; i < 4; i++) {
    bar(50, 206 + i * 68, 300 - (i % 2) * 70, 22, "#a99bb6");
    bar(460, 206 + i * 68, 110, 22, INK);
    bar(50, 248 + i * 68, 520, 3, "#eadfee", 1);
  }
  bar(50, 496, 520, 82, "#ffe3d0", 18);
  bar(76, 526, 130, 24, RUST);
  bar(420, 522, 126, 32, RUST);
  bar(50, 734, 230, 4, "#a99bb6", 1);
};

const SIGNATURE_SEGMENTS = 120;
const SIGNATURE_SIDES = 6;

/** The sheet, its signature, the pen that writes it and the approval stamp. */
const createSheet = ({materials, signs}: SceneKit) => {
  const sheet = new THREE.Group();
  const face = new THREE.Mesh(pane(6.1, 7.87), signs.createPanel(620, 800, paintQuote));
  face.position.set(0, 4, 0.075);

  const curve = new THREE.CatmullRomCurve3(
    [[-2.4, 1.2], [-2.1, 2], [-1.8, 1.9], [-1.95, 1.1], [-1.6, 1.3], [-1.35, 1.65], [-1.2, 1.15], [-0.9, 1.6], [-0.7, 1.2], [-0.45, 1.5], [-0.2, 1.25], [0.25, 1.4]]
      .map(([x, y]) => new THREE.Vector3(x, y, 0.12)),
  );
  const signature = new THREE.Mesh(
    new THREE.TubeGeometry(curve, SIGNATURE_SEGMENTS, 0.06, SIGNATURE_SIDES),
    new THREE.MeshBasicMaterial({color: "#3d5afe"}),
  );

  const pen = new Batch()
    .add(cylinder(0.26, 0.26, 3, 16), "#5a3f86", 0, 0.75, 0)
    .add(new THREE.CylinderGeometry(0.26, 0.04, 0.75, 16), "#ffd05a", 0, 0.375, 0)
    .add(cylinder(0.28, 0.28, 0.3, 16), "#ffd05a", 0, 3.7, 0)
    .add(roundedBox(0.1, 1.3, 0.16, 0.03), "#ffd05a", 0.32, 2.6, 0)
    .toMesh(materials.solid);
  pen.rotation.set(0.5, 0, -0.55);

  const stamp = new Batch()
    .add(new THREE.CylinderGeometry(0.95, 0.95, 0.22, 36), "#1f9d63", 0, 0, 0, Math.PI / 2)
    .add(slab([[-0.55, 0.02], [-0.36, 0.21], [-0.12, -0.03], [0.38, 0.46], [0.57, 0.27], [-0.12, -0.42]], 0.1), "#ffffff", 0, 0, 0.1)
    .toMesh(materials.solid);
  stamp.position.set(1.8, 1.45, 0.2);

  sheet.position.set(0, 5.4, -3.9);
  sheet.add(new Batch().add(roundedBox(6.2, 8, 0.12, 0.04), "#fffdf8").toMesh(materials.solid), face, signature, pen, stamp);

  const tip = new THREE.Vector3();
  return {
    sheet,
    /** Printed, signed and stamped by the scroll itself on the way to the stop. */
    update: (stop: number) => {
      sheet.position.y = lerp(-2.4, 5.4, smoothstep(4.35, 4.85, stop));
      const signed = smoothstep(4.66, 4.9, stop);
      signature.geometry.setDrawRange(0, Math.floor(SIGNATURE_SEGMENTS * signed) * SIGNATURE_SIDES * 6);
      curve.getPoint(signed, tip);
      pen.position.set(tip.x, tip.y, 0.2 + (1 - smoothstep(4.6, 4.72, stop)) * 2);
      const stamped = smoothstep(4.88, 4.99, stop);
      stamp.scale.setScalar(Math.max(0.001, stamped * (1 + Math.sin(stamped * Math.PI) * 0.35)));
    },
  };
};

const createPaperPlane = () => {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute([
    1.1, 0, 0, -0.8, 0.12, 0.75, -0.7, 0, 0.08,
    1.1, 0, 0, -0.7, 0, -0.08, -0.8, 0.12, -0.75,
    1.1, 0, 0, -0.7, 0, 0.08, -0.75, -0.42, 0,
    1.1, 0, 0, -0.75, -0.42, 0, -0.7, 0, -0.08,
  ], 3));
  geometry.computeVertexNormals();
  const plane = new THREE.Mesh(
    geometry,
    new THREE.MeshLambertMaterial({color: "#fff", side: THREE.DoubleSide, emissive: "#6b5a6a"}),
  );
  plane.castShadow = true;
  return plane;
};

const createGear = (radius: number, teeth: number, color: string) => {
  const gear = new Batch()
    .add(new THREE.CylinderGeometry(radius, radius, 0.24, 24), color, 0, 0, 0, 0, 0, Math.PI / 2)
    .add(new THREE.CylinderGeometry(radius * 0.3, radius * 0.3, 0.34, 14), BROWN, 0, 0, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < teeth; i++) {
    const angle = (i * 2 * Math.PI) / teeth;
    gear.add(new THREE.BoxGeometry(0.24, 0.24, 0.3), color, 0, Math.cos(angle) * radius * 1.08, Math.sin(angle) * radius * 1.08, angle);
  }
  return gear;
};

/** CotizacionDigital.cl: a building that is a printer, issuing a quote that signs itself. */
export const createQuotes = (kit: SceneKit): Shop => {
  const {materials, signs, people} = kit;
  const group = new THREE.Group();
  const solid = new Batch();
  const lit = new Batch();

  solid
    .add(roundedBox(11, 5, 7, 0.7), ORANGE, 0, 0, -4.6)
    .add(roundedBox(9.4, 0.7, 5.6, 0.3), RUST, 0, 4.8, -4.6)
    .add(roundedBox(8, 0.12, 1.1, 0.05), BROWN, 0, 5.46, -3.9)
    .add(roundedBox(8.6, 0.9, 0.5, 0.2), "#ffffff", 0, 5.2, -2.7);
  for (const x of [-3.6, 3.6]) {
    lit.add(pane(2.4, 1.6), "#fff", x, 1.9, -1.05);
    solid
      .add(box(2.6, 0.12, 0.12), BROWN, x, 2.72, -1.02)
      .add(box(2.7, 0.14, 0.3), BROWN, x, 1, -1)
      .add(box(0.08, 1.6, 0.08), BROWN, x, 1.1, -1.02)
      .add(box(2.4, 0.07, 0.08), BROWN, x, 1.85, -1.02);
  }
  lit.add(pane(1.4, 2.1), "#fff", 0, 1.6, -1);
  solid
    .add(roundedBox(1.9, 2.9, 0.2, 0.06), BROWN, 0, 0, -1.12)
    .add(ball(0.07, 1), "#ffd05a", 0.55, 1.4, -0.94)
    .add(box(2.4, 0.1, 0.9), "#ffe3d0", 0, 0, -0.7);

  /* The control panel */
  ["#ffffff", "#ffd05a", BROWN, "#ffffff"].forEach((color, i) => {
    solid.add(cylinder(0.2, 0.2, 0.14, 14), color, 3.1 + i * 0.55, 5.55, -2.4, Math.PI / 2);
  });
  ["#2fe08a", "#ffc21f", "#ffffff"].forEach((color, i) => {
    solid
      .add(ball(0.1, 1), color, -3.6 + i * 0.4, 5.7, -2.42)
      .add(new THREE.TorusGeometry(0.13, 0.025, 6, 12), RUST, -3.6 + i * 0.4, 5.7, -2.45);
  });
  solid
    .add(roundedBox(1.5, 0.42, 0.06, 0.02), "#241a30", -1.4, 5.46, -2.46)
    .add(box(1.1, 0.06, 0.02), "#5ff0f5", -1.4, 5.7, -2.42)
    .add(box(0.7, 0.06, 0.02), "#5ff0f5", -1.6, 5.56, -2.42);
  for (let i = 0; i < 9; i++) solid.add(box(0.05, 0.34, 0.5), "#c44a08", -4.3 + i * 0.32, 0.35, -1.04);

  const sign = signs.createSign("COTIZACIONDIGITAL.CL", 8.2, 1, "#ffffff", RUST);
  sign.position.set(0, 3.85, -0.96);
  solid.add(roundedBox(8.6, 1.3, 0.2, 0.06), BROWN, 0, 3.2, -1.12);

  /* Paper tray and ink cartridges */
  solid.add(roundedBox(2.6, 0.16, 3.4, 0.06), RUST, -6.4, 1.5, -4.6, 0, 0, -0.18);
  for (let i = 0; i < 7; i++) {
    solid.add(box(2.2, 0.05, 2.9), i % 2 ? "#ffffff" : "#f3ecff", -6.5, 1.72 + i * 0.06, -4.6, 0, i * 0.012, -0.18);
  }
  ["#22b8cf", "#e64980", "#ffd43b", INK].forEach((color, i) => {
    const x = -6.9 + i * 0.78;
    solid
      .add(roundedBox(0.62, 0.9, 0.62, 0.08), color, x, 0, -0.3)
      .add(box(0.4, 0.3, 0.02), "#ffffff", x, 0.3, 0.02)
      .add(cylinder(0.1, 0.1, 0.14, 8), "#ffffff", x, 0.9, -0.3);
  });

  /* On the sidewalk */
  people.add(solid, -3, 1.2, {shirt: "#5a68c4", holding: "sheet", accessory: "tie"});
  people.add(solid, 2.2, 1.3, {shirt: "#ffffff", skin: "#c98d68", holding: "box", accessory: "none"});
  for (let i = 0; i < 4; i++) {
    solid.add(roundedBox(1.5, 0.16, 1.1, 0.03), i % 2 ? "#ffe3d0" : "#fffdf8", 5.4, i * 0.17, 0.6, 0, i * 0.12);
  }
  solid
    .add(cylinder(0.06, 0.08, 1, 8), INK, 7, 0, 1.1)
    .add(roundedBox(0.6, 0.6, 0.8, 0.12), ORANGE, 7, 1, 1.1)
    .add(box(0.36, 0.05, 0.02), BROWN, 7, 1.36, 1.51);
  addPlanter(solid, -1.7, 0.1, 1);
  addPlanter(solid, 1.8, -0.1, 1);

  const {sheet, update: updateSheet} = createSheet(kit);
  const planes = [createPaperPlane(), createPaperPlane(), createPaperPlane()];
  const largeGear = createGear(1, 12, "#ffd05a").toMesh(materials.solid);
  largeGear.position.set(5.66, 2.5, -3.4);
  const smallGear = createGear(0.62, 8, "#ffffff").toMesh(materials.solid);
  smallGear.position.set(5.66, 3.45, -4.95);

  group.add(solid.toMesh(materials.solid), lit.toMesh(materials.litWindow, false), sign, sheet, largeGear, smallGear, ...planes);
  return {
    group,
    update: ({time, stop}) => {
      largeGear.rotation.x = time * 0.8;
      smallGear.rotation.x = -time * 1.2;
      updateSheet(stop);
      planes.forEach((plane, k) => {
        const angle = time * 0.45 + k * 2.09;
        const radius = 7 + k * 0.5;
        plane.position.set(Math.cos(angle) * radius, 8 + k * 1.5 + Math.sin(time + k) * 0.5, -3 + Math.sin(angle) * 3.6);
        plane.rotation.set(0.25, Math.atan2(-Math.cos(angle) * 3.6, -Math.sin(angle) * radius), 0.12);
      });
    },
  };
};
