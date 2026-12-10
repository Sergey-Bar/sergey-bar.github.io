import { mjolnir } from "@/content/mjolnir-facts";
import { npmStats } from "@/content/npm-stats";

/**
 * Projects: three projects, each explained briefly and linked to its public
 * repository. Every claim traces to that repository's README.
 */

export type Project = {
  slug: string;
  name: string;
  kind: string;
  tagline: string;
  repo: string;
  repoLabel: string;
  /** Two or three sentences. Not a case study. */
  about: string;
  /** The one figure the card leads with. */
  stat: { value: string; label: string };
  /** The product's own screen, shown on the card, 1440px wide. Mjolnir shows a recorded scan instead. */
  shot?: { src: string; alt: string; height: number };
  /** A running copy a visitor can try, where the project publishes one. */
  demo?: string;
  facts: { label: string; value: string }[];
};

export const projects: readonly Project[] = [
  {
    slug: "mjolnir",
    name: "Mjolnir",
    kind: "Verification trust engine",
    tagline: "Your tests are lying to you. It proves it.",
    repo: "https://github.com/Sergey-Bar/Mjolnir",
    repoLabel: "github.com/Sergey-Bar/Mjolnir",
    about:
      "An open-source static scanner that reads test suites and CI workflows, weighs every finding by the evidence behind it, and scores whether the verification can be trusted. A green checkmark is not evidence, and the failure that costs the most is a pipeline that cannot go red at all.",
    stat: {
      value: `${mjolnir.rules.total} rules`,
      label: `${mjolnir.rules.measured} of them carry a measured false-positive rate`,
    },
    // Derived from the drift-locked census, never typed here: a census refresh
    // that changes any of these changes this page or fails CI.
    facts: [
      { label: "downloads, 30 days", value: npmStats.downloadsLastMonth.toLocaleString("en-US") },
      { label: "downloads, all time", value: npmStats.downloadsAllTime.toLocaleString("en-US") },
      { label: "rules", value: String(mjolnir.rules.total) },
      {
        label: "with measured FP rate",
        value: `${mjolnir.rules.measured} of ${mjolnir.rules.total}`,
      },
      { label: "telemetry", value: mjolnir.zeroTelemetry ? "none" : "see docs" },
    ],
  },
  {
    slug: "lupin",
    name: "Lupin",
    kind: "Self-hosted QA control plane",
    tagline: "Every test. One clear answer.",
    repo: "https://github.com/Sergey-Bar/Lupin",
    repoLabel: "github.com/Sergey-Bar/Lupin",
    about:
      "The layer between test producers and the people who have to trust them. One result model for Playwright, JUnit, Allure, k6 and OWASP ZAP, with each run, retry and artifact kept together. Quality gates answer unknown or not configured instead of quietly passing, and flaky tests go into an audited quarantine: set aside, never hidden.",
    stat: {
      value: "5 → 1",
      label: "test report formats (Playwright, JUnit, Allure, k6, ZAP) into one result model",
    },
    shot: {
      src: "/shots/lupin-run.webp",
      alt: "A run in Lupin: 2 of 8 tests failed, with the run's phases and its counts",
      height: 548,
    },
    // From the Lupin README, which names each of these.
    facts: [
      { label: "inputs", value: "Playwright · JUnit · Allure · k6 · ZAP" },
      { label: "retries", value: "recorded as flaky" },
      { label: "install", value: "Docker only" },
      { label: "licence", value: "MIT" },
    ],
  },
  {
    slug: "penny",
    name: "Penny",
    kind: "Local-first household finance app",
    tagline: "All of your household's money in one place, on your own computer.",
    repo: "https://github.com/Sergey-Bar/Penny",
    repoLabel: "github.com/Sergey-Bar/Penny",
    about:
      "A personal finance app for Israeli households that I lead, build and test. It connects to banks and credit cards, pulls the transactions every day and sorts them, then shows what came in, what went out and what will be left at the end of the month. It installs like any other program, with no sign-up, no subscription and no server the data is sent to. Hebrew first and right-to-left, with a full English interface.",
    stat: { value: "18", label: "Israeli banks and card companies, synced daily" },
    shot: {
      src: "/shots/penny-home.webp",
      alt: "Penny's home screen with a sample household: the balance ahead, the next three months and the money the household is losing",
      height: 810,
    },
    demo: "https://penny-finance-demo.vercel.app",
    // From the Penny README (December 2026), which states each of these.
    facts: [
      { label: "pension and investment houses", value: "8" },
      { label: "calculators", value: "25+" },
      { label: "sign-up", value: "none" },
      { label: "runs on", value: "Windows, Mac, Docker" },
      { label: "licence", value: "MIT" },
    ],
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
