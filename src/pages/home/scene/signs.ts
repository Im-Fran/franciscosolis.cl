import * as THREE from "three";

/** The words painted inside the scene. Already translated: the scene knows nothing about i18next. */
export type SceneLabels = {
  greeting: string;
  custom: string;
  apps: string;
  products: string;
  security: string;
  workshop: string;
};

type Paint = (context: CanvasRenderingContext2D, labels: SceneLabels) => void;

/** Faces the signs are painted with. A canvas does not wait for a webfont, so they are asked for by name. */
const FONTS = ["800 90px Gabarito", "700 38px Gabarito", "500 24px Figtree"];

/**
 * Signs and screens painted on 2D canvases. Every one is repainted when the webfonts arrive and when
 * the language changes; `onRepaint` lets a scene that is standing still draw the new frame.
 */
export const createSigns = (initial: SceneLabels, onRepaint: () => void) => {
  let labels = initial;
  let disposed = false;
  const repainters: Array<() => void> = [];

  const repaint = () => {
    if (disposed) return;
    for (const paint of repainters) paint();
    onRepaint();
  };

  if (document.fonts) void Promise.allSettled(FONTS.map((font) => document.fonts.load(font))).then(repaint);

  /** A material showing a painted canvas of the given size in pixels. */
  const createPanel = (width: number, height: number, paint: Paint, transparent = false) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d")!;
    context.lineCap = "round";
    context.lineJoin = "round";
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    const draw = () => {
      paint(context, labels);
      texture.needsUpdate = true;
    };
    draw();
    repainters.push(draw);
    return new THREE.MeshBasicMaterial({map: texture, transparent});
  };

  /** A shop sign, with its text as large as fits. Width and height are in world units. */
  const createSign = (text: string | ((labels: SceneLabels) => string), width: number, height: number, background: string, ink: string) => {
    const pixelHeight = Math.round((1024 * height) / width);
    const material = createPanel(1024, pixelHeight, (context, current) => {
      const label = typeof text === "string" ? text : text(current);
      context.fillStyle = background;
      context.fillRect(0, 0, 1024, pixelHeight);
      context.fillStyle = ink;
      context.textAlign = "center";
      context.textBaseline = "middle";
      let size = pixelHeight * 0.62;
      do {
        context.font = `800 ${size}px Gabarito, system-ui, sans-serif`;
        size *= 0.94;
      } while (context.measureText(label).width > 1024 * 0.88);
      context.fillText(label, 512, pixelHeight * 0.54);
    });
    return new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  };

  return {
    createPanel,
    createSign,
    setLabels: (next: SceneLabels) => {
      labels = next;
      repaint();
    },
    dispose: () => {
      disposed = true;
    },
  };
};

export type Signs = ReturnType<typeof createSigns>;
