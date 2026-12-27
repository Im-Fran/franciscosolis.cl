import type {Direction} from "./traffic.ts";

/** Every vehicle on the street. Kept apart from its geometry so the traffic test runs the real fleet. */

export const VEHICLE_LENGTH = {bus: 7.4, van: 4.2, car: 3, taxi: 3, suv: 3, beetle: 2.7, scooter: 1.9} as const;

export type VehicleKind = keyof typeof VEHICLE_LENGTH;

export type FleetEntry = {kind: VehicleKind; color: string; x: number; direction: Direction; maxSpeed: number};

export const FLEET: readonly FleetEntry[] = [
  {kind: "bus", color: "#e2384d", x: -60, direction: 1, maxSpeed: 5},
  {kind: "taxi", color: "#1d1a24", x: -20, direction: 1, maxSpeed: 6.2},
  {kind: "suv", color: "#3aa6a0", x: 28, direction: 1, maxSpeed: 5.8},
  {kind: "scooter", color: "#ef5f43", x: 92, direction: 1, maxSpeed: 6.6},
  {kind: "beetle", color: "#8fc6ee", x: 140, direction: 1, maxSpeed: 5},
  {kind: "van", color: "#ff6a13", x: 196, direction: 1, maxSpeed: 5.4},
  {kind: "car", color: "#ffd05a", x: -40, direction: -1, maxSpeed: 6},
  {kind: "taxi", color: "#1d1a24", x: 10, direction: -1, maxSpeed: 6.3},
  {kind: "bus", color: "#5a68c4", x: 60, direction: -1, maxSpeed: 5},
  {kind: "car", color: "#ef7d63", x: 112, direction: -1, maxSpeed: 5.7},
  {kind: "beetle", color: "#ffb0c8", x: 150, direction: -1, maxSpeed: 5.1},
  {kind: "suv", color: "#ffffff", x: 214, direction: -1, maxSpeed: 6},
];
