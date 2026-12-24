#!/usr/bin/env node
/**
 * The public GitHub record, as GitHub's own API counts it.
 *
 * Like the npm counter beside it, this is refreshed before every build rather
 * than drift-locked, and it never fails a deploy over a third-party API: if
 * GitHub is unreachable or rate-limits the request, the previous reading is
 * kept and marked stale. A token (GITHUB_TOKEN or GH_TOKEN) only raises the
 * rate limit; every figure is public and readable without one.
 *
 * The day-by-day calendar is not in the REST API, so it is read from the public
 * page GitHub draws the profile's graph from, and drawn here as
 * public/github-activity.svg: one group per week, which the card stands up in turn.
 *
 *   node scripts/sync-github-stats.mjs          # refresh, or keep the old value
 *   node scripts/sync-github-stats.mjs --force  # fail instead of keeping the old
 */

import { writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const USER = "Sergey-Bar";
const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "content", "github-stats.ts");
const ACTIVITY = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "github-activity.svg");
const force = process.argv.includes("--force");
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;

const previous = (() => {
  try {
    return JSON.parse(readFileSync(OUT, "utf8").match(/= (\{[\s\S]*?\}) as const;/)?.[1] ?? "{}");
  } catch {
    return {};
  }
})();

async function api(path) {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      accept: "application/vnd.github+json",
      "user-agent": "site-build",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) throw new Error(`GitHub returned ${res.status} for ${path.split("?")[0]}`);
  return res.json();
}

/** Every day GitHub's own graph shows between two dates (the last year without them), oldest first. */
async function calendar(range = "") {
  const res = await fetch(`https://github.com/users/${USER}/contributions${range}`, { headers: { "user-agent": "site-build" } });
  if (!res.ok) throw new Error(`GitHub returned ${res.status} for the contribution calendar`);
  const html = await res.text();
  const counts = new Map(
    [...html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contribution/g)].map(([, id, n]) => [
      id,
      n === "No" ? 0 : Number(n.replaceAll(",", "")),
    ]),
  );
  const days = [...html.matchAll(/<td[^>]*\bdata-date="([^"]+)"[^>]*\bid="([^"]+)"[^>]*\bdata-level="(\d)"/g)]
    .map(([, date, id, level]) => ({ date, count: counts.get(id), level: Number(level) }))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (days.length < 28 || days.some((day) => day.count === undefined)) throw new Error("the contribution calendar has a new shape");
  return days;
}

/** The longest run of days with a contribution, and the one still going (today may not have started yet). */
function streaks(days) {
  const runs = [];
  let run = null;
  for (const { date, count } of days) {
    if (!count) run = null;
    else if (run) Object.assign(run, { days: run.days + 1, to: date });
    else runs.push((run = { days: 1, from: date, to: date }));
  }
  const none = { days: 0, from: "", to: "" };
  const last = runs.at(-1) ?? none;
  return {
    longest: runs.reduce((best, r) => (r.days > best.days ? r : best), none),
    current: last.to >= days.at(-2).date ? last : none,
  };
}

/**
 * The year as columns on an isometric floor. A week is drawn level, as if its
 * seven days stood in a straight row, and the card skews it into place: that way
 * scaling the week on its own axis raises every column from its own square.
 * Height is the square root of the count, or the quiet days would vanish.
 */
function drawActivity(days) {
  const [A, B, HEIGHT] = [10, 5, 112];
  const weeks = [];
  // The highest point drawn: an early week stands at the back, where there is no room above it.
  let top = -B;
  for (const day of days) {
    const weekday = new Date(day.date).getUTCDay();
    if (weekday === 0 || !weeks.length) weeks.push([]);
    weeks.at(-1).push({ ...day, weekday });
  }
  const most = Math.max(...days.map((day) => day.count), 1);
  const groups = weeks.map((week, i) => {
    const columns = week.filter((day) => day.count).map(({ weekday, count, level }) => {
      const x = -weekday * A;
      const h = Math.round(Math.sqrt(count / most) * HEIGHT);
      top = Math.min(top, (i + weekday - 1) * B - h);
      return (
        `<path style="fill:var(--day-${level})" d="M${x} ${-B - h}L${x + A} ${B - h}V${B}H${x}L${x - A} ${-B}V${-B - h}z"/>` +
        `<path style="fill:var(--day-left)" d="M${x - A} ${-B - h}L${x} ${B - h}V${B}L${x - A} ${-B}z"/>` +
        `<path style="fill:var(--day-right)" d="M${x} ${B - h}H${x + A}V${B}H${x}z"/>`
      );
    });
    return `<g id="w${i}">${columns.join("")}</g>`;
  });
  const n = weeks.length;
  const at = (w, d) => `${(w - d) * A} ${(w + d - 1) * B}`;
  const lines = [
    ...Array.from({ length: n + 1 }, (_, w) => `M${at(w, 0)}L${at(w, 7)}`),
    ...Array.from({ length: 8 }, (_, d) => `M${at(0, d)}L${at(n, d)}`),
  ];
  const floor = `<g id="floor"><path style="fill:var(--day-0)" d="M${at(0, 0)}L${at(n, 0)}L${at(n, 7)}L${at(0, 7)}z"/><path style="fill:none;stroke:var(--day-line)" d="${lines.join("")}"/></g>`;
  writeFileSync(
    ACTIVITY,
    `<!-- GENERATED by scripts/sync-github-stats.mjs: do not edit. -->\n<svg xmlns="http://www.w3.org/2000/svg"><defs>${[floor, ...groups].join("\n")}</defs></svg>\n`,
    "utf8",
  );
  return { weeks: n, top };
}

/** Bytes of code by language over my own repositories, as shares; pages and styles are left out. */
async function languageShares(repos) {
  const MARKUP = new Set(["HTML", "CSS", "SCSS"]);
  const bytes = {};
  for (const languages of await Promise.all(repos.map((repo) => api(`/repos/${USER}/${repo.name}/languages`)))) {
    for (const [name, size] of Object.entries(languages)) if (!MARKUP.has(name)) bytes[name] = (bytes[name] ?? 0) + size;
  }
  const total = Object.values(bytes).reduce((sum, size) => sum + size, 0);
  const top = Object.entries(bytes).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const rest = total - top.reduce((sum, [, size]) => sum + size, 0);
  return [...top, ["Other", rest]].map(([name, size]) => ({ name, share: Math.round((size / total) * 1000) / 10 }));
}

async function main() {
  const windowStart = new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10);
  const count = async (query) => (await api(`/search/issues?q=author:${USER}+${query}&per_page=1`)).total_count;
  const [repos, commits, merged, pullsOpened, pullsOwn, issuesOpened, issuesOwn, days] = await Promise.all([
    api(`/users/${USER}/repos?per_page=100&type=owner`),
    api(`/search/commits?q=author:${USER}+author-date:>=${windowStart}&per_page=1`),
    // shortcut: the first 100 merged pull requests name the projects, page through them past 100
    api(`/search/issues?q=author:${USER}+type:pr+is:merged+-user:${USER}&per_page=100`),
    count("type:pr"),
    count(`type:pr+user:${USER}`),
    count("type:issue"),
    count(`type:issue+user:${USER}`),
    calendar(),
  ]);
  const own = repos.filter((repo) => !repo.fork);
  // shortcut: a streak is read from the last year only, read the earlier years when one nears 365 days
  const { current, longest } = streaks(days);
  const busiest = days.reduce((best, day) => (day.count > best.count ? day : best));
  const languages = await languageShares(own);
  const stats = {
    user: USER,
    commitsLastYear: commits.total_count,
    pullsOpened,
    pullsOwn,
    issuesOpened,
    issuesOwn,
    mergedUpstream: merged.total_count,
    upstreamProjects: [...new Set(merged.items.map((item) => item.repository_url.split("/").slice(-2).join("/")))],
    // The pull requests themselves, newest first. What each one changed is its own title, as merged.
    mergedPulls: merged.items
      .map((item) => ({
        repo: item.repository_url.split("/").slice(-2).join("/"),
        number: item.number,
        title: item.title,
        mergedAt: (item.pull_request?.merged_at ?? item.closed_at).slice(0, 10),
      }))
      .sort((a, b) => b.mergedAt.localeCompare(a.mergedAt) || a.repo.localeCompare(b.repo) || b.number - a.number),
    ownRepos: own.length,
    stars: own.reduce((sum, repo) => sum + repo.stargazers_count, 0),
    languages,
    activity: {
      from: days[0].date,
      to: days.at(-1).date,
      ...drawActivity(days),
      contributions: days.reduce((sum, day) => sum + day.count, 0),
      activeDays: days.filter((day) => day.count).length,
      busiest: { date: busiest.date, count: busiest.count },
      current,
      longest,
    },
    windowStart,
    measuredAt: new Date().toISOString(),
  };
  for (const key of ["commitsLastYear", "pullsOpened", "pullsOwn", "issuesOpened", "issuesOwn", "mergedUpstream", "ownRepos", "stars"]) {
    if (!Number.isInteger(stats[key])) throw new Error(`GitHub sent no number for ${key}`);
  }
  write(stats, false);
  console.log(
    `write src/content/github-stats.ts: ${stats.commitsLastYear} commits since ${windowStart}, ` +
      `${stats.mergedUpstream} pull requests merged into ${stats.upstreamProjects.length} projects`,
  );
}

function write(stats, stale) {
  const body = `// GENERATED FILE: do not edit.
// Source: https://api.github.com (public REST API, user ${USER}) and the profile's public contribution calendar
// Refresh: npm run stats:sync    Regenerated on every build, not drift-locked,
// because the numbers move continuously.

export const githubStats = ${JSON.stringify({ ...stats, stale }, null, 2)} as const;

export type GithubStats = typeof githubStats;
`;
  writeFileSync(OUT, body, "utf8");
}

// A reading under an hour old is the reading: CI refreshes with a token in its
// own step, and the build's unauthenticated pass must not mark that one stale.
if (!force && previous.activity && !previous.stale && Date.now() - Date.parse(previous.measuredAt) < 36e5) {
  console.log(`keep  src/content/github-stats.ts: measured ${previous.measuredAt}, fresh enough`);
} else {
  try {
    await main();
  } catch (error) {
    if (force) throw error;
    if (previous.activity === undefined) {
      console.error(`GitHub unreachable and no previous reading exists: ${error.message}`);
      process.exit(1);
    }
    write({ ...previous, stale: true }, true);
    console.warn(
      `keep  src/content/github-stats.ts: ${error.message}; ` +
        `keeping the reading of ${previous.measuredAt}, marked stale`,
    );
  }
}
