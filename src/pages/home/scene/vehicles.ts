import * as THREE from "three";
import {Batch} from "./batch.ts";
import {VEHICLE_LENGTH, type VehicleKind} from "./fleet.ts";
import {ball, box, cylinder, extrudeProfile, INK, roundedBox} from "./geometry.ts";
import type {SceneMaterials} from "./materials.ts";
import {posedFigure, SKIN_TONES} from "./people.ts";

const GLASS = "#33506e";
const ARCH = "#33264a";

/** x of each axle, half the track (0 for a two-wheeler) and wheel radius. */
type Chassis = {axles: readonly number[]; track: number; radius: number};

const CHASSIS: Record<VehicleKind, Chassis> = {
  bus: {axles: [-2.3, 2.35], track: 0.93, radius: 0.42},
  van: {axles: [-1.35, 1.3], track: 0.76, radius: 0.34},
  car: {axles: [-0.92, 0.92], track: 0.68, radius: 0.34},
  taxi: {axles: [-0.92, 0.92], track: 0.68, radius: 0.34},
  suv: {axles: [-0.92, 0.92], track: 0.68, radius: 0.34},
  beetle: {axles: [-0.82, 0.82], track: 0.68, radius: 0.34},
  scooter: {axles: [-0.66, 0.68], track: 0, radius: 0.33},
};

const createWheel = (radius: number, width: number) => {
  const wheel = new Batch()
    .add(new THREE.CylinderGeometry(radius, radius, width, 20), "#241a30", 0, 0, 0, Math.PI / 2)
    .add(new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, width + 0.03, 16), "#d9d3e6", 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    wheel.add(new THREE.BoxGeometry(radius * 0.13, radius * 1.05, width + 0.05), "#8d83a3", 0, 0, 0, 0, 0, (i * Math.PI) / 5);
  }
  return wheel;
};

/** The three batches a vehicle is painted into: bodywork, headlights and brake lights. */
type Parts = {solid: Batch; headlights: Batch; brakes: Batch; color: string; length: number; axles: readonly number[]};

const addLightsAndBumpers = ({solid, headlights, brakes, length}: Parts, height = 0.52) => {
  for (const z of [-0.45, 0.45]) {
    headlights.add(roundedBox(0.1, 0.17, 0.3, 0.05), "#fff", length / 2 - 0.03, height, z);
    brakes.add(roundedBox(0.08, 0.17, 0.28, 0.04), "#fff", -length / 2 + 0.02, height + 0.05, z);
  }
  for (const x of [-length / 2, length / 2]) {
    solid
      .add(roundedBox(0.14, 0.2, 1.44, 0.06), "#dcd5e8", x, 0.26, 0)
      .add(box(0.05, 0.15, 0.44), "#ffffff", x * 1.045, 0.42, 0)
      .add(box(0.055, 0.06, 0.3), INK, x * 1.045, 0.46, 0);
  }
};

const addSedanBody = (parts: Parts, roof = parts.color) => {
  const {solid, color, axles} = parts;
  solid
    .add(extrudeProfile([[-1.5, 0.24], [-1.53, 0.72], [-1.38, 0.9], [0.72, 0.92], [1.38, 0.78], [1.52, 0.62], [1.5, 0.24]], 1.46, 0.08), color)
    .add(extrudeProfile([[-1.24, 0.88], [-0.86, 1.4], [0.36, 1.4], [0.86, 0.88]], 1.24, 0.05), GLASS)
    .add(roundedBox(1.3, 0.12, 1.22, 0.05), roof, -0.25, 1.38, 0);
  for (const z of [-0.6, 0.6]) {
    solid
      .add(box(0.1, 0.52, 0.07), roof, -0.28, 0.9, z)
      .add(roundedBox(0.16, 0.13, 0.1, 0.04), roof, 0.66, 0.98, z * 1.32)
      .add(box(0.17, 0.04, 0.04), "#f4eefb", -0.42, 0.8, z * 1.23)
      .add(box(0.17, 0.04, 0.04), "#f4eefb", 0.42, 0.8, z * 1.23);
    for (const x of [-0.95, -0.28, 0.62]) solid.add(box(0.025, 0.5, 0.02), "#3a2a4a", x, 0.34, z * 1.225);
    for (const x of axles) solid.add(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 20), ARCH, x, 0.36, z * 1.2, Math.PI / 2);
  }
  solid
    .add(box(0.04, 0.12, 0.62), ARCH, 1.5, 0.44, 0)
    .add(cylinder(0.012, 0.012, 0.5, 5), INK, -0.75, 1.45, 0.3)
    .add(box(0.6, 0.02, 0.9), "#ffffff", -0.25, 1.5, 0);
  addLightsAndBumpers(parts);
};

const BODIES: Record<VehicleKind, (parts: Parts) => void> = {
  car: (parts) => {
    addSedanBody(parts);
    parts.solid.add(ball(0.16, 2), "#e8b48f", 0.12, 1.06, -0.2);
  },
  taxi: (parts) => {
    addSedanBody(parts, "#ffc927");
    parts.solid.add(box(2.1, 0.12, 0.02), "#ffc927", -0.1, 0.6, 0.74).add(box(2.1, 0.12, 0.02), "#ffc927", -0.1, 0.6, -0.74);
    parts.headlights.add(roundedBox(0.3, 0.2, 0.62, 0.05), "#fff", -0.15, 1.5, 0);
  },
  suv: (parts) => {
    const {solid, color} = parts;
    addSedanBody(parts);
    solid
      .add(extrudeProfile([[-1.42, 0.88], [-1.3, 1.5], [-0.6, 1.5], [-0.6, 0.88]], 1.3, 0.05), color)
      .add(box(0.42, 0.34, 1.33), GLASS, -0.98, 1.02, 0);
    for (const z of [-0.5, 0.5]) solid.add(box(1.7, 0.05, 0.05), INK, -0.4, 1.6, z);
    for (const x of [-0.9, 0.2]) solid.add(box(0.05, 0.05, 1.05), INK, x, 1.64, 0);
    solid
      .add(roundedBox(0.8, 0.3, 0.55, 0.06), "#c9824f", -0.75, 1.68, -0.15)
      .add(roundedBox(0.6, 0.34, 0.5, 0.06), "#5a3f86", 0.02, 1.68, 0.1)
      .add(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 18), INK, -1.62, 0.86, 0, 0, 0, Math.PI / 2);
  },
  beetle: (parts) => {
    const {solid, color, axles} = parts;
    const silhouette = new THREE.Shape();
    silhouette.moveTo(-1.32, 0.3);
    silhouette.bezierCurveTo(-1.42, 0.9, -0.9, 1.02, -0.72, 1.1);
    silhouette.bezierCurveTo(-0.45, 1.62, 0.35, 1.62, 0.5, 1.1);
    silhouette.bezierCurveTo(1, 1.02, 1.4, 0.9, 1.34, 0.3);
    const body = new THREE.ExtrudeGeometry(silhouette, {depth: 1, bevelSize: 0.14, bevelThickness: 0.14, bevelSegments: 4, curveSegments: 14});
    body.translate(0, 0, -0.5);
    solid.add(body, color);
    for (const z of [-0.645, 0.645]) {
      solid
        .add(new THREE.CircleGeometry(0.27, 3), GLASS, -0.32, 1.16, z, 0, z < 0 ? Math.PI : 0, Math.PI / 2)
        .add(roundedBox(0.36, 0.3, 0.03, 0.01), GLASS, 0.02, 1.08, z)
        .add(roundedBox(0.36, 0.3, 0.03, 0.01), GLASS, -0.4, 1.08, z)
        .add(box(0.18, 0.04, 0.05), "#fff", -0.1, 0.86, z);
    }
    solid.add(box(0.04, 0.34, 0.94), GLASS, 0.56, 1.12, 0, 0, 0, 0.42);
    for (const x of axles) {
      for (const z of [-0.6, 0.6]) solid.add(new THREE.SphereGeometry(0.45, 14, 8, 0, 7, 0, 1.5), color, x, 0.32, z);
    }
    addLightsAndBumpers(parts, 0.62);
    solid.add(roundedBox(0.9, 0.08, 0.8, 0.03), "#fff3da", -0.12, 1.5, 0).add(roundedBox(0.7, 0.26, 0.5, 0.05), "#ef5f43", -0.12, 1.58, 0);
  },
  van: (parts) => {
    const {solid, color, axles} = parts;
    solid
      .add(roundedBox(2.9, 1.95, 1.7, 0.14), "#ffffff", -0.62, 0.36, 0)
      .add(extrudeProfile([[0.75, 0.3], [0.75, 1.85], [1.35, 1.8], [1.95, 1], [2.06, 0.86], [2.06, 0.3]], 1.62, 0.08), color)
      .add(extrudeProfile([[1.02, 1.02], [1.02, 1.66], [1.4, 1.62], [1.86, 1.02]], 1.68, 0.02), GLASS)
      .add(box(2.92, 0.34, 1.73), color, -0.62, 0.74, 0);
    for (const z of [-0.87, 0.87]) {
      solid
        .add(box(0.03, 1.5, 0.02), "#c9c2d6", -0.1, 0.6, z)
        .add(box(0.2, 0.05, 0.04), INK, -0.3, 1.2, z)
        .add(roundedBox(0.12, 0.3, 0.2, 0.03), INK, 1.75, 1.1, z * 1.08)
        .add(roundedBox(0.6, 0.6, 0.03, 0.01), "#ffd05a", -1.2, 1.38, z)
        .add(box(0.1, 0.6, 0.04), color, -1.2, 1.38, z);
    }
    for (const x of axles) {
      for (const z of [-0.8, 0.8]) solid.add(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 20), ARCH, x, 0.36, z, Math.PI / 2);
    }
    addLightsAndBumpers(parts);
  },
  bus: (parts) => {
    const {solid, headlights, color, axles} = parts;
    solid
      .add(roundedBox(7.4, 2.55, 1.9, 0.24), color, 0, 0.36, 0)
      .add(box(7.1, 1.02, 1.93), GLASS, -0.1, 1.5, 0)
      .add(box(7.3, 0.16, 1.94), "#ffffff", 0, 1.3, 0)
      .add(box(0.05, 1.15, 1.6), GLASS, 3.69, 1.42, 0)
      .add(roundedBox(6.6, 0.1, 1.6, 0.04), "#ffffff", 0, 2.88, 0)
      .add(roundedBox(1.7, 0.28, 1.1, 0.08), "#e7dff3", -1.3, 2.95, 0)
      .add(roundedBox(1.1, 0.2, 0.9, 0.06), "#e7dff3", 1.6, 2.95, 0);
    for (const z of [-0.975, 0.975]) {
      const turn = z < 0 ? Math.PI : 0;
      for (let i = 0; i < 7; i++) solid.add(box(0.09, 1.04, 0.02), color, -3.2 + i * 1.07, 1.49, z);
      /* Passengers: a head and shoulders per window. */
      for (let i = 0; i < 6; i++) {
        if (i % 4 === 1) continue;
        solid
          .add(new THREE.CircleGeometry(0.17, 14), SKIN_TONES[i % 5], -2.65 + i * 1.07, 1.86, z * 1.004, 0, turn)
          .add(new THREE.CircleGeometry(0.29, 14, 0, Math.PI), ["#ffd05a", "#7fcdbd", "#ff8fa9"][i % 3], -2.65 + i * 1.07, 1.5, z * 1.003, 0, turn);
      }
      for (const x of axles) solid.add(new THREE.CylinderGeometry(0.54, 0.54, 0.05, 22), ARCH, x, 0.44, z * 0.985, Math.PI / 2);
    }
    for (const x of [-0.55, 1.35]) {
      solid
        .add(box(0.9, 2, 0.03), "#ffffff", x, 0.5, 0.98)
        .add(box(0.38, 1.75, 0.04), "#9cc7e6", x - 0.22, 0.62, 0.985)
        .add(box(0.38, 1.75, 0.04), "#9cc7e6", x + 0.22, 0.62, 0.985);
    }
    for (const z of [-1.08, 1.08]) solid.add(roundedBox(0.1, 0.42, 0.16, 0.04), INK, 3.75, 1.85, z);
    headlights.add(box(0.05, 0.24, 1.3), "#fff", 3.71, 2.58, 0);
    addLightsAndBumpers(parts, 0.6);
  },
  scooter: ({solid, headlights, brakes, color}) => {
    solid
      .add(roundedBox(0.8, 0.24, 0.3, 0.08), color, -0.05, 0.5, 0)
      .add(roundedBox(0.62, 0.12, 0.28, 0.05), INK, -0.28, 0.76, 0)
      .add(new THREE.CylinderGeometry(0.05, 0.05, 0.85, 8), "#c9c2d6", 0.55, 0.68, 0, 0, 0, 0.35)
      .add(box(0.06, 0.06, 0.62), INK, 0.42, 1.06, 0)
      .add(roundedBox(0.62, 0.62, 0.62, 0.06), color, -0.72, 0.92, 0)
      .add(roundedBox(0.64, 0.12, 0.64, 0.04), "#ffffff", -0.72, 1.3, 0)
      .add(roundedBox(0.3, 0.34, 0.36, 0.06), color, 0.36, 0.38, 0);
    headlights.add(ball(0.11, 2), "#fff", 0.72, 0.92, 0);
    brakes.add(roundedBox(0.06, 0.1, 0.24, 0.02), "#fff", -1.04, 0.76, 0);
    const rider = posedFigure(
      {shirt: "#5a3f86", pants: INK, style: "helmet", hat: color, skin: "#c98d68"},
      {leftLeg: -1.15, rightLeg: -1.15, leftArm: -1, rightArm: -1, hips: {x: 0.15, y: 0.8, z: 0.05}, shoulders: {x: 0.28}},
    );
    solid.merge(rider, -0.18, 0.18, 0, 0, Math.PI / 2, 0, 0.86);
  },
};

/** A vehicle facing +x, standing on y = 0. */
export const createVehicle = (kind: VehicleKind, color: string, materials: SceneMaterials) => {
  const {axles, track, radius} = CHASSIS[kind];
  const length = VEHICLE_LENGTH[kind];
  const parts: Parts = {solid: new Batch(), headlights: new Batch(), brakes: new Batch(), color, length, axles};
  BODIES[kind](parts);

  const group = new THREE.Group();
  const brakes = parts.brakes.toMesh(materials.brake[0], false);
  group.add(parts.solid.toMesh(materials.solid), parts.headlights.toMesh(materials.bulb, false), brakes);

  const wheel = createWheel(radius, track ? 0.24 : 0.13);
  const wheels = axles.map((x) => {
    const axle = new Batch();
    if (track) axle.merge(wheel, 0, 0, -track).merge(wheel, 0, 0, track);
    else axle.merge(wheel);
    const mesh = axle.toMesh(materials.solid);
    mesh.position.set(x, radius, 0);
    group.add(mesh);
    return mesh;
  });

  const beam = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.2), materials.lightPool);
  beam.rotation.x = -Math.PI / 2;
  beam.position.set(length / 2 + 2.2, 0.12, 0);
  group.add(beam);

  return {
    group,
    length,
    beam,
    roll: (distance: number) => {
      for (const mesh of wheels) mesh.rotation.z = -distance / radius;
    },
    setBraking: (braking: boolean) => {
      brakes.material = materials.brake[braking ? 1 : 0];
    },
  };
};

export type Vehicle = ReturnType<typeof createVehicle>;
