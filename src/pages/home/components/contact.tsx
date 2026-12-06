import {useRef} from "react";
import {useTranslation} from "react-i18next";
import {Link} from "react-router-dom";
import {EnvelopeSimple, GithubLogo, LinkedinLogo, Lifebuoy, XLogo, InstagramLogo, ThreadsLogo} from "@phosphor-icons/react";
import {Button} from "@/components/ui/button/button.tsx";
import {Badge} from "@/components/ui/badge/badge.tsx";
import {useScrollReveal} from "@/pages/home/hooks/useScrollReveal.ts";
import {ADDRESS_LINE, BUSINESS_ACTIVITY, CONTACT_ROUTE, LEGAL_NAME, SUPPORT_ROUTE} from "@/lib/company.ts";

const socials = [
  {label: "GitHub", href: "https://github.com/Im-Fran", Icon: GithubLogo},
  {label: "LinkedIn", href: "https://linkedin.com/in/fsolism", Icon: LinkedinLogo},
  {label: "X", href: "https://x.com/Im_Fran_", Icon: XLogo},
  {label: "Instagram", href: "https://instagram.com/fran.dev_", Icon: InstagramLogo},
  {label: "Threads", href: "https://threads.net/@fran.dev_", Icon: ThreadsLogo},
];

/**
 * Where a visitor decides to write, so it is also where they find out who they would be writing to.
 *
 * The rest of the page is a portfolio and speaks in the first person; this block is the one place
 * in it that names the company behind the work. It is read from `@/lib/company.ts` for the same
 * reason the footer is — one address, everywhere.
 *
 * There is no email address here, on purpose: the form (on `/contact`) is the way in. A printed mailbox is read by
 * every scraper, and this one received more spam than mail. The message is delivered to an inbox
 * the browser never learns the address of.
 *
 * Support has its own form beside it, on its own page and delivered to its own inbox, so it sits
 * where somebody looking for help would already be looking.
 */
export const Contact = () => {
  const {t} = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  useScrollReveal(sectionRef);

  return (
    <section id="contact" ref={sectionRef} className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full blur-3xl"
        style={{background: "radial-gradient(circle, color-mix(in oklab, var(--color-accent) 18%, transparent), transparent 70%)"}}
      />

      <div className="container relative z-10 mx-auto px-4 pt-24 pb-24 flex flex-col items-center text-center sm:items-start sm:text-left">
        <p className="reveal text-[13px] uppercase tracking-[0.08em] text-accent-300 mb-3">
          {t("contact:kicker")}
        </p>
        <h2 className="reveal text-[clamp(32px,5.5vw,64px)] text-text mb-8 max-w-3xl">
          {t("contact:title")}
        </h2>

        <Button asChild size="lg" className="reveal mb-12">
          <Link to={CONTACT_ROUTE}>
            <EnvelopeSimple size={18} aria-hidden/>
            {t("contact:write_me")}
          </Link>
        </Button>

        <div
          aria-labelledby="contact-support-title"
          role="group"
          className="reveal mb-10 flex w-full max-w-xl flex-col items-center gap-4 rounded-[var(--radius-lg)] border border-neutral-800 p-6 text-center sm:flex-row sm:items-start sm:text-left"
        >
          <Lifebuoy size={28} aria-hidden className="shrink-0 text-accent-300"/>
          <div className="flex flex-col items-center gap-3 sm:items-start">
            <h3 id="contact-support-title" className="text-lg text-text">
              {t("contact:support.title")}
            </h3>
            <p className="text-sm text-neutral-400">
              {t("contact:support.body")}
            </p>
            <Button asChild variant="secondary" size="sm">
              <Link to={SUPPORT_ROUTE}>
                <EnvelopeSimple size={16} aria-hidden/>
                {t("contact:support.cta")}
              </Link>
            </Button>
          </div>
        </div>

        <p className="reveal mb-10 max-w-xl text-sm text-neutral-500">
          <span className="block text-neutral-400">{LEGAL_NAME}</span>
          <span className="block">{BUSINESS_ACTIVITY}</span>
          <span className="block">{ADDRESS_LINE}</span>
        </p>

        <div className="reveal flex flex-wrap items-center justify-center gap-3 sm:justify-start">
          {socials.map(({label, href, Icon}) => (
            <Button key={label} asChild variant="ghost">
              <a href={href} target="_blank" rel="noreferrer">
                <Icon size={18}/>
                {label}
              </a>
            </Button>
          ))}
          <Button variant="ghost" disabled className="opacity-50 gap-2">
            {t("contact:download_cv")}
            <Badge variant="neutral" size="sm">{t("contact:coming_soon")}</Badge>
          </Button>
        </div>
      </div>
    </section>
  );
};
