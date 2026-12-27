import * as THREE from "three";

const createHaloTexture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d")!;
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255,214,140,1)");
  gradient.addColorStop(0.35, "rgba(255,190,110,.42)");
  gradient.addColorStop(1, "rgba(255,170,90,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
};

/** Off and on, in that order, so a boolean picks one. */
const lamp = (off: string, on: string) =>
  [new THREE.MeshBasicMaterial({color: off}), new THREE.MeshBasicMaterial({color: on})] as const;

/** The materials shared across the scene. Those the time of day repaints are driven from sky.ts. */
export const createMaterials = () => {
  const halo = createHaloTexture();
  const glow = {map: halo, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending};

  return {
    /** Everything opaque: the colour comes from the batch's vertices. */
    solid: new THREE.MeshLambertMaterial({vertexColors: true}),
    /** Windows with somebody home: they light up at dusk. */
    litWindow: new THREE.MeshBasicMaterial({color: "#bfe0f5"}),
    /** Windows that stay dark. */
    darkWindow: new THREE.MeshBasicMaterial({color: "#a9d2ec"}),
    bulb: new THREE.MeshBasicMaterial({color: "#fff4d6"}),
    /** The pool of light a lamp or a headlight throws on the ground. */
    lightPool: new THREE.MeshBasicMaterial(glow),
    lightHalo: new THREE.SpriteMaterial(glow),
    /** Never repainted: snowflakes sharing the window material turned yellow at night. */
    snow: new THREE.MeshBasicMaterial({color: "#dffbfd"}),
    brake: lamp("#8f2436", "#ff3348"),
    red: lamp("#5e2433", "#ff3a4c"),
    amber: lamp("#5e4a24", "#ffc21f"),
    green: lamp("#1f4a3a", "#2fe08a"),
  };
};

export type SceneMaterials = ReturnType<typeof createMaterials>;
export type Lamp = SceneMaterials["brake"];
