import {useTranslation} from "react-i18next";
import {Link, useSearchParams} from "react-router-dom";
import {ArrowLeft} from "@phosphor-icons/react";
import {SiteHeader} from "@/components/site-header.tsx";
import {Button} from "@/components/ui/button/button.tsx";
import {InboxForm} from "@/components/inbox-form.tsx";
import {CONTACT_ROUTE} from "@/lib/company.ts";

/** What a `?product=` is allowed to be. It is read from the address bar, so it is bounded and flat. */
const readProduct = (value: string | null) => {
  const cleaned = [...(value ?? "")]
    .map((char) => (char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127 ? " " : char))
    .join("")
    .trim()
    .slice(0, 120);
  return cleaned || undefined;
};

/**
 * `/support`: where somebody asks for help with an app, a purchase or a download.
 *
 * Support is its own form, delivered to its own inbox, so a request for help is never lost in the
 * same pile as a business enquiry. A product page links here with `?product=<name>`: the name is
 * sent with the request and filled in as the subject, which is what saves the visitor typing which
 * app it is about.
 */
const SupportPage = () => {
  const {t} = useTranslation(["contact"]);
  const [params] = useSearchParams();
  const product = readProduct(params.get("product"));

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

        <p className="mb-3 text-[13px] uppercase tracking-[0.08em] text-accent-300">{t("contact:support.kicker")}</p>
        <h1 className="mb-4 text-[clamp(32px,5vw,48px)] text-text">{t("contact:support.page_title")}</h1>
        <p className="mb-10 text-neutral-400">{t("contact:support.body")}</p>

        {/* Keyed on the product so a different `?product=` starts a fresh form, not a stale subject. */}
        <InboxForm key={product ?? ""} kind="support" product={product} defaultSubject={product ?? ""}/>

        <p className="mt-12 text-sm text-neutral-400">
          {t("contact:support.not_support")}{" "}
          <Link to={CONTACT_ROUTE} className="text-accent-300 underline underline-offset-4 hover:text-text">
            {t("contact:support.contact_link")}
          </Link>
        </p>
      </div>
    </section>
    </>
  );
};

export default SupportPage;
