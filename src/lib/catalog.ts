import site from "../../site.config.json";
import articles from "../../content/en/library.json";
import citations from "../../content/en/sources.json";
import calculators from "../../content/en/tools.json";

import { concepts, type ExpertReview, type NormativeData } from "./entities";

export interface Entry {
  slug: string;
  hub: string;
  title: string;
  summary: string;
  category: string;
  kind: string;
  facts: { label: string; value: string }[];
  sections: { heading: string; paragraphs: string[]; steps?: string[] }[];
  sources: string[];
  related: string[];
  athorix?: boolean;
  status?: "draft" | "published";
  review?: ExpertReview;
  norms?: NormativeData[];
}
export interface Source {
  title: string;
  url: string;
  detail: string;
}
export const sources: Record<string, Source> = citations;
export const hubs = [
  {
    slug: "testing",
    name: "Functional Testing",
    short: "Testing",
    icon: "testing",
    unit: "protocols",
    summary:
      "Choose a field test by the movement or capacity you want to measure. Each protocol explains the setup, what to record and how to interpret the result.",
  },
  {
    slug: "biomechanics",
    name: "Biomechanics",
    short: "Biomechanics",
    icon: "mechanics",
    unit: "guides",
    summary:
      "Understand movement through joint positions, forces and side-to-side differences. Read each observation in the context of the task that produced it.",
  },
  {
    slug: "mobility",
    name: "Mobility & Stability",
    short: "Mobility",
    icon: "mobility",
    unit: "guides",
    summary:
      "Explore joint range and control in specific positions. Follow each guide from the movement itself to an appropriate way to observe or measure it.",
  },
  {
    slug: "technology",
    name: "Sports Technology",
    short: "Technology",
    icon: "technology",
    unit: "guides",
    summary:
      "Look inside the cameras, sensors and software used to measure movement. Find out which signals each method captures and where uncertainty enters.",
  },
  {
    slug: "exercises",
    name: "Exercise Library",
    short: "Exercises",
    icon: "exercise",
    unit: "exercises",
    summary:
      "Browse movement practice by purpose. Each exercise describes the setup, the action to pay attention to and a way to adjust the task.",
  },
  {
    slug: "performance",
    name: "Performance",
    short: "Performance",
    icon: "performance",
    unit: "guides",
    summary:
      "Put performance measurements in context. Explore how testing conditions, timing and the choice of metric affect comparisons between sessions.",
  },
  {
    slug: "tools",
    name: "Tools & Calculators",
    short: "Calculators",
    icon: "tools",
    unit: "calculators",
    summary:
      "Work with your own measurements. Each calculator shows the method, units, an example and the limits of what the result can tell you.",
  },
  {
    slug: "research",
    name: "Research Methods",
    short: "Research",
    icon: "research",
    unit: "guides",
    summary:
      "Read sports science studies with the measurement method in view. Explore what the evidence supports and which questions remain open.",
  },
];
export const categories = [
  {
    slug: "movement-screening",
    name: "Movement Screening",
    summary:
      "Observe how a person completes a defined task. These protocols help describe movement strategies and balance under repeatable conditions.",
  },
  {
    slug: "mobility-testing",
    name: "Mobility Testing",
    summary:
      "Measure movement available at a joint under a specified position and load. Compare like-for-like setups when following change over time.",
  },
  {
    slug: "performance-testing",
    name: "Performance Testing",
    summary:
      "Measure an outcome such as jump distance or completed repetitions. Standardize the instructions and the scoring rule before comparing performances.",
  },
];
export const entries: Entry[] = ([...articles, ...calculators] as Entry[]).filter(
  (e) => e.status !== "draft",
);
export const urlOf = (e: Entry) => `/${e.hub}/${e.slug}/`;
export const hubOf = (slug: string) => {
  const hub = hubs.find((h) => h.slug === slug);
  if (!hub) throw new Error(`Unknown discipline: ${slug}`);
  return hub;
};
export const members = (slug: string) => entries.filter((e) => e.hub === slug);
export const liveHubs = hubs.filter((h) => members(h.slug).length);
export const liveCategories = categories.filter((c) =>
  members("testing").some((e) => e.category === c.slug),
);
export const bySlug = new Map(entries.map((e) => [e.slug, e]));
if (bySlug.size !== entries.length) throw new Error("Duplicate entity slug");
for (const entry of entries) {
  hubOf(entry.hub);
  if (
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug) ||
    !entry.title.trim() ||
    !entry.summary.trim() ||
    !entry.sections.length
  )
    throw new Error(`Incomplete public entry: ${entry.slug}`);
  if (entry.sections.some((s) => !s.heading || (!s.paragraphs.length && !s.steps?.length)))
    throw new Error(`Empty section in ${entry.slug}`);
  if (entry.hub === "testing" && !categories.some((c) => c.slug === entry.category))
    throw new Error(`Invalid category for ${entry.slug}`);
  if (!entry.sources.length || entry.sources.some((id) => !sources[id]))
    throw new Error(`Missing sources for ${entry.slug}`);
  for (const dataset of entry.norms || []) {
    if (
      !sources[dataset.source] ||
      !dataset.population ||
      !dataset.protocol ||
      dataset.sampleSize < 1 ||
      !dataset.unit ||
      !dataset.values.length
    )
      throw new Error(`Incomplete normative data for ${entry.slug}`);
  }
  for (const id of entry.related)
    if (!bySlug.has(id)) throw new Error(`Missing relation from ${entry.slug} to ${id}`);
}
for (const term of concepts) {
  if (term.entries.some((slug) => !bySlug.has(slug)))
    throw new Error(`Missing entry for topic ${term.id}`);
  if (term.guide && !bySlug.has(term.guide)) throw new Error(`Missing topic guide for ${term.id}`);
  if (term.region && !concepts.some((c) => c.id === term.region && c.type === "BodyRegion"))
    throw new Error(`Unknown anatomical region for ${term.id}`);
}
export const editorialPages = [
  {
    slug: "about",
    title: "About Sportnovation",
    summary:
      "How Sportnovation approaches sports science, who the library serves and how it relates to Athorix.",
  },
  {
    slug: "editorial-policy",
    title: "Editorial Policy",
    summary:
      "How we select sources, distinguish observations from conclusions, label expert review and handle corrections.",
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    summary:
      "How search, calculators, local fonts and external links handle information on Sportnovation.",
  },
  {
    slug: "contact",
    title: "Contact",
    summary:
      "Send a correction, ask about a source or get in touch with the Sportnovation project through Athorix.",
  },
];
export const indexablePaths = [
  "/",
  "/library/",
  ...liveHubs.map((h) => `/${h.slug}/`),
  ...liveCategories.map((c) => `/testing/category/${c.slug}/`),
  ...entries.map(urlOf),
  ...editorialPages.map((p) => `/${p.slug}/`),
];
export const { origin, language } = site;
export function athorixUrl(path: string, placement: string, fragment = "how-it-works") {
  const u = new URL("https://athorix.ai/");
  u.search = new URLSearchParams({
    utm_source: "sportnovation",
    utm_medium: "referral",
    utm_campaign: "movement-library",
    utm_content: `${path.split("/").filter(Boolean).join("_") || "home"}_${placement}`,
  }).toString();
  u.hash = fragment;
  return u.href;
}
