/**
 * Career metrics. Verified only, strict: every entry carries the document it
 * came from. A number without a source does not go in this file, and a number
 * that a generated source owns is interpolated from it rather than typed twice.
 */

export type Source = "linkedin";

export type Metric = {
  value: string;
  label: string;
  /** One clause. The reader should be able to check it. */
  detail: string;
  /** The one-line form under the pitch. Only the outcomes the hero leads with carry it. */
  hero?: string;
  source: Source;
};

export const proofRow: readonly Metric[] = [
  {
    value: "5",
    label: "years in software QA",
    detail:
      "Since 2021.",
    source: "linkedin",
  },
  {
    value: "4",
    label: "major releases",
    detail:
      "Delivered on United VMS at Teledyne FLIR with zero critical production defects.",
    hero: "major releases shipped with zero critical production defects",
    source: "linkedin",
  },
  {
    value: "2×",
    label: "times first QA hire",
    detail:
      "First QA hire twice: at Enabley, and as sole quality owner of a security-critical defense platform.",
    hero: "first QA hire: on a training platform and on a defence platform",
    source: "linkedin",
  },
  {
    value: "40%",
    label: "stability improvement",
    detail:
      "On the FLIR video client, a camera tour crashed the application within a day or two. After the default switch time moved from 5 seconds to 30, it stopped crashing.",
    hero: "stability improvement from one root-caused memory leak",
    source: "linkedin",
  },
  {
    value: "20%",
    label: "faster issue resolution",
    detail:
      "Optimised bug-reporting pipelines plus cross-team triage at FLIR.",
    source: "linkedin",
  },
];
