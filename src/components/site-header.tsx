import {useState, type MouseEvent} from "react";
import {useTranslation} from "react-i18next";
import {Link, useLocation, useNavigate} from "react-router-dom";
import {SignIn, UserCircle} from "@phosphor-icons/react";
import {Button} from "@/components/ui/button/button.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {BrandLockup} from "@/components/brand";
import {NotificationBell} from "@/components/notifications/notification-bell.tsx";
import {UserMenu} from "@/components/notifications/user-menu.tsx";
import {useLanguageToggle} from "@/hooks/useLanguageToggle.ts";
import {useAuth} from "@/lib/auth/auth-context.ts";
import {AUTH_ROUTE} from "@/lib/auth/config.ts";

const links: Array<{ href: string; labelKey: string }> = [
  {href: "#home", labelKey: "nav:home"},
  {href: "#stack", labelKey: "nav:stack"},
  {href: "#projects", labelKey: "nav:projects"},
  {href: "#experience", labelKey: "nav:experience"},
  {href: "#contact", labelKey: "nav:contact"},
];

/**
 * The account corner of the header.
 *
 * The home page is public and stays that way: this reads the site's session from the `AuthProvider`
 * mounted over the whole application and never asks for one. Anonymous visitors get a button that
 * starts the same hand-off `/auth` does, returning here; a signed-in one gets the bell and their
 * own menu. While a stored session is being restored neither is true yet, so the slot holds its
 * shape instead of flashing the sign-in button at somebody who is signed in.
 */
const AccountCorner = () => {
  const {t} = useTranslation("notifications");
  const {status, me, client} = useAuth();
  const navigate = useNavigate();
  const [starting, setStarting] = useState(false);

  if (status === "loading") {
    return <span aria-hidden className="inline-flex h-9 w-9 items-center justify-center opacity-40"><UserCircle size={20}/></span>;
  }

  if (status === "anonymous") {
    return (
      <Button
        variant="secondary"
        size="sm"
        disabled={starting}
        onClick={() => {
          setStarting(true);
          /* A hand-off that never left the browser falls back to /auth, which explains and retries. */
          client.flow.startAuthorization("/").catch(() => {
            setStarting(false);
            navigate(`${AUTH_ROUTE}?return_to=${encodeURIComponent("/")}`);
          });
        }}
      >
        {starting ? <Spinner size={14}/> : <SignIn size={16}/>}
        {t("menu.sign_in")}
      </Button>
    );
  }

  return (
    <>
      <NotificationBell/>
      {/* The profile could not be read (a network fault kept the session): the bell still works,
          and there is no name or picture to draw the menu with. */}
      {me ? <UserMenu/> : null}
    </>
  );
};

/**
 * Scrolls to a section of the home page and records it in the address bar.
 *
 * A plain `<a href="#x">` changes the hash through the browser, which the router sees as a
 * navigation and answers with `ScrollRestoration` — in Firefox that lands after the smooth scroll
 * has started and cancels it, so the link only worked on the second click (when the hash no longer
 * changed). Handling the click here keeps the router out of it. `scrollIntoView` with no explicit
 * behavior defers to the CSS `scroll-behavior`, so reduced motion is still honored.
 */
const goToSection = (event: MouseEvent<HTMLAnchorElement>, hash: string) => {
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  event.preventDefault();
  target.scrollIntoView();
  settleOn(target);
  window.history.replaceState(window.history.state, "", hash);
};

/**
 * Sections above the target finish loading (skeleton → content) while a smooth scroll is still
 * running, so it can land a few hundred px off. Once scrolling stops, check where the target
 * actually ended up and scroll again if it is not at the top edge. Bounded, so it cannot chase a
 * page that keeps moving.
 */
const settleOn = (target: HTMLElement, attempts = 3) => {
  if (attempts <= 0) return;
  let done = false;
  const check = () => {
    if (done) return;
    done = true;
    window.removeEventListener("scrollend", check);
    const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (Math.abs(target.getBoundingClientRect().top - offset) > 4 && !atBottom) {
      target.scrollIntoView();
      settleOn(target, attempts - 1);
    }
  };
  window.addEventListener("scrollend", check, {once: true});
  /* Browsers without `scrollend`, or a scroll that never needed to move: check anyway. */
  window.setTimeout(check, 1200);
};

/**
 * The site header: the brand, the home page's sections, the language toggle and the account corner.
 *
 * On the home page the links scroll to their section. On any other page (`/contact`, `/support`)
 * they go to that section of the home page instead, so the header reads the same everywhere.
 */
export const SiteHeader = () => {
  const {t} = useTranslation();
  const {language, toggleLanguage} = useLanguageToggle();
  const onHome = useLocation().pathname === "/";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-neutral-800 bg-bg/78 backdrop-blur-[14px]">
      <nav className="container mx-auto flex items-center justify-between gap-3 px-4 py-4">
        {/* The header's own px-4/py-4 already exceeds the brand's clear space at this mark size. */}
        {onHome ? (
          <a href="#home" onClick={(event) => goToSection(event, "#home")} className="inline-flex shrink-0 items-center">
            <BrandLockup size={26} tone="auto"/>
          </a>
        ) : (
          <Link to="/" className="inline-flex shrink-0 items-center">
            <BrandLockup size={26} tone="auto"/>
          </Link>
        )}
        <div className="flex items-center gap-2 sm:gap-6">
          {/* From `lg` rather than `sm`: with the account corner beside them, five links no longer
              fit on one line at tablet widths, and the sections are one scroll away regardless. */}
          {links.map((link) => {
            const className = "hidden text-sm text-neutral-300 hover:text-text transition-colors lg:inline";
            return onHome ? (
              <a key={link.href} href={link.href} onClick={(event) => goToSection(event, link.href)} className={className}>
                {t(link.labelKey)}
              </a>
            ) : (
              <Link key={link.href} to={{pathname: "/", hash: link.href}} className={className}>
                {t(link.labelKey)}
              </Link>
            );
          })}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLanguage}
              aria-label={t("common:toggle_lang", {lang: language === "es" ? "EN" : "ES"})}
            >
              {language === "es" ? "EN" : "ES"}
            </Button>
            <AccountCorner/>
          </div>
        </div>
      </nav>
    </header>
  );
};
