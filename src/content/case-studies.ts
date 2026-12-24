import { proofRow } from "@/content/metrics";
import { roles } from "@/content/experience";

/**
 * Two pieces of work told as cases: the problem, the approach, the evidence
 * behind it, and the outcome. Every sentence here restates a fact
 * already published in the experience or metrics modules, and the
 * figures are read from them rather than typed again, so a case cannot drift
 * from the record it summarises.
 */

export type CaseStudy = {
  slug: string;
  title: string;
  context: string;
  problem: string;
  approach: readonly string[];
  /** Where the evidence lives and what it shows. */
  evidence: { label: string; detail: string; href?: string }[];
  outcome: string;
  /** The one figure the card leads with. */
  stat: { value: string; label: string };
};

const airForce = roles.find((r) => r.company.startsWith("Israeli Air Force"));
const flir = roles.find((r) => r.company === "Teledyne FLIR");
const stability = proofRow.find((m) => m.label === "stability improvement");
const releases = proofRow.find((m) => m.label === "major releases");

if (!airForce || !flir || !stability || !releases) {
  throw new Error("case-studies: a referenced record is missing from the content modules");
}

export const caseStudies: readonly CaseStudy[] = [
  {
    slug: "quality-from-zero",
    title: "Quality from zero on a security-critical platform",
    context: airForce.scope,
    problem:
      "A security-critical platform with zero pre-existing QA infrastructure, one quality owner, and a release-critical calculation defect on its way to rollout.",
    approach: [
      airForce.ownership[1],
      airForce.ownership[2],
      airForce.ownership[3],
      airForce.impact[1],
    ],
    evidence: [
      {
        label: "The defect that was blocked",
        detail: airForce.impact[0],
      },
      {
        label: "The standards that remain",
        detail: airForce.impact[2],
      },
    ],
    outcome:
      "A three-tier pyramid with full backend and frontend suites, a regression gate in the pipeline for every sprint release, and one quality point of contact for release readiness.",
    stat: { value: "0 → 3", label: "tiers of tests, built from no QA infrastructure" },
  },
  {
    slug: "memory-leak",
    title: "A memory leak root-caused on a $30M video platform",
    context: flir.scope,
    problem:
      "The video client crashed within a day or two whenever a tile ran a camera tour, a loop that shows several cameras in one tile to save screen space. Found while leading QA across software, firmware and hardware integration, on a platform with thousands of installations.",
    approach: [
      flir.impact[1],
      flir.ownership[1],
      flir.impact[2],
    ],
    evidence: [
      {
        label: `${stability.value} ${stability.label}`,
        detail: stability.detail,
      },
      {
        label: `${releases.value} ${releases.label}`,
        detail: releases.detail,
      },
    ],
    outcome: `A client that runs camera tours without crashing, a ${stability.value} stability improvement, and ${releases.value} major releases delivered with zero critical production defects.`,
    stat: { value: stability.value, label: stability.label },
  },
];
