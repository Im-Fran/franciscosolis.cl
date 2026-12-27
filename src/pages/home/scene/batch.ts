import * as THREE from "three";

const matrix = new THREE.Matrix4();
const normalMatrix = new THREE.Matrix3();
const position = new THREE.Vector3();
const rotation = new THREE.Euler();
const quaternion = new THREE.Quaternion();
const scaling = new THREE.Vector3();
const vector = new THREE.Vector3();

const compose = (x: number, y: number, z: number, rx: number, ry: number, rz: number, scale: number) =>
  matrix.compose(
    position.set(x, y, z),
    quaternion.setFromEuler(rotation.set(rx, ry, rz)),
    scaling.setScalar(scale),
  );

/**
 * Many small pieces gathered into one mesh, coloured per vertex.
 *
 * It is what lets the street carry thousands of details in under a hundred draw calls: pieces are
 * transformed on the CPU once, while the scene is built, and never exist as objects of their own.
 */
export class Batch {
  private readonly positions: number[] = [];
  private readonly normals: number[] = [];
  private readonly colors: number[] = [];

  get isEmpty() {
    return this.positions.length === 0;
  }

  add(source: THREE.BufferGeometry, color: string, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, scale = 1) {
    const geometry = source.index ? source.toNonIndexed() : source.clone();
    geometry.applyMatrix4(compose(x, y, z, rx, ry, rz, scale));
    const {r, g, b} = new THREE.Color(color);
    const points = geometry.attributes.position.array;
    const normals = geometry.attributes.normal.array;
    for (let index = 0; index < points.length; index += 3) {
      this.positions.push(points[index], points[index + 1], points[index + 2]);
      this.normals.push(normals[index], normals[index + 1], normals[index + 2]);
      this.colors.push(r, g, b);
    }
    return this;
  }

  /** Copies another batch into this one, transformed. The source can be merged again elsewhere. */
  merge(other: Batch, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, scale = 1) {
    compose(x, y, z, rx, ry, rz, scale);
    normalMatrix.getNormalMatrix(matrix);
    for (let index = 0; index < other.positions.length; index += 3) {
      vector.fromArray(other.positions, index).applyMatrix4(matrix);
      this.positions.push(vector.x, vector.y, vector.z);
      vector.fromArray(other.normals, index).applyMatrix3(normalMatrix).normalize();
      this.normals.push(vector.x, vector.y, vector.z);
      this.colors.push(other.colors[index], other.colors[index + 1], other.colors[index + 2]);
    }
    return this;
  }

  toMesh(material: THREE.Material, shadows = true) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute("normal", new THREE.Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.colors, 3));
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = shadows;
    return mesh;
  }
}
