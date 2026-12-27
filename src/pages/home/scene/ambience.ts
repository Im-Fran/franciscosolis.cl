import * as THREE from "three";
import {Batch} from "./batch.ts";
import {ball} from "./geometry.ts";
import type {Frame, SceneKit} from "./kit.ts";
import {random} from "./math.ts";

const PETALS = 36;
const FIREFLIES = 26;

const createBird = (material: THREE.Material) => {
  const group = new THREE.Group();
  const wings = [1, -1].map((side) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute([0.16, 0, 0, -0.2, 0, 0, -0.08, 0.05, side * 0.95], 3));
    const wing = new THREE.Mesh(geometry, material);
    group.add(wing);
    return wing;
  });
  return {group, wings};
};

/** Clouds and birds by day, fireflies by night, and jacaranda petals always. They follow the camera. */
export const createAmbience = ({scene, materials}: SceneKit) => {
  const clouds = Array.from({length: 6}, (_, i) => {
    const puffs = new Batch();
    for (const [x, y, z, radius] of [
      [0, 0, 0, 1.5], [1.6, -0.2, 0.2, 1.1], [-1.6, -0.3, 0, 1.15], [0.6, 0.5, -0.3, 1.1], [-0.8, 0.45, 0.2, 0.95], [2.5, -0.4, 0, 0.7],
    ]) puffs.add(ball(radius, 3), "#fff", x, y, z);
    const mesh = puffs.toMesh(materials.solid, false);
    const x = 24 + i * 33;
    mesh.position.set(x, 17 + (i % 3) * 2, -13);
    scene.add(mesh);
    return {mesh, x};
  });

  const birdMaterial = new THREE.MeshBasicMaterial({color: "#4a3374", side: THREE.DoubleSide});
  const birds = Array.from({length: 5}, () => createBird(birdMaterial));
  scene.add(...birds.map(({group}) => group));

  const petals = new THREE.InstancedMesh(
    new THREE.CircleGeometry(0.1, 5),
    new THREE.MeshBasicMaterial({color: "#b9a2ec", side: THREE.DoubleSide}),
    PETALS,
  );
  const fireflies = new THREE.InstancedMesh(
    ball(0.055, 1),
    new THREE.MeshBasicMaterial({color: "#ffe58a", transparent: true}),
    FIREFLIES,
  );
  petals.frustumCulled = fireflies.frustumCulled = false;
  scene.add(petals, fireflies);

  const matrix = new THREE.Matrix4();
  const position = new THREE.Vector3();
  const rotation = new THREE.Euler();
  const quaternion = new THREE.Quaternion();
  const scale = new THREE.Vector3();

  return {
    update: ({time, stop, motion, focusX, weights: {night}}: Frame) => {
      clouds.forEach(({mesh, x}, k) => {
        mesh.position.x = x + Math.sin(time * 0.1 + k) * 4 - stop * 2;
        mesh.visible = night < 0.95;
        mesh.scale.setScalar(1 - night);
      });

      birds.forEach(({group, wings}, k) => {
        group.visible = night < 0.5 && motion === "full";
        const angle = time * 0.32 + k * 0.22;
        group.position.set(
          focusX + 9 + Math.cos(angle) * (8 + k * 0.6),
          16 + k * 0.7 + Math.sin(angle * 2) * 1.2,
          -17 + Math.sin(angle) * 4,
        );
        group.rotation.y = -angle - Math.PI / 2;
        const flap = Math.sin(time * 9 + k * 1.3) * 0.6;
        wings[0].rotation.x = -flap;
        wings[1].rotation.x = flap;
      });

      petals.visible = motion === "full";
      if (petals.visible) {
        for (let k = 0; k < PETALS; k++) {
          const t = (time * 0.09 + random(k)) % 1;
          position.set(
            focusX - 26 + random(k + 90) * 52 + Math.sin(time * 0.7 + k) * 1.2 + t * 4,
            7.5 * (1 - t) + 0.05,
            -3 + random(k + 50) * 8,
          );
          quaternion.setFromEuler(rotation.set(time * 1.4 + k, time + k * 2, 0));
          petals.setMatrixAt(k, matrix.compose(position, quaternion, scale.setScalar(Math.min(1, (1 - t) * 8, t * 8))));
        }
        petals.instanceMatrix.needsUpdate = true;
      }

      fireflies.visible = night > 0.3;
      if (fireflies.visible) {
        quaternion.identity();
        for (let k = 0; k < FIREFLIES; k++) {
          position.set(
            focusX - 15 + random(k) * 30 + Math.sin(time * 0.4 + k) * 2,
            0.7 + random(k + 7) * 2.6 + Math.sin(time * 0.9 + k * 2) * 0.4,
            -6 + random(k + 30) * 8,
          );
          const glow = 0.35 + 0.65 * Math.max(0, Math.sin(time * 1.7 + k * 1.9));
          fireflies.setMatrixAt(k, matrix.compose(position, quaternion, scale.setScalar(glow)));
        }
        fireflies.instanceMatrix.needsUpdate = true;
        fireflies.material.opacity = night;
      }
    },
  };
};
