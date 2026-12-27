import type * as THREE from "three";
import type {SceneMotion} from "@/lib/a11y/preferences.ts";
import type {SceneMaterials} from "./materials.ts";
import type {People} from "./people.ts";
import type {Signs} from "./signs.ts";
import type {SkyWeights} from "./sun.ts";
import type {Zones} from "./zones.ts";

/** World x of each stop. The first two share the office: the intro and its own story. */
export const STOP_X = [0, 0, 30, 58, 88, 117, 146, 176];

/** What every builder needs to add its part to the scene. */
export type SceneKit = {
  scene: THREE.Scene;
  materials: SceneMaterials;
  signs: Signs;
  people: People;
  zones: Zones;
};

/** What a part of the scene may need to animate itself, computed once per frame. */
export type Frame = {
  /** Seconds of ambient animation. Only advances with full motion. */
  time: number;
  /** Position along the tour, fractional between two stops. */
  stop: number;
  motion: SceneMotion;
  /** World x the camera is looking at. */
  focusX: number;
  weights: SkyWeights;
  /** 0 with the street lights off, 1 with all of them on. */
  lights: number;
};

/** One stop's building. */
export type Shop = {group: THREE.Group; update?: (frame: Frame) => void};
