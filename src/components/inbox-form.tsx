import {useEffect, useRef, useState} from "react";
import type {FormEvent} from "react";
import {useTranslation} from "react-i18next";
import {PaperPlaneTilt} from "@phosphor-icons/react";
import {Alert} from "@/components/ui/alert.tsx";
import {Button} from "@/components/ui/button/button.tsx";
import {Field, Input, Textarea} from "@/components/ui/input.tsx";
import {Turnstile} from "@/components/auth/turnstile.tsx";
import type {TurnstileHandle} from "@/components/auth/turnstile.tsx";
import {InboxError, inboxApi} from "@/lib/inbox/api.ts";
import type {InboxConfig, InboxKind} from "@/lib/inbox/api.ts";

/* The same ceilings the service enforces, so the browser refuses before the network does. */
const LIMITS = {name: 120, subject: 150, message: 5_000, minMessage: 10} as const;

type Props = {
  kind: InboxKind;
  /** Support only: a product page the request was opened from. Sent along, and shown to nobody. */
  product?: string;
  /** Initial subject, e.g. the product's name. */
  defaultSubject?: string;
  className?: string;
};

/**
 * The contact and the support form: one component, two destinations.
 *
 * They are the same form because they are the same machinery — name, a reply address, a subject
 * and a message, behind the same bot checks. Which inbox a message reaches is decided by the
 * service from the route, so the only thing `kind` changes here is the copy and the endpoint.
 *
 * Three details are worth not re-deriving:
 *
 * - **The honeypot is a text field a person never reaches.** Off-screen rather than `display:none`
 *   (some bots skip hidden fields), `tabIndex -1` and `autoComplete="off"` so neither a keyboard nor
 *   a password manager fills it. A bot that does is answered with the same success a person gets.
 * - **The Turnstile challenge is requested from the service, not assumed.** A deployment with no
 *   keypair says so and the form renders without a widget, exactly as the sign-in screen does.
 * - **A solved token is single-use**, so a refused submit asks the widget for a fresh one — without
 *   that the second attempt would present a token the first already spent.
 */
export const InboxForm = ({kind, product, defaultSubject = "", className}: Props) => {
  const {t, i18n} = useTranslation(["contact"]);
  const [config, setConfig] = useState<InboxConfig | null | undefined>(undefined);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState(defaultSubject);
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [challengeBroken, setChallengeBroken] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const turnstile = useRef<TurnstileHandle>(null);

  useEffect(() => {
    const controller = new AbortController();
    inboxApi.config(controller.signal).then((value) => {
      if (!controller.signal.aborted) setConfig(value);
    });
    return () => controller.abort();
  }, []);

  const siteKey = config?.turnstile.required ? config.turnstile.site_key : null;
  /* Until the service has answered, submitting could skip a challenge it is about to require. */
  const waitingForChallenge = config === undefined || (siteKey !== null && token === null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === "sending" || waitingForChallenge) return;
    setState("sending");
    setError(null);

    try {
      await inboxApi.send(kind, {
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
        ...(product ? {product} : {}),
        turnstile_token: token,
        website: honeypot,
      });
      setState("sent");
    } catch (failure) {
      setState("idle");
      setError(failure instanceof InboxError ? failure.failure : "unavailable");
      /* Spent or not, the token is no good for a second attempt. */
      turnstile.current?.reset();
    }
  };

  if (state === "sent") {
    return (
      <div className={className}>
        <Alert tone="success" title={t(`contact:form.${kind}.sent_title`)}>
          {t(`contact:form.${kind}.sent_body`)}
        </Alert>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={`relative ${className ?? ""}`}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("contact:form.name")} htmlFor={`${kind}-name`} required>
          <Input
            id={`${kind}-name`}
            name="name"
            autoComplete="name"
            required
            maxLength={LIMITS.name}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Field label={t("contact:form.email")} htmlFor={`${kind}-email`} hint={t("contact:form.email_hint")} required>
          <Input
            id={`${kind}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
      </div>

      <Field label={t("contact:form.subject")} htmlFor={`${kind}-subject`} className="mt-5" required>
        <Input
          id={`${kind}-subject`}
          name="subject"
          required
          maxLength={LIMITS.subject}
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
        />
      </Field>

      <Field
        label={t(`contact:form.${kind}.message`)}
        htmlFor={`${kind}-message`}
        hint={t(`contact:form.${kind}.message_hint`)}
        className="mt-5"
        required
      >
        <Textarea
          id={`${kind}-message`}
          name="message"
          rows={7}
          required
          minLength={LIMITS.minMessage}
          maxLength={LIMITS.message}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
      </Field>

      {/* Honeypot: never shown, never reachable by keyboard, never autofilled. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${kind}-website`}>{t("contact:form.leave_empty")}</label>
        <input
          id={`${kind}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      {siteKey && (
        <div className="mt-5">
          <Turnstile
            ref={turnstile}
            siteKey={siteKey}
            language={i18n.language}
            onToken={setToken}
            onError={() => setChallengeBroken(true)}
          />
          {challengeBroken && <p className="mt-2 text-xs text-red-400">{t("contact:form.errors.challenge_unavailable")}</p>}
        </div>
      )}

      {error && (
        <Alert tone="error" className="mt-5">
          {t(`contact:form.errors.${error}`)}
        </Alert>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={state === "sending" || waitingForChallenge}>
          <PaperPlaneTilt size={18} aria-hidden/>
          {state === "sending" ? t("contact:form.sending") : t("contact:form.send")}
        </Button>
        <p className="text-xs text-neutral-500">{t("contact:form.privacy")}</p>
      </div>
    </form>
  );
};
