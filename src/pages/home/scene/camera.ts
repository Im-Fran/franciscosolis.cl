import * as THREE from "three";
import {STOP_X} from "./kit.ts";
import {lerp, smoothstep} from "./math.ts";

/** How each stop is framed: half the height in view, height of the point looked at, and turn. */
const SHOTS = [
  [16.5, 2, 0.1], [13.5, 6.6, 0.5], [11.5, 3.2, 0.5], [13.5, 3.6, 0.72],
  [12.5, 4.6, 0.5], [13.5, 5.4, 0.55], [13, 3.8, 0.5], [10.5, 2.2, 0.16],
];

const DISTANCE = 90;

/** What the camera is showing, for the sky to pin the sun and the moon to it. */
export type View = {
  focusX: number;
  halfHeight: number;
  /** How far the picture is shifted to leave room for the text. */
  shiftX: number;
  shiftY: number;
  aspect: number;
  isPortrait: boolean;
};

export const createCamera = () => {
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -200, 400);
  const target = new THREE.Vector3();

  return {
    camera,
    /** `tiltX` and `tiltY` follow the pointer, from -0.5 to 0.5. */
    update: (stop: number, aspect: number, tiltX: number, tiltY: number): View => {
      const index = Math.min(6, Math.floor(stop));
      const shot = (key: number) => lerp(SHOTS[index][key], SHOTS[index + 1][key], stop - index);
      const isPortrait = aspect < 1;
      const intro = smoothstep(0, 1, stop);

      const focusX = lerp(STOP_X[index], STOP_X[index + 1], stop - index);
      const zoom = isPortrait ? lerp(1.45, 1.36, intro) : aspect < 1.35 ? 1.12 : 1;
      const halfHeight = shot(0) * zoom;
      target.set(focusX, shot(1), -2.5);

      /* The text sits on the left in landscape, and below the building in portrait. */
      const shiftX = isPortrait ? 0 : halfHeight * aspect * (stop < 1 ? lerp(0.46, 0.4, stop) : 0.4);
      const [introY, storyY, plazaY] = (isPortrait ? [-0.68, 0.36, -0.34] : [-0.7, 0, -0.36]).map((share) => share * halfHeight);
      const shiftY = stop < 1 ? lerp(introY, storyY, intro) : stop > 6.6 ? lerp(storyY, plazaY, (stop - 6.6) / 0.4) : storyY;

      camera.left = -halfHeight * aspect - shiftX;
      camera.right = halfHeight * aspect - shiftX;
      camera.top = halfHeight - shiftY;
      camera.bottom = -halfHeight - shiftY;

      const turn = shot(2) + tiltX * 0.12;
      const elevation = 0.5 + tiltY * 0.05;
      camera.position.set(
        target.x + Math.sin(turn) * Math.cos(elevation) * DISTANCE,
        target.y + Math.sin(elevation) * DISTANCE,
        target.z + Math.cos(turn) * Math.cos(elevation) * DISTANCE,
      );
      camera.lookAt(target);
      camera.updateProjectionMatrix();
      return {focusX, halfHeight, shiftX, shiftY, aspect, isPortrait};
    },
  };
};
