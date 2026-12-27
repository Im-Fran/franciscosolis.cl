import * as THREE from "three";
import {Batch} from "./batch.ts";
import type {SceneMaterials} from "./materials.ts";

export type Zone = {solid: Batch; litWindows: Batch; darkWindows: Batch; bulbs: Batch};

const ZONE_WIDTH = 28;

/** The street, split into slices along x so three.js can skip the ones out of view. */
export const createZones = () => {
  const zones = new Map<number, Zone>();
  return {
    at: (x: number): Zone => {
      const key = Math.floor((x + 100) / ZONE_WIDTH);
      let zone = zones.get(key);
      if (!zone) {
        zone = {solid: new Batch(), litWindows: new Batch(), darkWindows: new Batch(), bulbs: new Batch()};
        zones.set(key, zone);
      }
      return zone;
    },
    /** Turns everything gathered into meshes. Nothing can be added afterwards. */
    flush: (scene: THREE.Scene, materials: SceneMaterials) => {
      for (const zone of zones.values()) {
        scene.add(zone.solid.toMesh(materials.solid));
        if (!zone.litWindows.isEmpty) scene.add(zone.litWindows.toMesh(materials.litWindow, false));
        if (!zone.darkWindows.isEmpty) scene.add(zone.darkWindows.toMesh(materials.darkWindow, false));
        if (!zone.bulbs.isEmpty) scene.add(zone.bulbs.toMesh(materials.bulb, false));
      }
      zones.clear();
    },
  };
};

export type Zones = ReturnType<typeof createZones>;
