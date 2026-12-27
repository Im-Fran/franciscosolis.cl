import * as THREE from "three";
import type {SceneMotion} from "@/lib/a11y/preferences.ts";
import {createAmbience} from "./ambience.ts";
import {createCamera} from "./camera.ts";
import {createCrowd} from "./crowd.ts";
import {FLEET} from "./fleet.ts";
import {addHouses} from "./houses.ts";
import {type Frame, type SceneKit, type Shop, STOP_X} from "./kit.ts";
import {createMaterials} from "./materials.ts";
import {lerp, smoothstep} from "./math.ts";
import {createPeople} from "./people.ts";
import {createCafe} from "./shops/cafe.ts";
import {createClimate} from "./shops/climate.ts";
import {createOffice} from "./shops/office.ts";
import {createPlaza} from "./shops/plaza.ts";
import {createQuotes} from "./shops/quotes.ts";
import {createUniversity} from "./shops/university.ts";
import {createWorkshop} from "./shops/workshop.ts";
import {createSigns, type SceneLabels} from "./signs.ts";
import {createSky} from "./sky.ts";
import {type Mark, measureStops, nearestStop, type StopSection, stopAt} from "./stops.ts";
import {addStreet, createTrafficLights} from "./street.ts";
import {isNight, type SkyMode} from "./sun.ts";
import {createTraffic} from "./traffic.ts";
import {createVehicle} from "./vehicles.ts";
import {createZones} from "./zones.ts";

export type SceneOptions = {
  motion: SceneMotion;
  sky: SkyMode;
  labels: SceneLabels;
  sections: readonly StopSection[];
  /** Called when the sky crosses into or out of the night, for the page to change its text colour. */
  onNightChange: (night: boolean) => void;
};

export type SceneController = {
  setMotion: (motion: SceneMotion) => void;
  setSky: (mode: SkyMode) => void;
  setLabels: (labels: SceneLabels) => void;
  dispose: () => void;
};

const MAX_PIXEL_RATIO = 1.75;
/** Longest step a frame may simulate, so coming back from a pause does not jump. */
const MAX_DELTA = 0.05;
/** Speed at which each movement catches up, per second. */
const CAMERA_RATE = 5.33;
const POINTER_RATE = 3.08;
const BOUNCE_RATE = 3.71;
/** Half of the crossfade between stops with reduced motion. Matches the canvas transition in home.css. */
const FADE_MS = 190;
/** How often a stopped scene is redrawn, for the real sky to keep moving. */
const REFRESH_MS = 30_000;

const createRenderer = () => {
  try {
    return new THREE.WebGLRenderer({antialias: true, powerPreference: "high-performance"});
  } catch {
    return null;
  }
};

/**
 * Builds the neighborhood inside `host` and runs it until disposed. Returns null without WebGL.
 *
 * Nothing here goes through React: the scene reads the scroll and the pointer by itself, once per
 * frame, and only reports back when it turns night.
 */
export const createScene = (host: HTMLElement, options: SceneOptions): SceneController | null => {
  const renderer = createRenderer();
  if (!renderer) return null;

  let {motion} = options;
  const {sections, onNightChange} = options;
  const pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
  renderer.setPixelRatio(pixelRatio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const canvas = renderer.domElement;

  /* ---------- Building the street ---------- */
  const scene = new THREE.Scene();
  const materials = createMaterials();
  const signs = createSigns(options.labels, () => wake());
  const kit: SceneKit = {scene, materials, signs, people: createPeople(), zones: createZones()};
  const {camera, update: updateCamera} = createCamera();
  const sky = createSky(kit, camera, pixelRatio, options.sky);

  addStreet(kit);
  addHouses(kit);
  /* In walking order: it decides who looks like what (see people.ts). */
  const shops: Shop[] = [
    createOffice(kit), createCafe(kit), createUniversity(kit), createClimate(kit), createQuotes(kit), createWorkshop(kit), createPlaza(kit),
  ];
  const bounces = shops.map(({group}, index) => {
    group.position.x = STOP_X[index + 1];
    scene.add(group);
    return 0;
  });

  const fleet = FLEET.map(({kind, color}) => createVehicle(kind, color, materials));
  scene.add(...fleet.map(({group}) => group));
  const crowd = createCrowd(kit);
  const trafficLights = createTrafficLights(kit);
  const ambience = createAmbience(kit);
  kit.zones.flush(scene, materials);

  const traffic = createTraffic(FLEET.map((entry, index) => ({...entry, length: fleet[index].length})), crowd.crosserSpecs);
  /* Runs for a while before anybody looks, so the queues at the lights are already there. */
  for (let i = 0; i < 900; i++) traffic.step(0.05);

  /* ---------- State ---------- */
  let marks: Mark[] = [];
  let aspect = 1;
  let stop = 0;
  /** Seconds of ambient animation. It starts at a frame that looks good standing still. */
  let time = 4;
  let streetTime = 0;
  let lastFrame = 0;
  let night: boolean | null = null;
  /** With reduced motion, when the faded-out canvas may cut to the next stop. */
  let cutAt = 0;
  let awakeUntil = 0;
  let request = 0;
  const pointer = {x: 0, y: 0};
  const tilt = {x: 0, y: 0};

  const measure = () => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    const size = renderer.getSize(new THREE.Vector2());
    if (size.x !== width || size.y !== height) renderer.setSize(width, height, false);
    aspect = width / height;
    marks = measureStops(sections);
  };

  /* ---------- One frame ---------- */
  const updateStreet = (streetDelta: number) => {
    streetTime += streetDelta;
    if (streetDelta) traffic.step(streetDelta);
    traffic.vehicles.forEach(({x, direction, speed, rolled, maxSpeed, braking}, index) => {
      const vehicle = fleet[index];
      const rattle = speed > 0.3 ? Math.sin(time * 17 + maxSpeed * 9) * 0.008 : 0;
      vehicle.group.position.set(x, 0.07 + rattle, direction > 0 ? 9.5 : 5.3);
      vehicle.group.rotation.y = direction > 0 ? 0 : Math.PI;
      vehicle.roll(rolled);
      vehicle.setBraking(braking);
    });
    trafficLights.update(traffic.lights);
    crowd.update(streetTime, traffic.crossers);
  };

  /** Shops rise as the tour reaches them, and wobble when somebody taps them. */
  const updateShops = (frame: Frame, delta: number) => {
    shops.forEach(({group, update}, index) => {
      const place = index + 1;
      const arrived = motion !== "full" || (place === 1 && stop < 1) ? 1 : smoothstep(1.25, 0.45, Math.abs(place - Math.max(stop, 1)));
      bounces[index] *= Math.exp(-BOUNCE_RATE * delta);
      const overshoot = 1 + Math.sin(arrived * Math.PI) * 0.12;
      const wobble = bounces[index] * Math.sin(time * 14) * 0.09;
      const width = lerp(0.7, 1, arrived);
      group.scale.set(width, Math.max(0.02, lerp(0.25, 1, arrived) * overshoot + wobble), width);
      update?.(frame);
    });
  };

  const draw = (delta: number) => {
    const isFull = motion === "full";
    if (isFull) time += delta;
    const follow = 1 - Math.exp(-POINTER_RATE * delta);
    tilt.x = isFull ? lerp(tilt.x, pointer.x, follow) : 0;
    tilt.y = isFull ? lerp(tilt.y, pointer.y, follow) : 0;

    const view = updateCamera(stop, aspect, tilt.x, tilt.y);
    const frame: Frame = {time, stop, motion, focusX: view.focusX, ...sky.advance()};
    sky.update(frame, view);
    updateStreet({full: delta, reduced: delta * 0.5, stopped: 0}[motion]);
    updateShops(frame, delta);
    ambience.update(frame);
    renderer.render(scene, camera);

    const isNightNow = isNight(frame.weights);
    if (isNightNow !== night) {
      night = isNightNow;
      onNightChange(night);
    }
  };

  /* ---------- Loop ---------- */
  const travel = (now: number, delta: number) => {
    if (motion === "full") {
      const target = stopAt(marks, window.scrollY);
      stop = Math.abs(target - stop) < 1e-4 ? target : lerp(stop, target, 1 - Math.exp(-CAMERA_RATE * delta));
      return;
    }
    /* Without full motion the camera never travels: it cuts to the nearest stop, behind a fade. */
    const nearest = nearestStop(marks, window.scrollY);
    if (motion === "stopped") stop = nearest;
    else if (!cutAt && nearest !== stop) {
      canvas.style.opacity = "0";
      cutAt = now + FADE_MS;
    } else if (cutAt && now > cutAt) {
      stop = nearest;
      cutAt = 0;
      canvas.style.opacity = "";
    }
  };

  const tick = (now: number) => {
    request = 0;
    if (document.hidden) return;
    const delta = Math.min(MAX_DELTA, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    travel(now, delta);
    draw(delta);
    if (motion !== "stopped" || now < awakeUntil) request = requestAnimationFrame(tick);
  };

  const start = () => {
    if (request || document.hidden) return;
    lastFrame = performance.now();
    request = requestAnimationFrame(tick);
  };

  /** Keeps a stopped scene drawing for a moment. The others are always running. */
  function wake(duration = 200) {
    awakeUntil = Math.max(awakeUntil, performance.now() + duration);
    start();
  }

  const settle = () => {
    measure();
    stop = motion === "full" ? stopAt(marks, window.scrollY) : nearestStop(marks, window.scrollY);
    cutAt = 0;
    canvas.style.opacity = "";
  };

  /* ---------- Listeners ---------- */
  const listeners = new AbortController();
  const {signal} = listeners;
  window.addEventListener(
    "pointermove",
    (event) => {
      pointer.x = event.clientX / window.innerWidth - 0.5;
      pointer.y = event.clientY / window.innerHeight - 0.5;
    },
    {passive: true, signal},
  );
  window.addEventListener("scroll", () => wake(), {passive: true, signal});
  document.addEventListener("visibilitychange", start, {signal});
  const onResize = () => {
    measure();
    wake();
  };
  window.addEventListener("resize", onResize, {signal});
  /* The page's height changes as the CMS answers, and with it where every stop is. */
  const resizeObserver = new ResizeObserver(onResize);
  resizeObserver.observe(document.body);
  const refresh = window.setInterval(() => wake(), REFRESH_MS);

  /* Tapping a building makes it wobble and takes the page to its story. */
  const raycaster = new THREE.Raycaster();
  canvas.addEventListener(
    "click",
    (event) => {
      const {left, top, width, height} = canvas.getBoundingClientRect();
      raycaster.setFromCamera(
        new THREE.Vector2(((event.clientX - left) / width) * 2 - 1, 1 - ((event.clientY - top) / height) * 2),
        camera,
      );
      let hit: {index: number; distance: number} | null = null;
      for (const [index, {group}] of shops.entries()) {
        const distance = raycaster.intersectObject(group, true)[0]?.distance;
        if (distance !== undefined && (!hit || distance < hit.distance)) hit = {index, distance};
      }
      if (!hit) return;
      if (motion === "full") bounces[hit.index] = 1;
      const place = hit.index + 1;
      sections
        .find((section) => section.stop === place)
        ?.element.scrollIntoView({behavior: motion === "full" ? "smooth" : "auto", block: "center"});
    },
    {signal},
  );

  host.append(canvas);
  settle();
  wake(2500);

  return {
    setMotion: (next) => {
      if (next === motion) return;
      motion = next;
      settle();
      wake(700);
    },
    setSky: (mode) => {
      sky.setMode(mode, motion !== "full");
      wake(700);
    },
    setLabels: signs.setLabels,
    dispose: () => {
      cancelAnimationFrame(request);
      /* Anything still pending that calls wake() must find the loop closed for good. */
      request = -1;
      clearInterval(refresh);
      resizeObserver.disconnect();
      listeners.abort();
      signs.dispose();
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.Sprite)) return;
        object.geometry.dispose();
        const {map} = object.material as THREE.MeshBasicMaterial;
        map?.dispose();
        (object.material as THREE.Material).dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
};
