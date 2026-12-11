/**
 * The record at a glance, restated as a spec sheet.
 *
 * Every row is a fact the published CV or LinkedIn profile states directly:
 * the headline, the sectors, the top skills and the languages. Nothing here is
 * a claim; the sections behind each row carry the evidence.
 */

export const profile = {
  /** The LinkedIn headline, verbatim in substance. */
  headline: "QA Tech Lead & AI Automation Engineer",
  sectors: [
    "Defense",
    "Semiconductor Metrology",
    "Enterprise Security",
    "SaaS",
  ],
  /** LinkedIn top skills, in the order the profile lists them. */
  topSkills: ["Team Leadership", "Quality Assurance", "Test Automation"],
  /** The headline's instruments. */
  instruments: ["Embedded · HW/SW", "Python", "Playwright", "CI/CD"],
  /** The distinction About opens with, worded as the roles in `experience.ts` state it. */
  distinction:
    "I was the first QA hire on a product twice. At Enabley I wrote its first test plans and QA documentation. On a defence platform I am the sole quality owner, and built its quality lifecycle from zero: strategy, gates, release criteria, automation.",
} as const;
