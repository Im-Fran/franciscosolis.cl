import {lerp, smoothstep} from "./math.ts";

/**
 * Where the sun is over Santiago, and what that means for the light. Pure on purpose: the page reads
 * it before the scene (and three.js) has loaded, and the tests run it under plain Node.
 */

/** Sun elevation in degrees and hour angle in radians (negative before solar noon). */
export type Sun = {elevation: number; hourAngle: number};

export type SkyMode = "now" | "dawn" | "day" | "dusk" | "night";

const LATITUDE = -33.45;
const LONGITUDE = -70.67;

/** Low-precision solar position (about 0.01°) from a UTC timestamp, whatever the visitor's time zone is. */
export const sunAt = (timestamp: number): Sun => {
  const rad = Math.PI / 180;
  const days = timestamp / 864e5 + 2440587.5 - 2451545;
  const anomaly = (357.528 + 0.9856003 * days) * rad;
  const longitude = (280.46 + 0.9856474 * days + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * rad;
  const obliquity = (23.439 - 4e-7 * days) * rad;
  const declination = Math.asin(Math.sin(obliquity) * Math.sin(longitude));
  const rightAscension = Math.atan2(Math.cos(obliquity) * Math.sin(longitude), Math.cos(longitude));
  const latitude = LATITUDE * rad;

  const raw = ((18.697374558 + 24.06570982441908 * days) * 15 + LONGITUDE) * rad - rightAscension;
  const hourAngle = Math.atan2(Math.sin(raw), Math.cos(raw));
  const elevation = Math.asin(
    Math.sin(latitude) * Math.sin(declination) + Math.cos(latitude) * Math.cos(declination) * Math.cos(hourAngle),
  ) / rad;

  return {elevation, hourAngle};
};

/** The fixed skies behind the time-of-day buttons. */
const FIXED_SKIES: Record<Exclude<SkyMode, "now">, Sun> = {
  dawn: {elevation: 3, hourAngle: -1.7},
  day: {elevation: 65, hourAngle: -0.35},
  dusk: {elevation: 2.2, hourAngle: 1.7},
  night: {elevation: -30, hourAngle: 2.7},
};

export const targetSun = (mode: SkyMode): Sun => (mode === "now" ? sunAt(Date.now()) : FIXED_SKIES[mode]);

export type SkyWeights = {
  day: number;
  horizon: number;
  night: number;
  /** 0 is a sunrise, 1 a sunset: which of the two the horizon tones lean towards. */
  dusk: number;
};

/** How much of each palette is on screen. `day + horizon + night` is always 1. */
export const skyWeights = ({elevation, hourAngle}: Sun): SkyWeights => {
  const night = 1 - smoothstep(-9, -0.5, elevation);
  const day = smoothstep(4, 17, elevation);
  return {day, night, horizon: Math.max(0, 1 - night - day), dusk: smoothstep(-0.4, 0.4, hourAngle)};
};

/**
 * Whether the sky is dark enough for the text over it to turn white.
 *
 * The dawn tones are lighter than the dusk ones, so they need more night on top before white reads
 * better than black. At these two points both reach 4.5:1 over the intro's and the plaza's sky.
 */
export const isNight = ({night, dusk}: SkyWeights) => night > lerp(0.74, 0.555, dusk);
