import {useTranslation} from "react-i18next";
import {LANGUAGES, useA11y} from "@/lib/a11y";
import {cn} from "@/lib/utils.ts";

export type StableLabelProps = {
  /** The full key, namespace included: `nav:contact`. */
  k: string;
  className?: string;
};

/**
 * A translated text that takes up the same room in every language, so switching between them does
 * not resize a button or push whatever comes after it.
 *
 * The other language is drawn invisibly in the same grid cell by a pseudo-element (`.fs-stable` in
 * src/lib/main.css), which keeps it out of the DOM, the accessible name and the clipboard.
 */
export const StableLabel = ({k, className}: StableLabelProps) => {
  const {t, i18n} = useTranslation();
  const {preferences} = useA11y();
  const other = LANGUAGES.find((language) => language !== preferences.language)!;

  return (
    <span className={cn("fs-stable", className)} data-other={i18n.exists(k, {lngs: [other]}) ? t(k, {lng: other}) : undefined}>
      <span>{t(k)}</span>
    </span>
  );
};
