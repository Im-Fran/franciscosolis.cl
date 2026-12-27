import {wrap} from "./math.ts";

/**
 * The street's traffic: a one-dimensional simulation per lane, with no three.js in it.
 *
 * Vehicles never collide, and that does not rest on the driver model. Each one follows the car ahead
 * with an intelligent-driver model (IDM), but its advance on every step is then clamped to the free
 * space in front of it. The clamp uses the positions from before the step and the car ahead only ever
 * moves forward, so two vehicles cannot overlap. Keep that clamp; tests/traffic.test.ts checks it.
 */

export type Direction = 1 | -1;

export const ROAD = {
  /** The street is a ring, so a vehicle leaving one end re-enters at the other. */
  length: 330,
  startX: -88,
  crossings: [15, 44, 73, 103, 132, 161],
} as const;

export type Phase = "green" | "amber" | "red";

type Light = {x: number; phase: Phase; elapsed: number};

export type VehicleSpec = {x: number; direction: Direction; length: number; maxSpeed: number};
export type VehicleState = VehicleSpec & {
  /** Distance travelled along its lane's ring. */
  position: number;
  speed: number;
  /** Total distance rolled, which is what the wheels turn by. */
  rolled: number;
  braking: boolean;
};

export type CrosserState = {
  crossing: number;
  /** Which sidewalk they are standing on: 0 is the far one, 1 the near one. */
  side: 0 | 1;
  /** 0 to 1 across the street. */
  progress: number;
  walking: boolean;
  /** Already crossed during this red light. */
  done: boolean;
};

const GREEN_SECONDS = 13;
const AMBER_SECONDS = 2.8;
const MIN_RED_SECONDS = 8;
const CROSSING_SECONDS = 5.6;
/** Space a vehicle always leaves to the one ahead. */
const MIN_GAP = 0.7;

export const createTraffic = (specs: readonly VehicleSpec[], crosserSpecs: ReadonlyArray<{crossing: number; side: 0 | 1}>) => {
  const mod = (value: number) => wrap(value, ROAD.length);
  const toPosition = (x: number, direction: Direction) =>
    direction > 0 ? mod(x - ROAD.startX) : mod(ROAD.startX + ROAD.length - x);
  const toX = (position: number, direction: Direction) =>
    direction > 0 ? ROAD.startX + position : ROAD.startX + ROAD.length - position;

  const lights: Light[] = ROAD.crossings.map((x, index) => ({x, phase: "green", elapsed: index * 4.1}));
  const vehicles: VehicleState[] = specs.map((spec) => ({
    ...spec,
    position: toPosition(spec.x, spec.direction),
    speed: 0,
    rolled: 0,
    braking: false,
  }));
  const crossers: CrosserState[] = crosserSpecs.map((spec) => ({...spec, progress: 0, walking: false, done: false}));

  /** Whether no vehicle, in either lane, is within `margin` of a crossing. */
  const isClear = (x: number, margin: number) =>
    vehicles.every((vehicle) => {
      const offset = mod(vehicle.position - toPosition(x, vehicle.direction) + ROAD.length / 2) - ROAD.length / 2;
      return Math.abs(offset) >= vehicle.length / 2 + margin;
    });

  const stepLight = (light: Light, index: number, dt: number) => {
    light.elapsed += dt;
    const group = crossers.filter((crosser) => crosser.crossing === index);
    const enter = (phase: Phase) => {
      light.phase = phase;
      light.elapsed = 0;
    };

    if (light.phase === "green" && light.elapsed > GREEN_SECONDS) enter("amber");
    else if (light.phase === "amber" && light.elapsed > AMBER_SECONDS) enter("red");
    else if (light.phase === "red") {
      if (light.elapsed > 1 && light.elapsed < 4.5 && isClear(light.x, 1.7)) {
        for (const crosser of group) if (!crosser.done) crosser.walking = crosser.done = true;
      }
      /* The red light holds for as long as somebody is still on the crossing. */
      if (light.elapsed > MIN_RED_SECONDS && !group.some((crosser) => crosser.walking)) {
        enter("green");
        for (const crosser of group) crosser.done = false;
      }
    }

    for (const crosser of group) {
      if (!crosser.walking) continue;
      crosser.progress += dt / CROSSING_SECONDS;
      if (crosser.progress < 1) continue;
      crosser.progress = 0;
      crosser.side = crosser.side === 0 ? 1 : 0;
      crosser.walking = false;
    }
  };

  const planMove = (vehicle: VehicleState, dt: number) => {
    let gap = 1e9;
    let leaderSpeed = 0;
    for (const other of vehicles) {
      if (other === vehicle || other.direction !== vehicle.direction) continue;
      const distance = mod(other.position - vehicle.position) - (vehicle.length + other.length) / 2;
      if (distance < gap) {
        gap = distance;
        leaderSpeed = other.speed;
      }
    }

    let limit = gap - MIN_GAP;
    let closing = vehicle.speed - leaderSpeed;
    for (const light of lights) {
      const toLine = mod(toPosition(light.x, vehicle.direction) - 2.45 - (vehicle.position + vehicle.length / 2));
      const mustStop = light.phase === "red" || (light.phase === "amber" && (vehicle.speed * vehicle.speed) / 7 < toLine);
      if (toLine >= 45 || !mustStop) continue;
      limit = Math.min(limit, toLine - 0.05);
      if (toLine < gap) {
        gap = toLine;
        closing = vehicle.speed;
      }
    }

    const desiredGap = 1.1 + Math.max(0, vehicle.speed * 1.05 + (vehicle.speed * closing) / 4.4);
    const acceleration = 1.9 * (1 - (vehicle.speed / vehicle.maxSpeed) ** 4 - (desiredGap / Math.max(gap, 0.05)) ** 2);
    const wanted = Math.max(0, vehicle.speed + Math.max(-9, acceleration) * dt) * dt;
    /* The guarantee: never further than the space that was free before this step. */
    const distance = Math.min(wanted, Math.max(0, limit));
    return {distance, speed: distance / dt, acceleration};
  };

  /** Advances the simulation. `dt` must be positive and small (0.05 s at most). */
  const step = (dt: number) => {
    lights.forEach((light, index) => stepLight(light, index, dt));

    const moves = vehicles.map((vehicle) => planMove(vehicle, dt));
    vehicles.forEach((vehicle, index) => {
      const {distance, speed, acceleration} = moves[index];
      vehicle.braking = acceleration < -0.7 || speed < 0.15;
      vehicle.speed = speed;
      vehicle.position = mod(vehicle.position + distance);
      vehicle.rolled += distance;
      vehicle.x = toX(vehicle.position, vehicle.direction);
    });
  };

  return {lights, vehicles, crossers, step};
};

export type Traffic = ReturnType<typeof createTraffic>;
