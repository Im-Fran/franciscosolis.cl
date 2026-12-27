import {useEffect, useEffectEvent, useRef} from "react";
import {useTranslation} from "react-i18next";
import {useA11y} from "@/lib/a11y";
import type {SceneController, SceneOptions} from "@/pages/home/scene/create-scene.ts";
import type {SkyMode} from "@/pages/home/scene/sun.ts";

export type NeighborhoodCanvasProps = {
  sky: SkyMode;
  onNightChange: (night: boolean) => void;
  /** There is no street to show: no WebGL, or its code did not load. */
  onUnavailable: () => void;
};

/**
 * Where the 3D street lives, and the only place React and the scene meet.
 *
 * The scene is mounted once and never re-created: whatever changes afterwards reaches it through its
 * controller. It arrives with a dynamic import, which is what keeps three.js out of the main bundle.
 */
export const NeighborhoodCanvas = ({sky, onNightChange, onUnavailable}: NeighborhoodCanvasProps) => {
  const {t, i18n} = useTranslation("home");
  const {sceneMotion} = useA11y();
  const hostRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<SceneController | null>(null);

  const readLabels = () => ({
    greeting: t("scene.signs.screen_greeting"),
    custom: t("scene.signs.custom"),
    apps: t("scene.signs.apps"),
    products: t("scene.signs.products"),
    security: t("scene.signs.security"),
    workshop: t("scene.signs.workshop"),
  });

  /* Read when the import lands, which may be several preference changes after the mount. */
  const readOptions = useEffectEvent((): SceneOptions => ({
    motion: sceneMotion,
    sky,
    labels: readLabels(),
    sections: [...document.querySelectorAll<HTMLElement>("[data-stop]")].map((element) => ({
      element,
      stop: Number(element.dataset.stop),
    })),
    onNightChange,
  }));
  const reportUnavailable = useEffectEvent(onUnavailable);

  useEffect(() => {
    let disposed = false;

    void import("@/pages/home/scene/create-scene.ts")
      .then(({createScene}) => {
        if (disposed || !hostRef.current) return;
        controllerRef.current = createScene(hostRef.current, readOptions());
        if (!controllerRef.current) reportUnavailable();
      })
      .catch((error: unknown) => {
        console.error("The neighborhood could not be built", error);
        if (!disposed) reportUnavailable();
      });

    return () => {
      disposed = true;
      controllerRef.current?.dispose();
      controllerRef.current = null;
    };
  }, []);

  const applyLabels = useEffectEvent(() => controllerRef.current?.setLabels(readLabels()));
  useEffect(() => controllerRef.current?.setMotion(sceneMotion), [sceneMotion]);
  useEffect(() => controllerRef.current?.setSky(sky), [sky]);
  useEffect(() => applyLabels(), [i18n.language]);

  return <div ref={hostRef} aria-hidden="true" className="fs-home-scene"/>;
};
