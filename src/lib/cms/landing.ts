import {text, type CmsEntry} from "@/lib/cms/content.ts";

/**
 * What the landing page knows about the shape of the CMS's content, in one place.
 *
 * The CMS deliberately publishes no schema for a collection's `data` blob or for what a tag means,
 * so this file is the site's half of that contract: the projects that have a shop on the street, and
 * the collections its timeline is built from.
 */

/** The company's GitHub profile, where the workshop's projects live. */
export const GITHUB_URL = "https://github.com/Im-Fran";

/**
 * The street's shops and the project each one stands for.
 *
 * Every shop is a building modelled by hand (src/pages/home/scene/shops), so a new project in the
 * CMS cannot open one by itself. What the CMS does decide is the project's name and link, matched by
 * slug; the ones here keep the street standing when it has no such entry or does not answer.
 */
export const SHOP_PROJECTS = {
  cafe: {slug: "taschino", name: "TASCHINO", url: "https://github.com/Im-Fran/taschino.cl"},
  university: {slug: "mi-utem", name: "Mi UTEM", url: "https://github.com/exdevutem/miutem"},
  climate: {slug: "clima-space", name: "Clima Space", url: "https://climaspace-cl.franciscosolis.workers.dev/"},
  quotes: {slug: "cotizacion-digital", name: "CotizacionDigital.cl", url: null},
} as const;

export type ShopKey = keyof typeof SHOP_PROJECTS;

export const shopProject = (shop: ShopKey, projects: readonly CmsEntry[] | null): {name: string; url: string | null} => {
  const {slug, name, url} = SHOP_PROJECTS[shop];
  const entry = projects?.find((project) => project.slug === slug);
  return {name: text(entry?.title) ?? name, url: text(entry?.url) ?? url};
};

/**
 * The collections the timeline merges, and whether an entry of each can still be running.
 *
 * A job or a degree with no end date is ongoing and reads "2023 — Present"; a certification with
 * no end date is not ongoing, it is a thing that happened in a year. Without the distinction every
 * credential earned in 2024 would claim to still be in progress.
 */
export const TIMELINE_COLLECTIONS = ["experience", "education", "certifications"] as const;

const ONGOING_COLLECTIONS = new Set<string>(["experience", "education"]);

export const canBeOngoing = (entry: CmsEntry): boolean => ONGOING_COLLECTIONS.has(entry.collection);

const year = (iso: string | null | undefined): number | null => {
  if (!iso) return null;
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? null : parsed.getUTCFullYear();
};

/**
 * The period label beside a timeline entry — "2020 — 2023", "2023 — Present", "2024".
 *
 * `present` and `undated` are passed in rather than looked up here: they are interface copy, which
 * stays in the translation namespaces, and this module is deliberately free of React and i18next.
 */
export const periodLabel = (entry: CmsEntry, labels: {present: string; undated: string}): string => {
  const start = year(entry.started_at);
  if (start === null) return labels.undated;

  const end = year(entry.ended_at);
  if (end !== null) return end === start ? String(start) : `${start} — ${end}`;

  return canBeOngoing(entry) ? `${start} — ${labels.present}` : String(start);
};

/**
 * Timeline order: oldest first, and an entry with no date at all before everything else.
 *
 * The undated entry is the one that opens the story ("self-taught from scratch"), which is why it
 * sorts first rather than last — the CMS's own listing sorts most-recent-first for a card grid,
 * and a timeline reads the other way round.
 */
export const byPeriod = (a: CmsEntry, b: CmsEntry): number => {
  const first = year(a.started_at);
  const second = year(b.started_at);
  if (first === null && second === null) return (a.position ?? 0) - (b.position ?? 0);
  if (first === null) return -1;
  if (second === null) return 1;
  if (first !== second) return first - second;
  return (a.position ?? 0) - (b.position ?? 0);
};
