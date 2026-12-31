import { Card, Topic } from "@/home/blocks";
import { GitHubActivity, YearPlot } from "@/home/github-activity";
import { GitHubIcon, LinkedInIcon } from "@/components/brand-icons";
import { CountUp } from "@/components/count-up";
import { ExperienceRecord } from "@/components/experience-record";
import { MjolnirConsole } from "@/components/mjolnir-console";
import { RecommendationCard } from "@/components/recommendation-card";
import { StatusChip } from "@/components/status-chip";
import { TechnicalTag } from "@/components/technical-tag";
import { caseStudies } from "@/content/case-studies";
import { roles } from "@/content/experience";
import { githubStats } from "@/content/github-stats";
import { employers } from "@/content/hero";
import { proofRow } from "@/content/metrics";
import { mjolnir } from "@/content/mjolnir-facts";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { recommendations } from "@/content/recommendations";
import { availability, contact, site } from "@/content/site";
import { credentials, toolbox } from "@/content/toolbox";

/**
 * The whole record, rendered on the server: a tile a topic on the page, and the
 * full text of each in its sheet. Every figure, role and quote comes from the
 * content modules.
 */

function Experience() {
  return (
    <Topic
      id="experience"
      brief={employers.map((employer) => employer.name).join(", ")}
      detail={
        <div className="cols-2">
          {roles.map((role) => (
            <ExperienceRecord key={role.company} role={role} />
          ))}
        </div>
      }
    >
      <ol className="roles">
        {roles.map((role, i) => (
          <li key={role.company}>
            <span className="role-logo">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, brand assets */}
              <img src={employers[i].logo} alt="" width={employers[i].iw} height={employers[i].ih} style={{ height: employers[i].h * 0.62, width: "auto" }} />
            </span>
            <div className="role-head">
              <h3>{role.company}</h3>
              <p className="role-period">{role.period}</p>
            </div>
            <p className="role-title">{role.role}</p>
            <p>{role.brief}</p>
          </li>
        ))}
      </ol>
    </Topic>
  );
}

/** The public record, as GitHub's own API counts it. The build refreshes the reading (`npm run stats:sync`). */
function GitHub() {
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
  // The code and test changes are listed; what the others are is said beside them.
  const pulls = githubStats.mergedPulls;
  const shown = pulls.filter((pull) => /^(fix|tests?)\b/i.test(pull.title)).slice(0, 6);
  const others = githubStats.mergedUpstream - shown.length;
  const docs = pulls.filter((pull) => /^docs?\b/i.test(pull.title)).length;
  return (
    <Topic
      id="github"
      detail={
        <>
          <Card title="The year on GitHub">
            <GitHubActivity />
          </Card>
          <Card eyebrow={`counted by GitHub on ${measured}`} title="GitHub, measured">
            <dl className="metrics metrics-3">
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
          </Card>
          <Card title="What the merged pull requests changed">
            <ul className="grid gap-2.5">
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
        </>
      }
    >
      <p className="github-total">
        <strong>{githubStats.activity.contributions.toLocaleString("en-US")}</strong> contributions in the last year
      </p>
      <YearPlot />
      <dl className="github-figures">
        <div>
          <dt>days, current streak</dt>
          <dd>{githubStats.activity.current.days}</dd>
        </div>
        <div>
          <dt>public commits</dt>
          <dd>{githubStats.commitsLastYear.toLocaleString("en-US")}</dd>
        </div>
        <div>
          <dt>merged upstream</dt>
          <dd>{githubStats.mergedUpstream}</dd>
        </div>
      </dl>
    </Topic>
  );
}

function Cases() {
  return (
    <Topic
      id="cases"
      brief={caseStudies.map((study) => `${study.stat.value} ${study.stat.label.split(",")[0]}`).join("; ")}
      detail={
        <div className="cols-2">
          {caseStudies.map((study, index) => (
            <Card
              key={study.slug}
              eyebrow={`case ${index + 1} of ${caseStudies.length}`}
              title={study.title}
              stat={study.stat}
            >
              <p className="case-context">{study.context}</p>
              <dl className="case">
                <div>
                  <dt>Problem</dt>
                  <dd>{study.problem}</dd>
                </div>
                <div>
                  <dt>Outcome</dt>
                  <dd className="case-outcome">{study.outcome}</dd>
                </div>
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
                          <strong>{item.label}</strong>
                          <span>{item.detail}</span>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              </dl>
            </Card>
          ))}
        </div>
      }
    >
      <ul className="rows">
        {caseStudies.map((study) => (
          <li key={study.slug}>
            <h3>{study.title}</h3>
            <p>
              <strong>{study.stat.value}</strong> {study.stat.label}
            </p>
          </li>
        ))}
      </ul>
    </Topic>
  );
}

function Projects() {
  return (
    <Topic
      id="projects"
      brief={projects.map((project) => project.name).join(", ")}
      detail={
        <div className="cols-3">
          {projects.map((project) => (
            <Card key={project.slug} eyebrow={project.kind} title={project.name} stat={project.stat}>
              {project.slug === "mjolnir" ? (
                <div className="mb-4">
                  <StatusChip tone="success" label={`v${mjolnir.package.version} published`} />
                </div>
              ) : null}
              <p className="t-body font-medium text-ink">{project.tagline}</p>
              <p className="mt-3 t-small text-muted">{project.about}</p>
              {/* The proof: a real scan, a real screen. */}
              {project.slug === "mjolnir" ? <MjolnirConsole /> : null}
              {project.shot ? (
                <figure className="shot">
                  {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
                  <img src={project.shot.src} alt={project.shot.alt} width={1440} height={project.shot.height} loading="lazy" decoding="async" />
                </figure>
              ) : null}
              <dl className="facts">
                {project.facts.map((fact) => (
                  <div key={fact.label}>
                    <dt className="data text-muted">{fact.label}</dt>
                    <dd className="mt-1 t-small font-medium text-ink tabular-nums">{fact.value}</dd>
                  </div>
                ))}
              </dl>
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
              </div>
            </Card>
          ))}
        </div>
      }
    >
      <ul className="rows">
        {projects.map((project) => (
          <li key={project.slug}>
            <h3>
              {project.name} <span>{project.kind}</span>
            </h3>
            <p>{project.tagline}</p>
            <p className="row-stat">
              <strong>{project.stat.value}</strong> {project.stat.label}
            </p>
          </li>
        ))}
      </ul>
    </Topic>
  );
}

function Recommendations() {
  // Two whole sentences, as they were written.
  const quotes = [
    { from: recommendations[1], text: recommendations[1].quote.split("\n")[0] },
    { from: recommendations[2], text: recommendations[2].quote.split("\n").at(-1) },
  ];
  return (
    <Topic
      id="recommendations"
      brief={`${recommendations.length} on LinkedIn`}
      detail={
        <>
          <div className="cols-2">
            {recommendations.map((recommendation) => (
              <RecommendationCard key={recommendation.name} recommendation={recommendation} />
            ))}
          </div>
          <a className="action action-secondary" href={contact.linkedin}>
            <LinkedInIcon size={16} />
            View them on LinkedIn
          </a>
        </>
      }
    >
      <ul className="rows">
        {quotes.map(({ from, text }) => (
          <li key={from.name}>
            <blockquote>“{text}”</blockquote>
            <p>
              {from.name}, {from.role.split(" | ")[0]}
            </p>
          </li>
        ))}
      </ul>
    </Topic>
  );
}

function Toolbox() {
  return (
    <Topic
      id="toolbox"
      brief={profile.topSkills.join(", ")}
      detail={
        <Card>
          <dl className="tools">
            {toolbox.map((group) => (
              <div key={group.id}>
                <dt>{group.title}</dt>
                <dd>
                  {group.items.map((item, n) => (
                    <span key={typeof item === "string" ? item : item.label}>
                      {n ? " · " : null}
                      {typeof item === "string" ? item : <a href={item.href} className="link-underline">{item.label}</a>}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      }
    >
      <ul className="flex flex-wrap gap-1.5">
        {["Playwright", "TypeScript", "Python", "SQL", "pytest", "GitHub Actions", "Jenkins", "Docker", "Postman", "k6", "Claude Code", "MCP"].map((tool) => (
          <li key={tool}>
            <TechnicalTag>{tool}</TechnicalTag>
          </li>
        ))}
      </ul>
    </Topic>
  );
}

/** One row of the record at a glance. */
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="spec-row">
      <dt className="data text-muted">{label}</dt>
      <dd className="flex flex-wrap items-center gap-1.5 t-small text-ink">{children}</dd>
    </div>
  );
}

const tags = (items: readonly string[]) => items.map((item) => <TechnicalTag key={item}>{item}</TechnicalTag>);

function About() {
  return (
    <Topic
      id="about"
      brief={`${site.location}. ${credentials.languages.map((language) => language.name).join(", ")}`}
      detail={
        <Card>
          <p className="t-body mb-5">{profile.distinction}</p>
          <dl className="spec">
            <Row label="Position">
              <span className="font-medium">{profile.headline}</span>
            </Row>
            <Row label="Based">{site.location}</Row>
            <Row label="Experience">
              {proofRow[0].value} {proofRow[0].label}
            </Row>
            <Row label="Open to">{tags(availability.roles)}</Row>
            <Row label="Sectors">{tags(profile.sectors)}</Row>
            <Row label="Top skills">{tags(profile.topSkills)}</Row>
            <Row label="Instruments">{tags(profile.instruments)}</Row>
            <Row label="Languages">{tags(credentials.languages.map((language) => `${language.name} · ${language.level}`))}</Row>
            <Row label="Education">
              {tags(credentials.education.map((item) => `${item.detail} · ${item.school} ${item.years}`))}
            </Row>
          </dl>
        </Card>
      }
    >
      <dl className="glance">
        <div>
          <dt>Sectors</dt>
          <dd>{profile.sectors.join(", ")}</dd>
        </div>
        <div>
          <dt>{site.location}</dt>
          <dd>{credentials.languages.map((language) => language.name).join(", ")}</dd>
        </div>
      </dl>
    </Topic>
  );
}

export function Sections() {
  return (
    <div className="board">
      <Experience />
      <div className="stack">
        <Cases />
        <Recommendations />
        <About />
      </div>
      <Projects />
      <Toolbox />
      <GitHub />
    </div>
  );
}
