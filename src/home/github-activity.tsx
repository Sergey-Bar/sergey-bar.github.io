import { githubStats } from "@/content/github-stats";

const { activity, languages } = githubStats;

/** GitHub's own colours for the languages it counts; the rest share the muted ink. */
const LANGUAGE_COLOURS: Record<string, string> = {
  TypeScript: "#3178c6",
  Go: "#00add8",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
};

const day = (date: string, year = false) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...(year && { year: "numeric" }),
    timeZone: "UTC",
  });
const contributions = activity.contributions.toLocaleString("en-US");

/**
 * The year on GitHub as a skyline: a column a day, a group a week. The columns
 * are drawn by `npm run stats:sync` into a file of their own, so a year of
 * squares weighs nothing in the page; the page only sets each week in its place.
 */
export function YearPlot() {
  const sheet = `/github-activity.svg?v=${activity.to}`;
  return (
    <svg
      className="year-plot"
      viewBox={`-72 ${activity.top - 4} ${activity.weeks * 10 + 74} ${(activity.weeks + 7) * 5 - activity.top + 4}`}
      role="img"
      aria-label={`Contributions a day, ${day(activity.from, true)} to ${day(activity.to, true)}: ${contributions} over ${activity.activeDays} active days, the most on ${day(activity.busiest.date)} with ${activity.busiest.count}.`}
    >
      <use href={`${sheet}#floor`} />
      {Array.from({ length: activity.weeks }, (_, week) => (
        <g key={week} transform={`matrix(1 -.5 0 1 ${week * 10} ${week * 5})`}>
          <use href={`${sheet}#w${week}`} className="year-week" style={{ "--i": week } as React.CSSProperties} />
        </g>
      ))}
    </svg>
  );
}

/** The year with its figures, and the languages. */
export function GitHubActivity() {
  return (
    <>
      <figure className="year">
        <YearPlot />
        <dl className="year-figures">
          <div className="year-total">
            <dt>contributions in the last year</dt>
            <dd>{contributions}</dd>
          </div>
          <div className="year-streak">
            <dt>
              days, current streak
              {activity.current.days > 0 && <span>since {day(activity.current.from)}</span>}
            </dt>
            <dd className="year-ring">{activity.current.days}</dd>
          </div>
          <div className="year-streak">
            <dt>
              days, longest streak
              <span>
                {day(activity.longest.from)} to {day(activity.longest.to)}
              </span>
            </dt>
            <dd className="year-ring year-ring-quiet">{activity.longest.days}</dd>
          </div>
        </dl>
        <figcaption>
          A column is a day, {day(activity.from, true)} to {day(activity.to, true)}. The tallest is {day(activity.busiest.date)},
          with {activity.busiest.count}. Height is on a square-root scale, so quiet days still show.
        </figcaption>
      </figure>
      <h4 className="mt-7 t-small font-semibold text-ink">Languages in my public repositories</h4>
      <div className="languages-bar" aria-hidden="true">
        {languages.map(({ name, share }) => (
          <span key={name} style={{ flexGrow: share, background: LANGUAGE_COLOURS[name] }} />
        ))}
      </div>
      <ul className="languages">
        {languages.map(({ name, share }) => (
          <li key={name}>
            <span aria-hidden="true" style={{ background: LANGUAGE_COLOURS[name] }} />
            {name} <span className="text-muted">{share}%</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 t-small text-muted">By size of code, with HTML and CSS left out.</p>
    </>
  );
}
