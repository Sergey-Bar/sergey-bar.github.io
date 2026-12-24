import { Card, More, Section } from "@/home/blocks";
import { GitHubActivity } from "@/home/github-activity";
import { GitHubIcon, LinkedInIcon } from "@/components/brand-icons";
import { CountUp } from "@/components/count-up";
import { ExperienceRecord } from "@/components/experience-record";
import { MjolnirConsole } from "@/components/mjolnir-console";
import { RecommendationCard } from "@/components/recommendation-card";
import { TOOLS } from "@/components/destruction-tools";
import { PlayButton } from "@/components/play-button";
import { StatusChip } from "@/components/status-chip";
import { TechnicalTag } from "@/components/technical-tag";
import { ToolGroup } from "@/components/tool-group";
import { ToolboxExplorer } from "@/components/toolbox-explorer";
import { caseStudies } from "@/content/case-studies";
import { githubStats } from "@/content/github-stats";
import { roles } from "@/content/experience";
import { proofRow } from "@/content/metrics";
import { mjolnir } from "@/content/mjolnir-facts";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { recommendations } from "@/content/recommendations";
import { availability, contact, site } from "@/content/site";
import { credentials, toolbox } from "@/content/toolbox";

/**
 * The whole record, rendered on the server in the order a reader takes it in.
 * Nothing below is copy that lives only in a component: every figure, role and
 * quote comes from the content modules.
 */

/** A spec-sheet row inside the at-a-glance card. */
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="spec-row">
      <dt className="data text-muted">{label}</dt>
      <dd className="flex flex-wrap items-center gap-1.5 t-small text-ink">{children}</dd>
    </div>
  );
}

function AboutSection() {
  return (
    <Section id="about" lead={<p>{profile.distinction}</p>}>
      <Card eyebrow="the record at a glance">
        <dl className="spec">
          <Row label="Position">
            <span className="font-medium">{profile.headline}</span>
          </Row>
          <Row label="Based">{site.location}</Row>
          <Row label="Sectors">
            {profile.sectors.map((sector) => (
              <TechnicalTag key={sector}>{sector}</TechnicalTag>
            ))}
          </Row>
          <Row label="Top skills">
            {profile.topSkills.map((skill) => (
              <TechnicalTag key={skill}>{skill}</TechnicalTag>
            ))}
          </Row>
          <Row label="Instruments">
            {profile.instruments.map((instrument) => (
              <TechnicalTag key={instrument}>{instrument}</TechnicalTag>
            ))}
          </Row>
          <Row label="Languages">
            {credentials.languages.map((language) => (
              <TechnicalTag key={language.name}>
                {language.name} · {language.level}
              </TechnicalTag>
            ))}
          </Row>
          <Row label="Open to">
            {availability.roles.map((role) => (
              <TechnicalTag key={role}>{role}</TechnicalTag>
            ))}
          </Row>
        </dl>
      </Card>
      <Card variant="open" eyebrow="the record in numbers" title="Five figures from the record">
        <dl className="metrics">
          {proofRow.map((metric) => (
            <div key={metric.label} className="metric">
              <dt className="sr-only">{metric.label}</dt>
              <dd>
                <span className="metric-value">
                  <CountUp value={metric.value} />
                </span>
                <span className="metric-label">{metric.label}</span>
                <span className="metric-detail">{metric.detail}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Card>
    </Section>
  );
}

function ProjectsSection() {
  return (
    <Section
      id="projects"
      lead={
        <p>
          Three open-source products I built and maintain. All three are on GitHub, and each
          states its own limits. A tool that rounds itself up is not worth reading.
        </p>
      }
    >
      {projects.map((project) => (
        <Card
          key={project.slug}
          eyebrow={project.kind}
          title={project.name}
          stat={project.stat}
        >
          {project.slug === "mjolnir" ? (
            <div className="mb-4">
              <StatusChip tone="success" label={`v${mjolnir.package.version} published`} />
            </div>
          ) : null}
          <p className="t-body font-medium text-ink">{project.tagline}</p>
          {/* The proof is on the card, not behind a click: a real scan, a real screen. */}
          {project.slug === "mjolnir" ? <MjolnirConsole /> : null}
          {project.shot ? (
            <figure className="shot">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
              <img src={project.shot.src} alt={project.shot.alt} width={1440} height={project.shot.height} loading="lazy" decoding="async" />
            </figure>
          ) : null}
          <More label="How it works, and the numbers">
            <p className="t-body text-muted">{project.about}</p>
            <dl className="facts">
              {project.facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="data text-muted">{fact.label}</dt>
                  <dd className="mt-1 t-small font-medium text-ink tabular-nums">{fact.value}</dd>
                </div>
              ))}
            </dl>
            {project.slug !== "lupin" ? null : (
              <figure className="evidence-panel mt-8">
                <figcaption className="t-title">How evidence moves through Lupin</figcaption>
                <ol className="evidence-flow">
                  <li>
                    <strong>Test producers</strong>
                    <span>Playwright · JUnit · Allure · k6 · ZAP</span>
                  </li>
                  <li>
                    <strong>Shared result model</strong>
                    <span>Results and persisted run evidence</span>
                  </li>
                  <li>
                    <strong>Quality gates</strong>
                    <span>Policies that inform release decisions</span>
                  </li>
                </ol>
                <p className="mt-5 t-small text-muted">
                  Architecture overview. What is not built yet is listed in the repository&apos;s
                  capability register.
                </p>
              </figure>
            )}
          </More>
          <div className="card-actions">
            <a href={project.repo} className="action action-primary">
              <GitHubIcon size={15} />
              Open on GitHub
            </a>
            {project.demo ? (
              <a href={project.demo} className="action action-secondary">
                Try the demo
              </a>
            ) : null}
            <span className="data text-muted">{project.repoLabel}</span>
          </div>
        </Card>
      ))}
      <GitHubCard />
    </Section>
  );
}

/**
 * The public record beyond the three products, as GitHub's own API counts it.
 * The build refreshes the reading (`npm run stats:sync`) and the card says
 * when it was taken.
 */
function GitHubCard() {
  const measured = new Date(githubStats.measuredAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const figures = [
    [githubStats.commitsLastYear, "public commits", "In the last 12 months."],
    [githubStats.pullsOpened, "pull requests opened", `${githubStats.pullsOwn} of them in my own repositories.`],
    [githubStats.issuesOpened, "issues opened", `${githubStats.issuesOwn} of them in my own repositories.`],
    [githubStats.mergedUpstream, "pull requests merged upstream", "Into projects that are not mine."],
    [githubStats.upstreamProjects.length, "projects that merged them", "Each one reviewed by its own maintainers."],
    [githubStats.ownRepos, "public repositories", "Written and maintained by me."],
  ] as const;
  // The code and test changes are shown; what the others are is said, not left to a click.
  const pulls = githubStats.mergedPulls;
  const shown = pulls.filter((pull) => /^(fix|tests?)\b/i.test(pull.title)).slice(0, 6);
  const others = githubStats.mergedUpstream - shown.length;
  const docs = pulls.filter((pull) => /^docs?\b/i.test(pull.title)).length;
  return (
    <Card eyebrow={`counted by GitHub on ${measured}`} title="GitHub, measured">
      <GitHubActivity />
      <dl className="metrics metrics-3 mt-7">
        {figures.map(([value, label, detail]) => (
          <div key={label} className="metric">
            <dt className="sr-only">{label}</dt>
            <dd>
              <span className="metric-value">
                <CountUp value={String(value)} />
              </span>
              <span className="metric-label">{label}</span>
              <span className="metric-detail">{detail}</span>
            </dd>
          </div>
        ))}
      </dl>
      {shown.length > 0 && (
        <>
          <h4 className="mt-7 t-small font-semibold text-ink">What the merged pull requests changed</h4>
          <ul className="mt-3 grid gap-2.5">
            {shown.map((pull) => (
              <li key={`${pull.repo}#${pull.number}`} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <a href={`https://github.com/${pull.repo}/pull/${pull.number}`} className="link-underline t-small text-ink">
                  {pull.title}
                </a>
                <span className="data text-muted">
                  {pull.repo} #{pull.number}
                </span>
              </li>
            ))}
          </ul>
          {docs > 0 && (
            <p className="mt-4 t-small text-muted">
              {docs} of the other {others} fix documentation: a link, an anchor or an image that pointed at
              something no longer there. Every project is listed below.
            </p>
          )}
        </>
      )}
      <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Projects that merged my pull requests">
        {githubStats.upstreamProjects.map((project) => (
          <li key={project}>
            <TechnicalTag href={`https://github.com/${project}/pulls?q=is%3Apr+is%3Amerged+author%3A${githubStats.user}`}>
              {project}
            </TechnicalTag>
          </li>
        ))}
      </ul>
      <div className="card-actions">
        <a href={contact.github} className="action action-secondary">
          <GitHubIcon size={15} />
          Open my GitHub profile
        </a>
      </div>
    </Card>
  );
}

function CasesSection() {
  return (
    <Section
      id="cases"
      lead={
        <p>
          Two cases from opposite ends of the job. In one I was the sole quality owner on a
          platform that had no QA infrastructure. In the other I led four QA engineers on a $30M
          video platform with thousands of installations.
        </p>
      }
    >
      {caseStudies.map((study, index) => (
        <Card
          key={study.slug}
          eyebrow={`case ${index + 1} of ${caseStudies.length}`}
          title={study.title}
          stat={study.stat}
        >
          <dl className="case">
            <div>
              <dt>Problem</dt>
              <dd>{study.problem}</dd>
            </div>
            <div>
              <dt>Outcome</dt>
              <dd className="case-outcome">{study.outcome}</dd>
            </div>
          </dl>
          <More label="How, and the evidence">
            <p className="case-context">{study.context}</p>
            <dl className="case">
              <div>
                <dt>Approach</dt>
                <dd>
                  <ul>
                    {study.approach.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div>
                <dt>Evidence</dt>
                <dd>
                  <ul className="case-evidence">
                    {study.evidence.map((item) => (
                      <li key={item.label}>
                        <strong>
                          {item.href ? (
                            <a href={item.href} className="link-underline">
                              {item.label}
                            </a>
                          ) : (
                            item.label
                          )}
                        </strong>
                        <span>{item.detail}</span>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </More>
        </Card>
      ))}
    </Section>
  );
}

function ExperienceSection() {
  return (
    <Section
      id="experience"
      lead={
        <p>
          I started in 2021 as the first QA hire on a training platform with 1M+ users. Since
          then I have led four QA engineers on an enterprise video platform, and I am now the
          sole quality owner on a defence platform. References are available on request, and the
          full record is on LinkedIn.
        </p>
      }
    >
      {/* A sequence, so it is drawn as one: a rail, a mark per role, the present one filled. */}
      <ol className="timeline">
        {roles.map((role) => (
          <li key={`${role.company}-${role.period}`}>
            <ExperienceRecord role={role} />
          </li>
        ))}
      </ol>
      <Card title="Education and languages">
        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <h4 className="data text-muted">Education</h4>
            <ul className="mt-3 flex flex-col gap-1.5">
              {credentials.education.map((item) => (
                <li key={item.school} className="t-small text-ink">
                  {item.detail}
                  <span className="data ml-2 text-muted">
                    {item.school} {item.years}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="data text-muted">Languages</h4>
            <ul className="mt-3 flex flex-col gap-1.5">
              {credentials.languages.map((item) => (
                <li key={item.name} className="t-small text-ink">
                  {item.name}
                  <span className="ml-2 text-muted">{item.level}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>
    </Section>
  );
}

function RecommendationsSection() {
  const featured = recommendations.slice(0, 3);
  const rest = recommendations.slice(3);
  return (
    <Section
      id="recommendations"
      lead={
        <p>
          {recommendations.length} LinkedIn recommendations from managers and colleagues,
          transcribed as written. Three of them first:
        </p>
      }
    >
      {/* A deck where the screen has room for it: see `.stack` in the stylesheet. */}
      <div className="stack">
        {featured.map((recommendation) => (
          <Card key={recommendation.name}>
            <RecommendationCard recommendation={recommendation} />
          </Card>
        ))}
      </div>
      <Card>
        <details className="recommendations-more">
          <summary>
            <span className="recommendations-show">Read the other {rest.length}</span>
            <span className="recommendations-hide">Show the featured three</span>
            <span className="recommendations-toggle" aria-hidden="true">
              +
            </span>
          </summary>
          <div className="recommendations-grid">
            {rest.map((recommendation) => (
              <RecommendationCard key={recommendation.name} recommendation={recommendation} />
            ))}
          </div>
        </details>
        <a className="action action-secondary mt-5" href={contact.linkedin}>
          <LinkedInIcon size={16} />
          View them on LinkedIn
        </a>
      </Card>
    </Section>
  );
}

function ToolboxSection() {
  return (
    <Section
      id="toolbox"
      lead={
        <p>
          Every tool here is one I have used on real work, grouped by the job it does: Playwright
          and Python for release gates, dotMemory and dotTrace for a memory leak, Wireshark for
          the network. Search covers all {toolbox.length} groups.
        </p>
      }
    >
      <Card>
        <ToolboxExplorer
          groups={toolbox.map((group) => ({
            id: group.id,
            search: [
              group.title,
              ...group.items.map((item) => (typeof item === "string" ? item : item.label)),
            ]
              .join(" ")
              .toLowerCase(),
            content: <ToolGroup group={group} />,
          }))}
        />
      </Card>
    </Section>
  );
}

function ContactSection() {
  return (
    <Section
      id="contact"
      lead={
        <p>
          LinkedIn is the best way to reach me. For my CV, write to{" "}
          <a href={`mailto:${contact.email}?subject=CV%20request`} className="link-underline">
            {contact.email}
          </a>{" "}
          or message me there, and I will send it as a file. The work itself is on GitHub.
        </p>
      }
    >
      <Card variant="feature" eyebrow="open to">
        <ul className="flex flex-wrap gap-1.5" aria-label="Open to">
          {availability.roles.map((role) => (
            <li key={role}>
              <TechnicalTag>{role}</TechnicalTag>
            </li>
          ))}
        </ul>
        <div className="card-actions">
          <a href={contact.linkedin} className="action action-primary">
            <LinkedInIcon size={16} />
            Connect on LinkedIn
          </a>
          <a href={`mailto:${contact.email}?subject=CV%20request`} className="action action-secondary">
            Request my CV by email
          </a>
          <a href={contact.github} className="action action-secondary">
            <GitHubIcon size={16} />
            Explore GitHub
          </a>
        </div>
      </Card>
    </Section>
  );
}

function FunSection() {
  return (
    <Section
      id="fun"
      lead={<p>A stress test you are allowed to fail. It is for after hours, and it is timed.</p>}
    >
      <article className="card fun-card">
        <div className="fun-grid">
          <div className="fun-copy">
            <p className="data card-eyebrow">After hours</p>
            <h3 className="card-title">Wreck the release machine</h3>
            <p className="fun-text">
              A mock early-2000s desktop, <code>bugs.exe</code> and <code>release-gate.yml</code>{" "}
              included, and nine tools to take it down to zero integrity. Streaks are named the way QA
              names them, from Smoke test to Chaos monkey, and a run climbs from Intern to Legend.
            </p>
            <ul className="fun-tools" aria-label="The nine tools">
              {TOOLS.map((tool) => (
                <li key={tool.id}>
                  <tool.Icon className="fun-tool-icon" />
                  {tool.label}
                </li>
              ))}
            </ul>
          </div>
          <div className="fun-zone">
            <PlayButton />
            <ul className="fun-keys" aria-label="Controls">
              <li>
                <kbd>Tab</kbd> next tool
              </li>
              <li>
                <kbd>Esc</kbd> back to the page
              </li>
            </ul>
            <p className="fun-note">It loads only when pressed. Nothing is saved, nothing is sent.</p>
          </div>
        </div>
      </article>
    </Section>
  );
}

export function Sections() {
  return (
    <>
      <AboutSection />
      <CasesSection />
      <ProjectsSection />
      <ExperienceSection />
      <RecommendationsSection />
      <ToolboxSection />
      <ContactSection />
      <FunSection />
    </>
  );
}
