import {CMS_BASE_URL} from "@/lib/cms/config.ts";

/**
 * The website's two public forms, as the CMS service exposes them.
 *
 * Plain `fetch` on purpose. Everything else that talks to this service goes through the
 * authenticated client in `@/lib/cms/client.ts`, which also builds the CMS's own auth stack when it
 * is first imported — pulling that into the home page's bundle for two anonymous requests would
 * load the editors' machinery for every visitor. These calls need no session, no refresh and no
 * token, so none of it is here.
 *
 * Nothing in this module knows where a message is delivered. That is decided by the service from
 * which route was posted to, and it is deliberately never sent to the browser: the forms exist so
 * that no inbox address has to be printed anywhere a scraper can read it.
 */

export type InboxKind = "contact" | "support";

export type InboxConfig = {
  /** The bot check: whether it is required and the public site key to render it with. */
  turnstile: {required: boolean; site_key: string | null};
};

export type InboxMessage = {
  name: string;
  email: string;
  subject: string;
  message: string;
  /** Support only: the product the request was opened from. */
  product?: string;
  /** The solved Turnstile token, when a challenge is required. */
  turnstile_token?: string | null;
  /** Honeypot. Rendered hidden; a person leaves it empty and a bot fills it. */
  website?: string;
};

/** Why a submission did not go through, reduced to what the screen can act on. */
export type InboxFailure = "invalid" | "challenge" | "rate_limited" | "unavailable";

export class InboxError extends Error {
  readonly failure: InboxFailure;

  constructor(failure: InboxFailure) {
    super(failure);
    this.name = "InboxError";
    this.failure = failure;
  }
}

const TIMEOUT_MS = 20_000;

const failureFor = (status: number): InboxFailure => {
  if (status === 429) return "rate_limited";
  if (status === 400) return "invalid";
  return "unavailable";
};

export const inboxApi = {
  /** Whether the forms need a challenge. A failure is not an error: the form just renders without one. */
  config: async (signal?: AbortSignal): Promise<InboxConfig | null> => {
    try {
      const response = await fetch(`${CMS_BASE_URL}/inbox/config`, {signal});
      if (!response.ok) return null;
      const body = (await response.json()) as {data?: InboxConfig};
      return body.data ?? null;
    } catch {
      return null;
    }
  },

  /** Sends a message. Resolves when the service accepted it; rejects with an `InboxError`. */
  send: async (kind: InboxKind, message: InboxMessage): Promise<void> => {
    let response: Response;
    try {
      response = await fetch(`${CMS_BASE_URL}/${kind}`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(message),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch {
      throw new InboxError("unavailable");
    }

    if (response.ok) return;

    /*
     * A 400 is either a field the service refused or a challenge that did not hold up, and the two
     * need different advice. The service words the second one, so it is told apart by saying so
     * explicitly rather than by parsing its sentence.
     */
    if (response.status === 400) {
      const body = (await response.json().catch(() => ({}))) as {error?: unknown};
      const challenge = typeof body.error === "string" && /verification|challenge/i.test(body.error);
      throw new InboxError(challenge ? "challenge" : "invalid");
    }

    throw new InboxError(failureFor(response.status));
  },
};
