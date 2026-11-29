import vocabulary from "../../content/en/entities.json";
export type EntityType =
  | "Joint"
  | "Muscle"
  | "BodyRegion"
  | "MovementPattern"
  | "FunctionalLimitation"
  | "MovementCompensation"
  | "Sport"
  | "Metric"
  | "Technology";
export interface Concept {
  id: string;
  type: EntityType;
  name: string;
  region?: string;
  guide?: string;
  unit?: string;
  entries: string[];
}
export interface NormativeData {
  source: string;
  population: string;
  protocol: string;
  unit: string;
  sampleSize: number;
  values: { label: string; value: number }[];
}
export interface ExpertReview {
  name: string;
  profile: string;
  expertise: string;
  date: string;
}
export const concepts = vocabulary as Concept[];
export const topicsFor = (slug: string) => concepts.filter((c) => c.entries.includes(slug));
