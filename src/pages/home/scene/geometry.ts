import * as THREE from "three";

/** The primitives everything on the street is made of. Unless noted, each one rests on y = 0. */

/** The scene's darkest tone, shared with the page's text. */
export const INK = "#2b1b3d";

export type Point = readonly [number, number];

const shapeOf = (points: readonly Point[]) => {
  const shape = new THREE.Shape();
  points.forEach(([x, y], index) => (index ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  return shape;
};

export const roundedBox = (width: number, height: number, depth: number, bevel = 0.12) => {
  const r = Math.min(bevel, width / 2.1, depth / 2.1, height / 2.1);
  const a = width / 2 - r;
  const b = depth / 2 - r;
  const geometry = new THREE.ExtrudeGeometry(shapeOf([[-a, -b], [a, -b], [a, b], [-a, b]]), {
    depth: height - 2 * r,
    bevelSize: r,
    bevelThickness: r,
    bevelSegments: 2,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, r, 0);
  return geometry;
};

export const box = (width: number, height: number, depth: number) => {
  const geometry = new THREE.BoxGeometry(width, height, depth);
  geometry.translate(0, height / 2, 0);
  return geometry;
};

export const cylinder = (top: number, bottom: number, height: number, segments = 20) => {
  const geometry = new THREE.CylinderGeometry(top, bottom, height, segments);
  geometry.translate(0, height / 2, 0);
  return geometry;
};

/** Centred on the origin, unlike the others. */
export const ball = (radius: number, detail = 1) => new THREE.IcosahedronGeometry(radius, detail);

/** A side profile given a width, which is how the vehicles' bodies are drawn. Centred on z. */
export const extrudeProfile = (points: readonly Point[], width: number, bevel = 0.06) => {
  const geometry = new THREE.ExtrudeGeometry(shapeOf(points), {
    depth: width - 2 * bevel,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
  });
  geometry.translate(0, 0, -(width - 2 * bevel) / 2);
  return geometry;
};

/** A flat-edged slab from a silhouette, growing towards +z from z = 0. */
export const slab = (points: readonly Point[], depth: number) =>
  new THREE.ExtrudeGeometry(shapeOf(points), {depth, bevelEnabled: false});

export const lathe = (points: readonly Point[], segments: number) =>
  new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments);

/** A flat rectangle facing +z, centred on the origin. */
export const pane = (width: number, height: number) => new THREE.PlaneGeometry(width, height);
