/**
 * Site-level constants. Plan §3.3 — no copy lives inside components.
 *
 * The record itself lives on LinkedIn and the work lives on GitHub: this site
 * publishes no CV copy and no phone number; the email is the one direct route. Aligned with
 * the published LinkedIn profile and CV (December 2026).
 */

export const site = {
  name: "Sergey Bar",
  role: "Senior QA Engineer · Test Automation & AI",
  stack: "Playwright · TypeScript · Python · CI/CD | Defense & Security",
  domain: "https://sergey-bar.github.io",
  title:
    "Sergey Bar · Senior QA Engineer · Test Automation & AI | Playwright · TypeScript · Python · CI/CD | Defense & Security",
  // Under 160 characters, so a search result shows all of it.
  description:
    "Senior QA Engineer, test automation and AI. 5+ years in defense, semiconductor and enterprise security: test frameworks from zero in TypeScript and Python.",
  locale: "en_US",
  location: "Israel",
} as const;

/**
 * There is no CV page on this site. LinkedIn is the contact route and the
 * repositories are the evidence; the CV is sent on request, by email or on
 * LinkedIn, so it is never a file a crawler can lift.
 */
export const contact = {
  linkedin: "https://www.linkedin.com/in/sergeybar",
  github: "https://github.com/Sergey-Bar",
  email: "Sergeybaris@gmail.com",
  /** Where a barrier or a mistake on the site can be reported in the open. */
  questions: "https://github.com/Sergey-Bar/sergey-bar.github.io/issues/new",
  /** The runs of the workflow that checks this site before it is published. */
  checks: "https://github.com/Sergey-Bar/sergey-bar.github.io/actions/workflows/verify.yml",
} as const;

export const availability = {
  /** One lane: a page that asks for two kinds of job reads as unsure of both. */
  roles: ["QA Roles"],
} as const;
