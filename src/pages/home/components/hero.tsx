import {useTranslation} from "react-i18next";
import {SectionLink} from "@/components/site-header.tsx";
import {StableLabel} from "@/components/ui/stable-label.tsx";

export const Hero = () => {
  const {t} = useTranslation("home");

  return (
    <section id="home" data-stop="0" aria-labelledby="home-title" className="fs-home-hero">
      <div className="fs-home-wrap">
        <h1 id="home-title"><StableLabel k="home:hero.title"/></h1>
        {/* The canvas is hidden from assistive technology, so this is where it gets described. */}
        <p className="sr-only">{t("scene.description")}</p>
        <p><StableLabel k="home:hero.lead"/></p>
        <div className="fs-home-actions">
          <SectionLink href="#contact" className="fs-home-button"><StableLabel k="home:hero.cta_contact"/></SectionLink>
          <SectionLink href="#services" className="fs-home-button fs-home-button-light"><StableLabel k="home:hero.cta_tour"/></SectionLink>
        </div>
      </div>
    </section>
  );
};
