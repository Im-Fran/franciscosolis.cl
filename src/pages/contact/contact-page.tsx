import {useTranslation} from "react-i18next";
import {Link} from "react-router-dom";
import {ArrowLeft, Lifebuoy} from "@phosphor-icons/react";
import {SiteHeader} from "@/components/site-header.tsx";
import {Button} from "@/components/ui/button/button.tsx";
import {InboxForm} from "@/components/inbox-form.tsx";
import {SUPPORT_ROUTE} from "@/lib/company.ts";

/**
 * `/contact`: the page behind every "write to us" on the site and in the emails it sends.
 *
 * It exists as a route of its own, rather than only as the home page's contact section, so there is
 * an address to link to from places that are not the home page — the footer, the legal pages, the
 * footer of every transactional email. Legal and privacy requests come in through here too, which is
 * why the form says so.
 */
const ContactPage = () => {
  const {t} = useTranslation(["contact"]);

  return (
    <>
    <SiteHeader/>
    <section className="relative w-full overflow-hidden">
      <div className="container relative z-10 mx-auto max-w-2xl px-4 pt-32 pb-24">
        <Button asChild variant="ghost" size="sm" className="mb-10">
          <Link to="/">
            <ArrowLeft size={16}/>
            {t("contact:page.back")}
          </Link>
        </Button>

        <p className="mb-3 text-[13px] uppercase tracking-[0.08em] text-accent-300">{t("contact:kicker")}</p>
        <h1 className="mb-4 text-[clamp(32px,5vw,48px)] text-text">{t("contact:page.title")}</h1>
        <p className="mb-10 text-neutral-400">{t("contact:page.lead")}</p>

        <InboxForm kind="contact"/>

        <p className="mt-12 flex items-start gap-3 text-sm text-neutral-400">
          <Lifebuoy size={20} aria-hidden className="mt-0.5 shrink-0 text-accent-300"/>
          <span>
            {t("contact:page.support_hint")}{" "}
            <Link to={SUPPORT_ROUTE} className="text-accent-300 underline underline-offset-4 hover:text-text">
              {t("contact:page.support_link")}
            </Link>
          </span>
        </p>
      </div>
    </section>
    </>
  );
};

export default ContactPage;
