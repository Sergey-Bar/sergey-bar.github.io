/**
 * Engineering record — role, period, scope, ownership and outcomes.
 *
 * Periods are years only. Locations are omitted: every role was in Israel, so
 * repeating it on each one is noise rather than information.
 *
 * Everything here is already published on the LinkedIn profile and the CV —
 * employer work is written at that same level of detail and not beyond it.
 * Defense work goes one step further: no unit, no system names, no
 * infrastructure and no defect specifics, only the kind of platform and the
 * quality work done on it.
 */

export type Role = {
  company: string;
  role: string;
  period: string;
  scope: string;
  ownership: string[];
  impact: string[];
  /** The one line the page shows, restating `scope`, `ownership` and `impact`. */
  brief: string;
};

export const roles: readonly Role[] = [
  {
    company: "Israeli Air Force",
    role: "Senior QA Engineer · Outsourced civilian contractor",
    period: "2025–Present",
    brief: "Sole quality owner. QA from zero, 1,200+ Playwright tests, a release-critical defect blocked.",
    scope:
      "A full-stack data analysis platform with mobile and web clients in a security-critical environment, with zero pre-existing QA infrastructure.",
    ownership: [
      "Sole quality owner, from requirements intake through to release sign-off",
      "Built the complete quality lifecycle from zero: test strategy, quality requirements, coverage planning, quality gates and release criteria",
      "Built the test framework from zero in TypeScript and Python: unit, component, integration, contract and end-to-end tiers, with mocked and real-backend lanes wired into CI",
      "Automated the mobile web client with Playwright on Chromium and WebKit: offline behaviour, failed saves, concurrent edits, accessibility and right-to-left UI",
      "Built flaky-test triage tooling that groups failures by signature, and CI canaries that inject deliberate failures to prove the pipeline can go red",
      "Wrote and merged the agent skills the team's Claude Code and Copilot agents use",
      "Designed the operational project-management system for cross-team visibility",
      "Covered the database beneath the platform as well as the application, alongside the data team",
    ],
    impact: [
      "Blocked a release-critical calculation defect before rollout through AI-assisted code review and deep SQL validation, cross-referencing API responses against database records",
      "Reviewed requirements and architecture docs with developers and project leads before implementation, converting ambiguity into quality requirements and prioritised coverage",
      "Set the team's standards for test design, defect reporting and severity, and served as the single quality point of contact on release readiness and triage",
      "1,200+ Playwright browser tests, an API contract suite covering 295 operations across both clients, and 1,554 role-based authorisation tests with identical results across three runs",
      "Closed coverage gaps in one review cycle with 279 new unit and component tests",
      "Merged product fixes alongside the tests, and fixed a P0 test-isolation bug that could rewrite a developer's working repository",
    ],
  },
  {
    company: "Nova Ltd.",
    role: "QA Engineer · Outsourced contractor",
    period: "2025",
    brief: "Metrology and process-control software for fabs including Samsung, Intel and TSMC.",
    scope:
      "Semiconductor metrology and process-control software deployed to tier-1 fabs including Samsung, Intel and TSMC. A maternity-cover role.",
    ownership: [
      "Managed the defect lifecycle in Azure DevOps with full traceability",
      "Drove root-cause analysis with R&D across software layers and hardware interfaces",
    ],
    impact: [
      "Verified end-to-end measurement and process-control workflows on software interfacing directly with fab machines in production-equivalent environments",
      "Tested message-driven architectures over RabbitMQ across microservices, protecting communication integrity",
      "Reproduced failures on demand across distributed client-server components (Linux/Windows), isolated them to the responsible layer, and drove them through to resolution",
    ],
  },
  {
    company: "Teledyne FLIR",
    role: "QA Engineer, then QA Technical Lead and Scrum Master",
    period: "2022–2025",
    brief: "Led 4 QA engineers. 4 major releases with zero critical production defects.",
    scope:
      "United VMS (Latitude, Horizon and Meridian), an enterprise video management and security platform with thousands of installations across defense, industrial and commercial sectors, at roughly $30M in annual revenue.",
    ownership: [
      "Led 4 QA engineers at 50% hands-on across software, firmware and hardware integration",
      "Ran CI/CD quality integration through Jenkins: automated gates, build stability and flakiness tracking",
      "Defined and tracked QA KPIs for risk-based prioritisation",
      "Served as Scrum Master",
    ],
    impact: [
      "4 major releases delivered with zero critical production defects",
      "Root-caused a critical memory leak with dotMemory and dotTrace to the switch between cameras in a tour; moving the default switch time from 5 seconds to 30 ended the crashes and improved stability and performance by 40%",
      "Cut issue-resolution time by 20% through optimised bug-reporting pipelines and cross-team triage",
      "Ran QA across 12+ concurrent product lines spanning embedded and web components",
      "Validated computer-vision and ML algorithms, from video analytics to motion detection, across distributed camera and sensor deployments",
      "Recognised as the product Subject Matter Expert that R&D and Product relied on; ran developer knowledge-sharing sessions and represented QA in client-facing sales events",
      "Selected by Product leadership to help design the next-generation security platform",
    ],
  },
  {
    company: "Enabley",
    role: "Junior QA Engineer",
    period: "2021–2022",
    brief: "First QA hire on a training platform with 1M+ active users in 25 languages.",
    scope:
      "An enterprise mobile-first training and knowledge platform with 1M+ active users across 25 languages, built on a microservices architecture.",
    ownership: [
      "First QA hire: wrote the product's first test plans, test cases and QA documentation (STP, STD)",
      "Set the bug reporting format: reproduction steps, severity, expected versus actual",
    ],
    impact: [
      "Validated REST APIs with Postman and tested GraphQL queries for data accuracy across the full stack",
      "Executed manual functional, regression and exploratory testing to full requirement coverage across web and mobile-first clients",
      "Bug reporting carried structured reproduction steps and severity classification, which is what made cross-team triage fast",
    ],
  },
];
