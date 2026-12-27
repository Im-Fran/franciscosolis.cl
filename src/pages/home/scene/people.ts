import * as THREE from "three";
import {Batch} from "./batch.ts";
import {ball, box, cylinder, INK, roundedBox} from "./geometry.ts";
import {random} from "./math.ts";

const HAIR_STYLES = ["short", "long", "bun", "curly", "cap"] as const;

export type Look = {
  shirt?: string;
  pants?: string;
  skin?: string;
  hair?: string;
  style?: (typeof HAIR_STYLES)[number] | "helmet";
  shoes?: string;
  accessory?: "none" | "backpack" | "bag" | "apron" | "tie" | "scarf" | "vest" | "headphones";
  /** Colour of the backpack, bag or scarf. */
  accent?: string;
  /** Colour of the cap or helmet. */
  hat?: string;
  holding?: "coffee" | "phone" | "sheet" | "box" | "tray";
};

/** Body, one leg and one arm, apart so whoever poses them can turn each at its joint. */
export const figureParts = (look: Look) => {
  const {shirt = "#5a68c4", pants = INK, skin = "#e8b48f", hair = INK, style = "short", shoes = "#ffffff", accessory} = look;
  const body = new Batch();
  const leg = new Batch();
  const arm = new Batch();

  leg
    .add(cylinder(0.105, 0.125, 0.6, 10), pants, 0, -0.62, 0)
    .add(roundedBox(0.2, 0.13, 0.36, 0.05), shoes, 0, -0.72, 0.06)
    .add(box(0.2, 0.03, 0.37), "#d9cfe2", 0, -0.73, 0.06);
  arm
    .add(new THREE.CapsuleGeometry(0.078, 0.3, 4, 8), shirt, 0, -0.19, 0)
    .add(new THREE.CapsuleGeometry(0.062, 0.14, 4, 8), skin, 0, -0.42, 0.02)
    .add(ball(0.082, 1), skin, 0, -0.55, 0.03);
  body
    .add(cylinder(0.235, 0.27, 0.6, 16), shirt, 0, 0.7, 0)
    .add(ball(0.235, 2), shirt, 0, 1.27, 0)
    .add(cylinder(0.262, 0.262, 0.07, 16), "#3a2a4a", 0, 0.69, 0)
    .add(cylinder(0.085, 0.095, 0.16, 8), skin, 0, 1.42, 0)
    .add(ball(0.27, 3), skin, 0, 1.74, 0);
  for (const side of [-1, 1]) {
    body.add(ball(0.05, 1), skin, side * 0.265, 1.73, 0).add(ball(0.032, 1), "#20142e", side * 0.095, 1.78, 0.245);
  }
  body.add(ball(0.035, 1), skin, 0, 1.72, 0.27).add(box(0.11, 0.022, 0.03), "#a8473f", 0, 1.625, 0.243);

  const addCap = (color: string, radius = 0.29, sweep = 1.45) =>
    body.add(new THREE.SphereGeometry(radius, 18, 10, 0, 7, 0, sweep), color, 0, 1.76, -0.025, -0.18);
  addCap(hair);
  if (style === "long") body.add(new THREE.CapsuleGeometry(0.2, 0.36, 4, 12), hair, 0, 1.52, -0.15);
  if (style === "bun") body.add(ball(0.15, 2), hair, 0, 2.07, -0.08);
  if (style === "curly") {
    for (const [x, y, z] of [
      [0, 0.24, 0], [0.19, 0.17, 0.05], [-0.19, 0.17, 0.05], [0, 0.2, 0.17],
      [0.12, 0.17, -0.17], [-0.12, 0.17, -0.17], [0.23, 0.03, -0.08], [-0.23, 0.03, -0.08],
    ]) body.add(ball(0.125, 1), hair, x, 1.77 + y, z);
  }
  if (style === "cap") {
    const hat = look.hat ?? "#ef5f43";
    addCap(hat, 0.3).add(roundedBox(0.36, 0.05, 0.24, 0.02), hat, 0, 1.8, 0.31);
  }
  if (style === "helmet") {
    const hat = look.hat ?? "#ffd05a";
    addCap(hat, 0.315, 1.6).add(cylinder(0.36, 0.36, 0.03, 18), hat, 0, 1.77, 0);
  }

  if (accessory === "backpack") {
    body
      .add(roundedBox(0.4, 0.54, 0.22, 0.08), look.accent ?? "#ef5f43", 0, 0.8, -0.32)
      .add(roundedBox(0.26, 0.2, 0.1, 0.04), "#ffffff", 0, 0.86, -0.45);
  }
  if (accessory === "bag") {
    body
      .add(roundedBox(0.34, 0.3, 0.13, 0.05), look.accent ?? "#8a4270", 0.39, 0.55, 0)
      .add(new THREE.TorusGeometry(0.13, 0.018, 5, 14), look.accent ?? "#8a4270", 0.39, 0.88, 0);
  }
  if (accessory === "apron") body.add(roundedBox(0.36, 0.62, 0.06, 0.02), "#ffffff", 0, 0.64, 0.25);
  if (accessory === "tie") body.add(box(0.09, 0.34, 0.04), "#ef5f43", 0, 0.93, 0.25);
  if (accessory === "scarf") {
    body.add(new THREE.TorusGeometry(0.19, 0.065, 8, 18), look.accent ?? "#ffd05a", 0, 1.42, 0, Math.PI / 2);
  }
  if (accessory === "vest") {
    body
      .add(cylinder(0.285, 0.31, 0.46, 16), "#ff8b2e", 0, 0.82, 0)
      .add(cylinder(0.29, 0.312, 0.07, 16), "#fff6c9", 0, 0.94, 0);
  }
  if (accessory === "headphones") {
    body
      .add(new THREE.TorusGeometry(0.3, 0.03, 6, 18, Math.PI), "#ffffff", 0, 1.76, 0)
      .add(ball(0.085, 1), "#ffffff", 0.3, 1.74, 0)
      .add(ball(0.085, 1), "#ffffff", -0.3, 1.74, 0);
  }
  return {body, leg, arm};
};

export type Pose = {
  leftArm?: number;
  rightArm?: number;
  leftLeg?: number;
  rightLeg?: number;
  /** Half the distance between the legs, how high the hips are, and how far forward. */
  hips?: {x?: number; y?: number; z?: number};
  /** Half the distance between the shoulders, and how far the arms splay. */
  shoulders?: {x?: number; splay?: number};
};

/** A figure in one piece, its joints turned to a pose. */
export const posedFigure = (look: Look, pose: Pose) => {
  const {body, leg, arm} = figureParts(look);
  const {x: hipX = 0.13, y: hipY = 0.75, z: hipZ = 0} = pose.hips ?? {};
  const {x: shoulderX = 0.3, splay = 0} = pose.shoulders ?? {};
  return new Batch()
    .merge(body)
    .merge(leg, -hipX, hipY, hipZ, pose.leftLeg ?? 0)
    .merge(leg, hipX, hipY, hipZ, pose.rightLeg ?? 0)
    .merge(arm, -shoulderX, 1.3, 0, pose.leftArm ?? 0, 0, -splay)
    .merge(arm, shoulderX, 1.3, 0, pose.rightArm ?? 0, 0, splay);
};

const addHeldItem = (figure: Batch, item: NonNullable<Look["holding"]>) => {
  switch (item) {
    case "coffee":
      figure
        .add(cylinder(0.075, 0.055, 0.17, 10), "#ffffff", 0.32, 1.06, 0.55)
        .add(cylinder(0.08, 0.08, 0.03, 10), "#5a2b18", 0.32, 1.22, 0.55);
      break;
    case "phone":
      figure.add(roundedBox(0.13, 0.24, 0.03, 0.01), "#1b1426", 0.3, 1.12, 0.53, -0.5);
      break;
    case "sheet":
      figure.add(box(0.42, 0.56, 0.025), "#fffdf8", 0.1, 0.98, 0.5, -0.35);
      break;
    case "box":
      figure
        .add(roundedBox(0.56, 0.42, 0.42, 0.04), "#e0a56b", 0, 0.93, 0.5)
        .add(box(0.12, 0.43, 0.43), "#fff3da", 0, 0.93, 0.5);
      break;
    case "tray":
      figure
        .add(cylinder(0.3, 0.3, 0.03, 18), "#c9c2d6", 0.3, 1.12, 0.5)
        .add(cylinder(0.08, 0.06, 0.13, 10), "#fff", 0.36, 1.15, 0.5)
        .add(cylinder(0.08, 0.06, 0.13, 10), "#fff", 0.2, 1.15, 0.44);
  }
};

export const SKIN_TONES = ["#f0c4a0", "#e8b48f", "#c98d68", "#a56b48", "#e0ab88"];
export const HAIR_COLORS = ["#2b1b3d", "#1a1320", "#6a3520", "#a8652e", "#4a2c22"];
const STANDING_ACCESSORIES = ["none", "backpack", "bag", "none", "scarf"] as const;

export type StandingLook = Look & {turn?: number; leftArm?: number; rightArm?: number};

/**
 * Places people standing still, varying whatever the caller leaves open by how many came before —
 * so the cast depends on the order the scene is built in, and is the same on every visit.
 */
export const createPeople = () => {
  let count = 3;
  const add = (batch: Batch, x: number, z: number, look: StandingLook = {}) => {
    const n = count++;
    const {turn = (random(n) - 0.5) * 1.6, leftArm, rightArm, ...rest} = look;
    const full: Look = {
      hair: HAIR_COLORS[(n * 3) % 5],
      style: HAIR_STYLES[n % 5],
      shoes: n % 3 ? "#ffffff" : "#ef5f43",
      accessory: STANDING_ACCESSORIES[(n * 2) % 5],
      ...rest,
      skin: rest.skin ?? SKIN_TONES[n % 5],
    };
    const figure = posedFigure(full, {
      leftArm: leftArm ?? (full.holding ? -1.05 : 0.12),
      rightArm: rightArm ?? (full.holding ? -1.05 : -0.18),
      shoulders: {splay: 0.13},
    });
    if (full.holding) addHeldItem(figure, full.holding);
    batch.merge(figure, x, 0, z, 0, turn);
  };
  return {
    add,
    /** Passes over one variation. */
    skip: () => {
      count += 1;
    },
  };
};

export type People = ReturnType<typeof createPeople>;

const CLOTHES = ["#ef5f43", "#5a68c4", "#3aa6a0", "#ffd05a", "#8a4270", "#ff8fa9", "#ffffff", "#7a5aa4"];
const WALKING_ACCESSORIES = ["backpack", "none", "bag", "scarf", "headphones"] as const;

export const clothesColor = (index: number) => CLOTHES[index % 8];

/** The look of somebody on the move, by index. */
export const passerbyLook = (index: number): Look => ({
  shirt: clothesColor(index),
  pants: [INK, "#4d5f9b", "#6e4a3c", "#3a2a4a"][index % 4],
  skin: SKIN_TONES[index % 5],
  hair: HAIR_COLORS[(index * 2) % 5],
  style: HAIR_STYLES[(index * 3) % 5],
  shoes: index % 2 ? "#ffffff" : "#ef5f43",
  accessory: WALKING_ACCESSORIES[index % 5],
  accent: clothesColor(index + 3),
});
