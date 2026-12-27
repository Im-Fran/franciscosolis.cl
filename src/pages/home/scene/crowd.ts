import * as THREE from "three";
import {addDog} from "./animals.ts";
import {Batch} from "./batch.ts";
import {addBicycle} from "./furniture.ts";
import type {SceneKit} from "./kit.ts";
import {lerp, wrap} from "./math.ts";
import {clothesColor, figureParts, passerbyLook, type Look} from "./people.ts";
import {ROAD, type CrosserState} from "./traffic.ts";

/** Everybody on the move: along the sidewalks, over the crossings and on the bike lane. */

type Walker = {group: THREE.Group; body: THREE.Object3D; limbs: THREE.Object3D[]};

const onRing = (x: number) => wrap(x - ROAD.startX, ROAD.length) + ROAD.startX;

export const createCrowd = ({scene, materials}: SceneKit) => {
  const createWalker = (look: Look, addCompanion?: (batch: Batch) => void): Walker => {
    const {body, leg, arm} = figureParts(look);
    addCompanion?.(body);
    const group = new THREE.Group();
    const bodyMesh = body.toMesh(materials.solid);
    group.add(bodyMesh);
    const limbs = ([[leg, -0.13, 0.75, 0], [leg, 0.13, 0.75, 0], [arm, -0.31, 1.3, -0.13], [arm, 0.31, 1.3, 0.13]] as const).map(
      ([part, x, y, splay]) => {
        const mesh = part.toMesh(materials.solid);
        mesh.position.set(x, y, 0);
        mesh.rotation.z = splay;
        group.add(mesh);
        return mesh;
      },
    );
    scene.add(group);
    return {group, body: bodyMesh, limbs};
  };

  const stride = ({body, limbs}: Walker, phase: number, amount = 1) => {
    const swing = Math.sin(phase) * 0.62 * amount;
    limbs[0].rotation.x = swing;
    limbs[1].rotation.x = -swing;
    limbs[2].rotation.x = -swing * 0.8;
    limbs[3].rotation.x = swing * 0.8;
    body.position.y = Math.abs(Math.cos(phase)) * 0.045 * amount;
  };

  /* One speed per sidewalk, so nobody ever catches up with whoever is ahead. Dogs go in front. */
  const walkers = [
    ...Array.from({length: 9}, (_, i) => ({
      ...createWalker(
        passerbyLook(i),
        i % 4 === 1 ? (batch) => addDog(batch, 0, 1.25, i % 8 === 1 ? "#f0dcc0" : "#a8652e", -Math.PI / 2, 0.9) : undefined,
      ),
      x: -88 + i * 36.6,
      z: 2.2,
      direction: 1,
      phase: i,
    })),
    ...Array.from({length: 8}, (_, i) => ({
      ...createWalker(passerbyLook(i + 4)),
      x: -70 + i * 41.2,
      z: 14.95,
      direction: -1,
      phase: i * 2,
    })),
  ];

  const crossers = ROAD.crossings.flatMap((_, crossing) =>
    ([0, 1] as const).map((side) => ({
      ...createWalker(passerbyLook(crossing * 2 + side + 1)),
      crossing,
      side,
      offset: side ? 0.62 : -0.62,
    })),
  );

  const cyclists = Array.from({length: 4}, (_, i) => {
    const {body, leg, arm} = figureParts({...passerbyLook(i + 2), style: "helmet", hat: clothesColor(i + 3), accessory: "backpack"});
    const group = new THREE.Group();
    const solid = new Batch();
    addBicycle(solid, 0, 0, clothesColor(i));
    const rider = new Batch().merge(body).merge(arm, -0.28, 1.3, 0, -1.1).merge(arm, 0.28, 1.3, 0, -1.1);
    solid.merge(rider, -0.24, 0.3, 0, 0, Math.PI / 2, -0.22, 0.9);
    group.add(solid.toMesh(materials.solid));
    const legs = [-0.12, 0.12].map((z) => {
      const mesh = new Batch().merge(leg, 0, 0, 0, 0, Math.PI / 2).toMesh(materials.solid);
      mesh.position.set(-0.16, 0.98, z);
      mesh.scale.setScalar(0.9);
      group.add(mesh);
      return mesh;
    });
    scene.add(group);
    return {group, legs, x: -80 + i * 82.5};
  });

  return {
    /** Who crosses where, for the traffic simulation to drive. */
    crosserSpecs: crossers.map(({crossing, side}) => ({crossing, side})),
    /** `time` is the street's clock: it stands still when motion is stopped. */
    update: (time: number, states: readonly CrosserState[]) => {
      crossers.forEach((crosser, index) => {
        const {side, progress, walking} = states[index];
        const [from, to] = side ? [12.3, 2.92] : [2.92, 12.3];
        const onRoad = walking && progress > 0.03 && progress < 0.97;
        crosser.group.position.set(ROAD.crossings[crosser.crossing] + crosser.offset, onRoad ? 0.07 : 0, lerp(from, to, progress));
        crosser.group.rotation.y = side ? Math.PI : 0;
        stride(crosser, time * 7 + crosser.crossing, walking ? 1 : 0);
      });
      for (const walker of walkers) {
        walker.group.position.set(onRing(walker.x + walker.direction * time * 1.05), 0, walker.z);
        walker.group.rotation.y = (walker.direction * Math.PI) / 2;
        stride(walker, time * 6 + walker.phase);
      }
      cyclists.forEach((cyclist, index) => {
        cyclist.group.position.set(onRing(cyclist.x + time * 3.3), 0.03, 13.7);
        cyclist.legs.forEach((mesh, side) => {
          const angle = time * 5 + index + side * Math.PI;
          mesh.rotation.z = 0.55 + Math.sin(angle) * 0.32;
          mesh.position.y = 0.98 + Math.cos(angle) * 0.03;
        });
      });
    },
  };
};
