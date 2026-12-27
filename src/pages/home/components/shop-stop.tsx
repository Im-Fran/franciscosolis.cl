import type {ReactNode} from "react";
import {useTranslation} from "react-i18next";
import {Link} from "react-router-dom";
import {StableLabel} from "@/components/ui/stable-label.tsx";
import type {CmsEntry} from "@/lib/cms/content.ts";
import {GITHUB_URL, shopProject, type ShopKey} from "@/lib/cms/landing.ts";
import {CONTACT_ROUTE} from "@/lib/company.ts";

type StopCardProps = {
  shop: ShopKey | "workshop";
  stop: number;
  /** Anchor of the card, for the one the header links to. */
  id?: string;
  subtitle: string;
  children: ReactNode;
};

const StopCard = ({shop, stop, id, subtitle, children}: StopCardProps) => {
  const titleId = `${shop}-title`;

  return (
    <section data-stop={stop} aria-labelledby={titleId} className="fs-home-stop">
      <div className="fs-home-wrap">
        <div id={id} className="fs-home-card fs-home-card-short fs-light-surface">
          <h2 id={titleId}><StableLabel k={`home:shops.${shop}.title`}/></h2>
          <p className="fs-home-card-subtitle">{subtitle}</p>
          <p><StableLabel k={`home:shops.${shop}.body`}/></p>
          {children}
        </div>
      </div>
    </section>
  );
};

export type ShopStopProps = {
  shop: ShopKey;
  stop: number;
  id?: string;
  projects: readonly CmsEntry[] | null;
  /** Follows the project's name, for the ones that are also a place. */
  suffix?: string;
};

/** A shop on the street and the project behind it. One with no address yet links to the contact form. */
export const ShopStop = ({shop, stop, id, projects, suffix = ""}: ShopStopProps) => {
  const {t} = useTranslation("home");
  const {name, url} = shopProject(shop, projects);

  return (
    <StopCard shop={shop} stop={stop} id={id} subtitle={`${name}${suffix}`}>
      {/* ponytail: the quotes product stays "in development" even if the CMS gives it a URL; its copy has to change with it. */}
      {url && shop !== "quotes" ? (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          aria-label={t(`shops.${shop}.cta_label`, {name})}
          className="fs-home-card-link"
        >
          <StableLabel k={`home:shops.${shop}.cta`}/>
        </a>
      ) : (
        <Link to={CONTACT_ROUTE} className="fs-home-card-link"><StableLabel k={`home:shops.${shop}.cta`}/></Link>
      )}
    </StopCard>
  );
};

/** The open workshop, which stands for the open source work rather than for a single project. */
export const Workshop = () => {
  const {t} = useTranslation("home");

  return (
    <StopCard shop="workshop" stop={6} subtitle={t("shops.workshop.subtitle")}>
      <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="fs-home-card-link"><StableLabel k="home:shops.workshop.cta"/></a>
    </StopCard>
  );
};
