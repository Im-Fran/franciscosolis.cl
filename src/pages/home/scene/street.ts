import * as THREE from "three";
import {addDog, addPigeon} from "./animals.ts";
import {addBench, addBicycle, addBin, addHydrant, addLamp, addPlanter} from "./furniture.ts";
import {ball, box, cylinder, extrudeProfile, INK, roundedBox} from "./geometry.ts";
import type {SceneKit} from "./kit.ts";
import type {StandingLook} from "./people.ts";
import {ROAD} from "./traffic.ts";
import {addTree} from "./trees.ts";

/**
 * The ground, its markings and everything standing on the sidewalks.
 *
 * People walk along z = 2.2 and z = 14.95 and cyclists along z = 13.7 (see crowd.ts). Nobody steers
 * around anything, so whatever is added here has to stay clear of those three lines.
 */

const nearCrossing = (x: number, margin = 2.6) => ROAD.crossings.some((crossing) => Math.abs(crossing - x) < margin);

const addGround = ({zones}: SceneKit) => {
  for (let start = -93; start < 247; start += 17) {
    const x = start + 8.5;
    zones.at(x).solid
      .add(box(17.02, 1, 30.4), "#fff3da", x, -1, 1.2)
      .add(box(17.02, 0.07, 8.5), "#6b5b93", x, 0, 7.4)
      .add(box(17.02, 0.17, 0.34), "#ffffff", x, 0, 3.05)
      .add(box(17.02, 0.17, 0.34), "#ffffff", x, 0, 11.75)
      .add(box(17.02, 0.05, 0.28), "#5a4b80", x, 0.03, 3.36)
      .add(box(17.02, 0.05, 0.28), "#5a4b80", x, 0.03, 11.44)
      .add(box(17.02, 0.03, 1.3), "#7fcdbd", x, 0, 13.7)
      .add(box(17.02, 0.035, 0.06), "#ffffff", x, 0, 13.02)
      .add(box(17.02, 0.035, 0.06), "#ffffff", x, 0, 14.38)
      .add(box(17.02, 0.02, 0.05), "#ead9b6", x, 0, 0.1);
  }
  for (let x = -92; x < 246; x += 2) {
    zones.at(x).solid.add(box(0.04, 0.02, 3), "#efdfbf", x, 0, 1.55).add(box(0.04, 0.02, 1.9), "#efdfbf", x, 0, 15.3);
  }
  for (let x = -92; x < 246; x += 4) {
    if (!nearCrossing(x + 0.9, 3.4)) zones.at(x).solid.add(box(1.9, 0.03, 0.18), "#fff3da", x + 0.9, 0.06, 7.4);
  }
  for (let x = -90; x < 246; x += 11) zones.at(x).solid.add(box(0.9, 0.03, 0.06), "#ffffff", x, 0.02, 13.7);
};

const addCrossings = ({zones}: SceneKit) => {
  for (const x of ROAD.crossings) {
    const {solid} = zones.at(x);
    for (let i = 0; i < 8; i++) solid.add(box(2.3, 0.03, 0.52), "#ffffff", x, 0.06, 3.78 + i * 1.035);
    solid.add(box(0.24, 0.03, 3.7), "#ffffff", x - 2, 0.06, 9.5).add(box(0.24, 0.03, 3.7), "#ffffff", x + 2, 0.06, 5.3);
    for (const z of [2.55, 12.2]) {
      solid.add(box(2.4, 0.035, 0.62), "#ffc927", x, 0, z);
      for (let i = 0; i < 8; i++) solid.add(box(0.1, 0.05, 0.1), "#f0a800", x - 1.05 + i * 0.3, 0, z);
    }
  }
};

/** Direction arrows, manhole covers and drains. */
const addRoadMarkings = ({zones}: SceneKit) => {
  for (const x of [-60, -31, -6, 26, 56, 86, 114, 146, 180, 212]) {
    const {solid} = zones.at(x);
    for (const [z, direction] of [[9.5, 1], [5.3, -1]]) {
      solid
        .add(box(1.5, 0.03, 0.14), "#fff3da", x, 0.06, z)
        .add(
          extrudeProfile([[0, -0.35], [0.62, 0], [0, 0.35]], 0.03, 0.004),
          "#fff3da",
          x + direction * 0.7, 0.075, z,
          -Math.PI / 2, 0, direction < 0 ? Math.PI : 0,
        );
    }
    const coverZ = x % 4 ? 5.3 : 9.5;
    solid
      .add(cylinder(0.42, 0.42, 0.02, 20), "#4f4176", x + 5, 0.065, coverZ)
      .add(new THREE.TorusGeometry(0.32, 0.03, 4, 20), "#7d6cab", x + 5, 0.09, coverZ, Math.PI / 2);
    for (let i = 0; i < 5; i++) solid.add(box(0.05, 0.03, 0.3), "#3d3162", x + 8 + i * 0.13, 0.06, 3.4);
  }
};

const addNearSidewalk = ({zones}: SceneKit) => {
  const spots: ReadonlyArray<readonly [number, "bench" | "planter" | "bicycles" | "hydrant"]> = [
    [-66, "bench"], [-52, "bicycles"], [-38, "planter"], [-27, "bench"], [-14, "hydrant"], [-3, "planter"], [6, "bicycles"],
    [23, "bench"], [35, "planter"], [52, "hydrant"], [63, "bicycles"], [80, "bench"], [92, "planter"], [110, "bicycles"],
    [122, "hydrant"], [140, "bench"], [151, "planter"], [170, "bicycles"], [184, "bench"], [198, "hydrant"], [214, "planter"],
  ];
  for (const [x, kind] of spots) {
    const {solid} = zones.at(x);
    if (kind === "bench") {
      addBench(solid, x, 15.75, Math.PI);
      addBin(solid, x + 1.6, 15.8);
    }
    if (kind === "planter") addPlanter(solid, x, 15.8, 2.4);
    if (kind === "bicycles") {
      for (let i = 0; i < 3; i++) {
        solid.add(new THREE.TorusGeometry(0.4, 0.035, 6, 16, Math.PI), "#cfc6dc", x + i * 0.8, 0.02, 15.8, 0, Math.PI / 2);
      }
      addBicycle(solid, x + 0.2, 15.95, "#ef5f43");
      addBicycle(solid, x + 1.9, 15.8, "#5a68c4");
    }
    if (kind === "hydrant") {
      addHydrant(solid, x, 12.4);
      addPlanter(solid, x + 3, 15.8, 1.6);
      for (let i = 0; i < 3; i++) addPigeon(solid, x - 1 + i * 0.6, 0.01, 15.6 + (i % 2) * 0.4, i * 2);
    }
  }
};

const addBusStop = ({zones}: SceneKit) => {
  const x = 59;
  const {solid} = zones.at(x);
  solid.add(box(4.6, 0.1, 1.2), "#e4d3f2", x, 0, 12.35).add(roundedBox(4.8, 0.14, 1.5, 0.05), "#5a3f86", x, 2.7, 12.45);
  for (const side of [-2.1, 2.1]) solid.add(cylinder(0.06, 0.06, 2.7, 8), INK, x + side, 0, 12.85);
  addBench(solid, x - 0.3, 12.5, Math.PI);
  solid
    .add(cylinder(0.05, 0.05, 3, 8), INK, x + 3, 0, 12.4)
    .add(roundedBox(0.8, 0.8, 0.08, 0.1), "#ef5f43", x + 3, 2.6, 12.4)
    .add(roundedBox(0.5, 0.3, 0.1, 0.05), "#ffffff", x + 3, 2.85, 12.42);
};

const addBystanders = ({zones, people}: SceneKit) => {
  const bystanders: ReadonlyArray<readonly [number, number, StandingLook]> = [
    [7.2, 1.3, {shirt: "#ef5f43", holding: "phone"}],
    [20.4, 1.2, {shirt: "#ffd05a", turn: 0.7}],
    [21.3, 1.4, {shirt: "#5a68c4", turn: -0.8}],
    [49.5, 1.3, {shirt: "#3aa6a0", holding: "coffee"}],
    [77.7, 1.4, {shirt: "#ef5f43", accessory: "backpack"}],
    [107.8, 1.2, {shirt: "#8a4270", holding: "sheet"}],
    [126.6, 1.3, {shirt: "#5a68c4"}],
    [-10, 1.5, {shirt: "#3aa6a0", holding: "coffee"}],
    [-26, 1.4, {shirt: "#ffd05a"}],
    [-52, 15.7, {shirt: "#5a68c4"}],
    [197, 1, {shirt: "#ef5f43", holding: "phone"}],
  ];
  for (const [x, z, look] of bystanders) people.add(zones.at(x).solid, x, z, look);
  addDog(zones.at(-24.8).solid, -24.8, 1.5, "#f0dcc0", 0.4);
  addDog(zones.at(108.9).solid, 108.9, 1.4, "#5a3322", 2.6, 0.8);
  for (const [x, z] of [[10.5, 1.3], [11.1, 1.6], [11.4, 1.1], [52.5, 1], [53, 1.4], [136.5, 1.2], [137.2, 1.5]]) {
    addPigeon(zones.at(x).solid, x, 0.01, z, x * 3);
  }
};

const addNewsstand = ({zones}: SceneKit) => {
  const x = -19.5;
  const {solid, bulbs} = zones.at(x);
  solid.add(roundedBox(3, 2.5, 1.8, 0.1), "#3aa6a0", x, 0, -0.9).add(roundedBox(3.6, 0.2, 2.6, 0.08), "#1d4f4c", x, 2.5, -0.7);
  for (let i = 0; i < 5; i++) solid.add(box(0.7, 0.06, 0.9), i % 2 ? "#fff" : "#ef5f43", x - 1.4 + i * 0.7, 2.3, 0.5, 0.4);
  solid.add(box(2.5, 0.9, 0.1), "#1d4f4c", x, 1.2, 0.02);
  for (let i = 0; i < 10; i++) {
    const upper = i > 4;
    solid.add(
      box(0.4, 0.5, 0.03),
      ["#ffd05a", "#ff8fa9", "#ffffff", "#8fc6ee", "#ef5f43"][i % 5],
      x - 1 + (i % 5) * 0.5, 0.15 + (upper ? 0.55 : 0), 0.08 - (upper ? 0.06 : 0),
      -0.15,
    );
  }
  bulbs.add(box(2.2, 0.06, 0.06), "#fff", x, 2.1, 0.05);
};

export const addStreet = (kit: SceneKit) => {
  const {zones} = kit;
  addGround(kit);
  addCrossings(kit);
  addRoadMarkings(kit);
  for (let x = -80; x < 240; x += 14) addLamp(kit, x + (nearCrossing(x) ? 3 : 0), 12.45);
  for (const x of [-34, -22, 18.5, 41, 47, 71, 75.5, 100, 105.5, 129, 135, 157]) {
    addTree(zones.at(x).solid, x, -1.6 + Math.sin(x) * 0.6, 0.95 + Math.abs(Math.sin(x * 3)) * 0.22);
  }
  for (const x of [-46, -58, -72, 204, 216, 230]) addTree(zones.at(x).solid, x, -2.4, 1.15);
  addNearSidewalk(kit);
  addBusStop(kit);
  addBystanders(kit);
  for (const [x, z] of [[-18, 1.2], [24.2, 0.6], [80.5, 0.8], [111.5, 0.4]]) addBin(zones.at(x).solid, x, z);
  for (const [x, z] of [[-15, 1], [38.2, 0.8], [98.2, 0.6]]) addHydrant(zones.at(x).solid, x, z);
  addNewsstand(kit);
};

/** Two poles per crossing, each with lights for the drivers and a smaller pair for whoever is waiting. */
export const createTrafficLights = ({scene, materials, zones}: SceneKit) => {
  const poles = ROAD.crossings.map((crossing) => {
    const {solid} = zones.at(crossing);
    return ([[crossing - 2.3, 12.05, 1], [crossing + 2.3, 2.72, -1]] as const).map(([x, z, side]) => {
      solid
        .add(cylinder(0.07, 0.1, 3.1, 8), INK, x, 0, z)
        .add(roundedBox(0.36, 1.06, 0.36, 0.08), INK, x, 2.5, z)
        .add(cylinder(0.16, 0.2, 0.2, 10), "#ffd05a", x, 0, z)
        .add(roundedBox(0.26, 0.5, 0.26, 0.05), "#3a2a4a", x, 1.5, z);
      /* Seen from the sidewalk and from the road, so each lamp is two spheres. */
      const createLamp = (y: number, lamp: (typeof materials)["red"], radius = 0.12) => {
        const front = new THREE.Mesh(ball(radius, 2), lamp[0]);
        front.position.set(x, y, z + 0.17);
        const back = new THREE.Mesh(ball(radius, 2), lamp[0]);
        back.position.set(x + side * 0.17, y, z);
        scene.add(front, back);
        return (on: boolean) => {
          front.material = back.material = lamp[on ? 1 : 0];
        };
      };
      return {
        red: createLamp(3.36, materials.red),
        amber: createLamp(3.04, materials.amber),
        green: createLamp(2.72, materials.green),
        stand: createLamp(1.86, materials.red, 0.085),
        walk: createLamp(1.65, materials.green, 0.085),
      };
    });
  });

  return {
    update: (lights: ReadonlyArray<{phase: "green" | "amber" | "red"}>) => {
      poles.forEach((pair, index) => {
        const {phase} = lights[index];
        for (const pole of pair) {
          pole.red(phase === "red");
          pole.amber(phase === "amber");
          pole.green(phase === "green");
          pole.stand(phase !== "red");
          pole.walk(phase === "red");
        }
      });
    },
  };
};
