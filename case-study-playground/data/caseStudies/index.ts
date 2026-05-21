import type { CaseStudy } from "@/lib/types";
import { basata } from "./basata";
import { blandLabs } from "./bland-labs";
import { groveAi } from "./grove-ai";
import { mavenAgi } from "./maven-agi";
import { miaLabs } from "./mia-labs";
import { nextDimensionAi } from "./nextdimensionai";
import { podium } from "./podium";
import { synthpop } from "./synthpop";

export const CASE_STUDIES: CaseStudy[] = [
  miaLabs,
  podium,
  groveAi,
  blandLabs,
  basata,
  synthpop,
  mavenAgi,
  nextDimensionAi,
];

export function getCaseStudy(id: string): CaseStudy | undefined {
  return CASE_STUDIES.find((study) => study.id === id);
}

export {
  miaLabs,
  podium,
  groveAi,
  blandLabs,
  basata,
  synthpop,
  mavenAgi,
  nextDimensionAi,
};
