import {useTranslation} from "react-i18next";
import {StableLabel} from "@/components/ui/stable-label.tsx";
import {cdn} from "@/lib/cdn.ts";
import {text, useCmsCollections} from "@/lib/cms/content.ts";
import {byPeriod, periodLabel, TIMELINE_COLLECTIONS} from "@/lib/cms/landing.ts";
import {SectionError, SectionSkeleton} from "@/pages/home/components/section-state.tsx";

/**
 * Who is behind the company, with a timeline merged from three CMS collections.
 *
 * A career reads as one sequence, but the CMS models it as `experience`, `education` and
 * `certifications`, which is the right split for editing and the wrong one for reading. The period
 * beside each entry is derived from its dates, so "2023 — Present" closes itself the day an editor
 * sets an end date.
 */
export const About = () => {
  const {t} = useTranslation("home");
  const {data, error, reload} = useCmsCollections(TIMELINE_COLLECTIONS);
  const periods = {present: t("about.present"), undated: t("about.undated")};

  return (
    <section data-stop="6.6" aria-labelledby="about-title" className="fs-home-stop">
      <div className="fs-home-wrap">
        <div id="experience" className="fs-home-card fs-home-card-wide fs-light-surface">
          <div className="fs-home-profile">
            <img src={cdn("profile-picture.webp")} width={104} height={104} loading="lazy" alt="Francisco Solís Maturana"/>
            <h2 id="about-title"><StableLabel k="home:about.title"/></h2>
          </div>
          <p><StableLabel k="home:about.lead"/></p>
          <div className="fs-home-timeline">
            {/* What there is stays up while the other language loads, so switching does not blank it. */}
            {!data && !error && <SectionSkeleton count={1} itemClassName="h-72"/>}
            {!data && error && <SectionError error={error} onRetry={reload}/>}
            {data && (
              <ol>
                {[...data].sort(byPeriod).map((entry) => {
                  const organisation = text(entry.subtitle);
                  return (
                    <li key={entry.id}>
                      <b>{periodLabel(entry, periods)}</b>
                      <span>{organisation ? `${organisation} · ${entry.title}` : entry.title}</span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
