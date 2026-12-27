import * as THREE from "three";
import type {View} from "./camera.ts";
import type {Frame, SceneKit} from "./kit.ts";
import {clamp, lerp, random, smoothstep} from "./math.ts";
import {type SkyMode, type SkyWeights, skyWeights, type Sun, targetSun} from "./sun.ts";

const TRANSITION_MS = 2200;

const palette = <Key extends string>(colors: Record<Key, string>) =>
  Object.fromEntries(Object.entries<string>(colors).map(([key, color]) => [key, new THREE.Color(color)])) as Record<Key, THREE.Color>;

/** The sky's colour at each stop. */
const BACKGROUNDS = {
  day: ["#ffd05a", "#ffd05a", "#ffc857", "#8fd0f2", "#ffbf80", "#a9b4ee", "#f7b7c8", "#ffd05a"],
  dawn: ["#ffc1a6", "#ffc1a6", "#ffb3a8", "#c9b8ee", "#ffcba0", "#b9b3ea", "#f3b3c8", "#ffc1a6"],
  dusk: ["#f58a5c", "#f58a5c", "#ee7a68", "#c9719b", "#f0925a", "#9a6bb5", "#d76a86", "#f0855c"],
  night: ["#2c1f5c", "#2c1f5c", "#2a2160", "#1f2a66", "#3a2058", "#252466", "#33205a", "#2f1f58"],
};

/** Everything the time of day changes: the background, the lights, the windows and what is up in the sky. */
export const createSky = ({scene, materials}: SceneKit, camera: THREE.Camera, pixelRatio: number, initialMode: SkyMode) => {
  let mode = initialMode;
  let sun: Sun = targetSun(mode);
  let transition: {from: Sun; startedAt: number} | null = null;

  /* ---------- Lights ---------- */
  const ambient = new THREE.HemisphereLight("#ffffff", "#ffc9a0", 1.9);
  const directional = new THREE.DirectionalLight("#fff2d8", 2.6);
  directional.castShadow = true;
  directional.shadow.mapSize.set(2048, 2048);
  Object.assign(directional.shadow.camera, {left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 160});
  directional.shadow.bias = -0.0006;
  directional.shadow.normalBias = 0.06;
  /** A single light stands for all the lamps: it follows the camera. */
  const streetGlow = new THREE.PointLight("#ffc27a", 0, 26, 1.4);

  const groundShadow = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.ShadowMaterial({opacity: 0.2, color: "#4a2060"}));
  groundShadow.rotation.x = -Math.PI / 2;
  groundShadow.position.y = -1.01;
  groundShadow.receiveShadow = true;
  scene.add(ambient, directional, directional.target, streetGlow, groundShadow, camera);

  /* ---------- Sun, moon and stars, pinned to the camera ---------- */
  const celestial = new THREE.Group();
  camera.add(celestial);
  const createDisc = (radius: number, color: string, z: number, x = 0, y = 0) => {
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 48),
      new THREE.MeshBasicMaterial({color, transparent: true, depthWrite: false}),
    );
    disc.position.set(x, y, z);
    return disc;
  };
  const sunDiscs = [createDisc(0.3, "#fff2b8", -302), createDisc(0.225, "#fff6d2", -301), createDisc(0.16, "#fffbe8", -300)];
  const moonDiscs = [
    createDisc(0.21, "#8f82d6", -302),
    createDisc(0.135, "#fff1cf", -301),
    createDisc(0.03, "#e6d3b0", -300, 0.045, 0.05),
    createDisc(0.02, "#e6d3b0", -300, -0.05, 0.02),
    createDisc(0.025, "#e6d3b0", -300, 0, -0.06),
  ];
  const moon = new THREE.Group().add(...moonDiscs);
  const stars = [0, 1, 2].map((k) => {
    const points = Array.from({length: 60}, (_, i) => [random(i * 3 + k * 200) * 5 - 2.5, random(i * 5 + k * 90) * 1.25 - 0.25, -305]);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(points.flat(), 3));
    const layer = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({size: (2 + k * 0.8) * pixelRatio, sizeAttenuation: false, color: "#fff6e0", transparent: true, depthWrite: false}),
    );
    layer.frustumCulled = false;
    return layer;
  });
  celestial.add(...sunDiscs, moon, ...stars);

  /* ---------- Colours ---------- */
  const backgrounds = Object.fromEntries(
    Object.entries(BACKGROUNDS).map(([key, colors]) => [key, colors.map((color) => new THREE.Color(color))]),
  ) as Record<keyof typeof BACKGROUNDS, THREE.Color[]>;
  const windowTones = palette({off: "#bfe0f5", on: "#ffd27a", day: "#a9d2ec", horizon: "#b58fae", night: "#3d3670"});
  const bulbTones = palette({off: "#fff4d6", on: "#ffe9a6"});
  const sunTones = palette({day: "#fff2d8", dawn: "#ffc6a6", dusk: "#ffa566", night: "#a9a0ff"});
  const skyTones = palette({day: "#ffffff", horizon: "#ffe0d2", night: "#8f86e0"});
  const groundTones = palette({day: "#ffc9a0", horizon: "#d98f96", night: "#5b3a80"});

  const background = new THREE.Color();
  const [dayTone, horizonTone, duskTone, nightTone] = [0, 1, 2, 3].map(() => new THREE.Color());
  scene.background = background;

  const blendColor = (out: THREE.Color, {day, horizon, night}: SkyWeights, a: THREE.Color, b: THREE.Color, c: THREE.Color) =>
    out.setRGB(
      a.r * day + b.r * horizon + c.r * night,
      a.g * day + b.g * horizon + c.g * night,
      a.b * day + b.b * horizon + c.b * night,
      THREE.ColorManagement.workingColorSpace,
    );

  return {
    setMode: (next: SkyMode, instant: boolean) => {
      mode = next;
      transition = instant ? null : {from: sun, startedAt: performance.now()};
    },

    /** Moves the sun to where it should be now, and says what light that gives. */
    advance: () => {
      const target = targetSun(mode);
      const progress = transition ? smoothstep(0, 1, (performance.now() - transition.startedAt) / TRANSITION_MS) : 1;
      if (transition && progress < 1) {
        sun = {
          elevation: lerp(transition.from.elevation, target.elevation, progress),
          hourAngle: lerp(transition.from.hourAngle, target.hourAngle, progress),
        };
      } else {
        transition = null;
        sun = target;
      }
      return {weights: skyWeights(sun), lights: 1 - smoothstep(-3, 6, sun.elevation)};
    },

    update: ({time, stop, weights, lights}: Frame, {focusX, halfHeight, shiftX, shiftY, aspect, isPortrait}: View) => {
      const blend = (day: number, horizon: number, night: number) =>
        day * weights.day + horizon * weights.horizon + night * weights.night;

      const index = Math.min(6, Math.floor(stop));
      const between = smoothstep(0, 1, stop - index);
      const pick = (out: THREE.Color, colors: THREE.Color[]) => out.copy(colors[index]).lerp(colors[index + 1], between);
      pick(horizonTone, backgrounds.dawn).lerp(pick(duskTone, backgrounds.dusk), weights.dusk);
      blendColor(background, weights, pick(dayTone, backgrounds.day), horizonTone, pick(nightTone, backgrounds.night));

      materials.litWindow.color.copy(windowTones.off).lerp(windowTones.on, lights);
      blendColor(materials.darkWindow.color, weights, windowTones.day, windowTones.horizon, windowTones.night);
      materials.bulb.color.copy(bulbTones.off).lerp(bulbTones.on, lights);
      materials.lightPool.opacity = lights * 0.42;
      materials.lightHalo.opacity = lights * 0.85;

      ambient.intensity = blend(1.9, 1.55, 1.05);
      blendColor(ambient.color, weights, skyTones.day, skyTones.horizon, skyTones.night);
      blendColor(ambient.groundColor, weights, groundTones.day, groundTones.horizon, groundTones.night);
      directional.intensity = blend(2.6, 2.5, 0.95);
      horizonTone.copy(sunTones.dawn).lerp(sunTones.dusk, weights.dusk);
      blendColor(directional.color, weights, sunTones.day, horizonTone, sunTones.night);
      groundShadow.material.opacity = blend(0.2, 0.2, 0.34);

      /* The light comes from the side the sun is on, and from the moon's at night. */
      const side = clamp(-sun.hourAngle / 1.7, -1, 1);
      const lightX = lerp(lerp(8, 34, Math.abs(side)) * Math.sign(side || 1), -16, weights.night);
      directional.target.position.set(focusX, 0, -2);
      directional.position.set(focusX + lightX, blend(46, 17, 40), blend(28, 24, 26));
      const inPlaza = stop > 6.5;
      streetGlow.position.set(focusX + (inPlaza ? 0 : 4), inPlaza ? 6.5 : 8, inPlaza ? 0.6 : 5);
      streetGlow.intensity = lights * lerp(70, 48, smoothstep(6, 7, stop));

      celestial.position.set(-shiftX, -shiftY, 0);
      celestial.scale.set(halfHeight, halfHeight, 1);
      const x = aspect * (isPortrait ? 0.7 : 0.8);
      const size = isPortrait ? 0.72 : 1;
      const zenith = isPortrait ? -0.05 : 0.44;
      const sunY = lerp(isPortrait ? -0.25 : -0.35, zenith, smoothstep(-7, 34, sun.elevation));
      const moonY = lerp(isPortrait ? -0.3 : -0.4, zenith, smoothstep(-3, -16, sun.elevation));
      sunDiscs.forEach((disc, k) => {
        disc.position.set(x, sunY, -302 + k);
        disc.scale.setScalar(size * (k === 0 ? 1 + Math.sin(time * 0.8) * 0.04 : 1));
        disc.material.opacity = [0.35, 0.6, 1][k] * (1 - smoothstep(0, -7, sun.elevation));
      });
      moon.position.set(x, moonY, 0);
      moon.scale.set(size, size, 1);
      moonDiscs.forEach((disc, k) => {
        disc.material.opacity = (k ? 1 : 0.35) * weights.night;
      });
      stars.forEach((layer, k) => {
        layer.material.opacity = weights.night * (0.55 + 0.45 * Math.sin(time * (0.9 + k * 0.4) + k * 2));
      });
    },
  };
};
