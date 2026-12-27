import {lerp, smoothstep} from "./math.ts";

/** A section of the page and the stop of the tour it belongs to. */
export type StopSection = {element: HTMLElement; stop: number};

/** A scroll position and the stop that is centred there. */
export type Mark = {scroll: number; stop: number};

export const measureStops = (sections: readonly StopSection[]): Mark[] => {
  const marks = sections.map(({element, stop}) => {
    const {top, height} = element.getBoundingClientRect();
    return {scroll: Math.max(0, top + window.scrollY + height / 2 - window.innerHeight / 2), stop};
  });
  if (marks.length) {
    marks[0].scroll = 0;
    const last = marks[marks.length - 1];
    last.scroll = Math.min(last.scroll, document.documentElement.scrollHeight - window.innerHeight);
  }
  return marks;
};

/** Where the tour is for a scroll position. It lingers at each stop before leaving for the next. */
export const stopAt = (marks: readonly Mark[], scroll: number) => {
  for (let i = 1; i < marks.length; i++) {
    const from = marks[i - 1];
    const to = marks[i];
    if (scroll <= to.scroll) {
      return lerp(from.stop, to.stop, smoothstep(0.1, 0.9, (scroll - from.scroll) / (to.scroll - from.scroll || 1)));
    }
  }
  return marks.at(-1)?.stop ?? 0;
};

export const nearestStop = (marks: readonly Mark[], scroll: number) =>
  marks.reduce<Mark | null>(
    (nearest, mark) => (!nearest || Math.abs(mark.scroll - scroll) < Math.abs(nearest.scroll - scroll) ? mark : nearest),
    null,
  )?.stop ?? 0;
