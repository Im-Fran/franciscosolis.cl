import {useEffect, useState} from "react";
import {useTranslation} from "react-i18next";
import {StableLabel} from "@/components/ui/stable-label.tsx";
import {useA11y} from "@/lib/a11y";
import type {SkyMode} from "@/pages/home/scene/sun.ts";

const ICONS: Record<SkyMode | "pause" | "play", string> = {
  now: "M12 3a9 9 0 100 18 9 9 0 000-18M12 7v5l3.5 2",
  dawn: "M3 18h18M6.5 18a5.5 5.5 0 0111 0M12 9V3M9 5.5L12 3l3 2.5M4 11l1.6 1.2M20 11l-1.6 1.2",
  day: "M12 7.8a4.2 4.2 0 100 8.4 4.2 4.2 0 000-8.4M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4",
  dusk: "M3 18h18M6.5 18a5.5 5.5 0 0111 0M12 3v6M9 6.5L12 9l3-2.5M4 11l1.6 1.2M20 11l-1.6 1.2",
  night: "M20 14.5A8.5 8.5 0 119.5 4a7 7 0 0010.5 10.5z",
  pause: "M9 6v12M15 6v12",
  play: "M8 5.5l10.5 6.5L8 18.5z",
};

const Icon = ({name}: {name: keyof typeof ICONS}) => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[name]}/></svg>
);

const MODES: readonly SkyMode[] = ["now", "dawn", "day", "dusk", "night"];

const santiagoClock = new Intl.DateTimeFormat("es-CL", {
  timeZone: "America/Santiago",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const readClock = () => santiagoClock.format(new Date());

export type SkySwitcherProps = {sky: SkyMode; onChange: (sky: SkyMode) => void};

/**
 * The bar that changes the time of day on the street and pauses it.
 *
 * The time is deliberately not stored, so every visit starts at the real one. The pause is: it is the
 * motion preference itself, the one in the accessibility panel.
 */
export const SkySwitcher = ({sky, onChange}: SkySwitcherProps) => {
  const {t} = useTranslation("home");
  const {sceneMotion, setPreference, announce} = useA11y();
  const [clock, setClock] = useState(readClock);
  const [hidden, setHidden] = useState(false);
  const stopped = sceneMotion === "stopped";
  const pauseLabel = t(stopped ? "motion.resume" : "motion.pause");

  useEffect(() => {
    const interval = window.setInterval(() => setClock(readClock()), 10_000);
    return () => window.clearInterval(interval);
  }, []);

  /* Out of the way once the footer is on screen, where it would cover the links. */
  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => setHidden(entry.isIntersecting));
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <div role="region" aria-label={t("sky.label")} data-hidden={hidden || undefined} className="fs-home-sky fs-light-surface">
      {MODES.map((mode) => {
        const label = t(mode === "now" ? "sky.now_hint" : `sky.${mode}`);
        return (
          <button
            key={mode}
            type="button"
            aria-pressed={sky === mode}
            title={label}
            onClick={() => {
              onChange(mode);
              announce(label);
            }}
          >
            <Icon name={mode}/>
            <StableLabel k={`home:sky.${mode}`} className="fs-home-sky-name"/>
            {mode === "now" && <span className="fs-home-sky-clock">{clock} <small>CLT</small></span>}
          </button>
        );
      })}
      <i aria-hidden="true"/>
      <button
        type="button"
        aria-label={pauseLabel}
        title={pauseLabel}
        onClick={() => {
          const next = stopped ? "full" : "stopped";
          setPreference("motion", next);
          announce(t("a11y:changed", {setting: t("a11y:settings.motion.label"), value: t(`a11y:settings.motion.options.${next}`)}));
        }}
      >
        <Icon name={stopped ? "play" : "pause"}/>
      </button>
    </div>
  );
};
