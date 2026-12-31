# sergey-bar.github.io

Personal site for Sergey Bar, QA Tech Lead & AI Automation Engineer.
Static export, GitHub Pages, no analytics, no CV file; the CV is sent on request by email or on LinkedIn.

One page: `/`, the whole record on one screen, plus the 404. LinkedIn is the
contact route; GitHub is the evidence. There is no contact form and no CV file:
the CV is sent on request, by email or on LinkedIn.

## The page

The home page is one screen with nothing to scroll. The person runs along the
top (`src/home/hero.tsx`): the portrait, the name as the only `h1`, the role,
the pitch, three outcomes (the entries in `src/content/metrics.ts` that carry a
`hero` line) and the three ways to reach Sergey, as icons. Under it is a tile a topic
(`src/home/sections.tsx`): Experience, Case studies, Recommendations, About me,
Projects, Toolbox, and GitHub with the year drawn as a skyline.

A tile shows the gist; pressing it anywhere opens a sheet with the whole of the
topic, and nothing in a sheet is folded away. A long sheet scrolls inside itself.

- **Sheets.** Native popovers, so they open, close on Escape or a press outside,
  and hand focus back without a script. `src/home/home-director.tsx`, the small
  client island, only gives each one an address: `/#projects` opens Projects,
  Back closes it, and old anchors (`#case-studies`, `#work`, `#profile`) and
  `?topic=` land on the topic's own name (`src/home/topics.ts`).
- **Fit.** The tiles share the height there is. From 1024px they stand in three
  columns under Experience; a tablet gets two; a phone shows one line a topic
  and the year on GitHub. A tall desktop adds the employers' marks, a second
  quote and each project's figure. Where the content cannot fit (a phone on its
  side, a 320px phone, larger text) the page scrolls rather than cutting
  anything. A spec holds 13 sizes from 360x640 to 2560x1300 to no scroll.
- **Glass.** Tiles, cards and buttons are a clear tint over a lit ground, with
  light along the rim; the sheets frost the page behind them. Higher contrast
  and reduced transparency turn every surface solid.

A role's one line on the page is its `brief` in `src/content/experience.ts`,
and restates what the sheet lists in full.

## Palette

Blue, white and black, after the LinkedIn profile. Near-black ground, a dark
grey panel, LinkedIn blue for fills, a brighter blue for text and glows on
black, and white type. Every status mark is a blue; there is no second hue.

There are two grounds, light and dark. The page is light unless the reader
picks another with the small button in the top right corner, which steps
through light, dark and auto (the device's `prefers-color-scheme`) and stores
the choice. Every colour token is written once as `light-dark(light, dark)`; the
root's `data-theme` sets `color-scheme`, and `--light` (0 or 1) carries the same
answer to the few values a colour function cannot hold (the ambient light's
opacity, the white wordmarks' inversion). Beside it, an accessibility button
opens three reading aids: larger text, higher contrast and reduced motion. Each
is an attribute on the root, restored by the layout's inline script before the
first paint.
The ambient light is three pre-blurred radial gradients moved on the
compositor, placed to echo the profile banner's glow.

The tokens are written in OKLCH, and the greys sit on the blues' own hue, so
every neutral is a very dark blue rather than a grey. A wide-gamut (P3) screen
gets more saturated blues than sRGB can show; the gradients interpolate in
OKLCH. Surfaces have depth from three tokens: a raised surface (a bubble, a
card) catches light on its top edge (`--edge`), carries a faint
sheen down its face (`--sheen`) and casts a short contact shadow plus a long
soft one (`--elev-1`, `--elev-2`); a well set into a card (the evidence panel,
the scan transcript, a recommendation) is shaded at its top edge instead
(`--well`). Where the browser supports `corner-shape: squircle` the large
surfaces get superellipse corners at a larger radius; elsewhere they stay round.

## Type

On an Apple device the site reads in Apple's own faces, SF Pro for text and
SF Mono for terminal output, taken from the system (`-apple-system`, `BlinkMacSystemFont`,
`ui-monospace`, `SF Mono`). They are named, never shipped: Apple's licence
allows neither self-hosting them nor using them off Apple platforms. Every other
device reads the self-hosted Geist and JetBrains Mono, which sit close to them,
so the font budget is unchanged. The demolition run's canvas follows the same
order.

Labels, card eyebrows, tags and figures are set in the text
face, with tabular figures so numbers still align. Mono appears only where the
page shows terminal output: the recorded scan.

## Stack

Next.js 15 App Router · TypeScript · Tailwind v4 · one shadcn/ui primitive
(`button`). `output: "export"`, `images.unoptimized`, `trailingSlash`, and
`.nojekyll` emitted into `out/`.

No animation library. Motion is one vocabulary in `globals.css`: `--ease-out`
for anything entering, `--ease-in-out` for anything moving on screen,
`--ease-spring` (a damped spring sampled into `linear()`, under 4% overshoot)
for what lands, never ease-in on a control, and interaction feedback under 300ms.

The page does not scroll, so little on it moves. A sheet rises a few pixels as it
opens, the year on GitHub stands up week by week once as the page loads, and in
a sheet a figure counts up and the scan's meter fills when they come into view.
The portrait does not move; only the thin ring around it turns. A soft light follows a fine pointer across
the page, moved on the compositor from window-level events so it can never be
left behind; it fades when the pointer leaves the document and does not exist
on touch screens. Looping ambience (the ring, the
background light) stops entirely under `prefers-reduced-motion`, and when the
reader turns on "Reduce motion" in the accessibility menu (an old stored
"pause" from an earlier version is cleared by the layout's script, so nobody is
left stuck with no way back). Nothing on the page waits for an
animation to be read, so reduced motion changes only the light.

The toolbox is plain text, every group and every tool on the page at once.
`npm run logos` (`scripts/build-tool-logos.mjs`) still writes the brand marks an
earlier version put beside each tool (`public/tool-logos.svg`,
`public/tool-logos/`, `src/content/tool-logos.ts`); the page no longer uses them.
## Commands

```bash
npm run dev            # local dev server
npm run build          # refresh npm stats, static export into out/ + .nojekyll
npm run content:sync   # regenerate src/content/mjolnir-*.ts from data/mjolnir/
npm run content:check  # fail if those generated files have drifted
npm run stats:sync     # refresh src/content/npm-stats.ts from the npm registry
npm run typecheck
npm run lint
npm run budget         # assert the JS, CSS and font budgets against out/
npm run verify         # all of the above, in the order CI runs them
```

## Budgets

`npm run budget` measures what actually crosses the wire, on every route declared
in `src/content/routes.json`, and fails closed:

| Budget | Limit | Current |
|---|---|---|
| JavaScript, gzip (external + inline, excluding the `noModule` polyfill chunk) | 150KB | 147.4KB |
| Stylesheet, gzip | 20KB | 18.2KB |
| Self-hosted fonts | 140KB | 107.5KB |

It also fails if the built page set or the Lighthouse URL list disagrees with
`src/content/routes.json`, so a new page cannot quietly escape the sitemap, the
bundle gate or the Lighthouse set. Add a route in exactly one place:
`src/content/routes.json` plus the `url` array in `.lighthouserc.json`.

## The generated content layer

`src/content/mjolnir-report.ts` and `src/content/mjolnir-facts.ts` are written by
`scripts/generate-mjolnir.mjs` from the snapshots in `data/mjolnir/`. **Do not
edit them.** CI re-derives them and fails the build on any difference, so the
Mjolnir numbers on this site cannot drift from the scan that produced them.

The generator fails closed rather than guessing. An unrecognised
`scopeIntegrity.scopeVerdict` or a non-numeric `score` throws instead of emitting
a plausible-looking value, and worthiness bands are read from `census.json`
rather than hardcoded, so the bands exist in exactly one place.

Hand-written content modules that state a Mjolnir figure interpolate it from the
generated `mjolnir` constant instead of typing it: the project facts do
exactly that, and the proof row deliberately holds no Mjolnir number at all.

See `data/mjolnir/README.md` for provenance, the two derivations the generator
performs, and how to refresh from an upstream checkout.

### The npm download counter

`src/content/npm-stats.ts` is the one number that cannot come from a vendored
snapshot, because it moves every hour. `npm run stats:sync` reads the npm
registry API before each build and writes the value together with the exact
window it covers and when it was measured, so the page says what the figure means
rather than just showing it.

It is deliberately **not** drift-locked: the downloads number would fail
`content:check` on every run. If the registry is unreachable the script keeps the
previous reading and marks it `stale`, and the page says so. It never fails a
deploy over a third-party API.

### The GitHub record

`src/content/github-stats.ts` is written the same way by
`scripts/sync-github-stats.mjs`, from GitHub's public REST API: public commits in
the last twelve months, pull requests merged into projects that are not mine,
the projects that merged them, and my own public repositories. The card that
closes Projects, "GitHub, measured", shows them with the day they were counted.
Behind one line it opens the year as an isometric skyline: a column a day, on a square-root
scale, standing up week by week as the page loads. The same script reads
the days from the public page behind the profile's own graph (they are not in
the REST API) and draws them into `public/github-activity.svg`, one group per
week, so the page itself carries only 53 references. Streaks, the languages by
size of code (HTML and CSS left out), and the pull requests and issues opened
come from the same run. It also shows the
merged pull requests that changed code or tests, each under its own title and
linked, and says in a sentence what the others are: mostly documentation
fixes. The page's foot says what has to pass before the site is published, and
links to the workflow's runs. No token is needed;
one (`GITHUB_TOKEN` or `GH_TOKEN`) only raises the rate limit, and the deploy
job passes the workflow's own to that one step. A reading under an hour old is
kept as it is, and an unreachable API keeps the previous reading, marked
`stale`. The workflow also runs once a day on a schedule, so both counters stay
current without a push.

## Static assets

`public/og.png`, `public/icon-512.png`, `public/apple-icon.png` and
`public/favicon-32.png` are committed binaries. GitHub Pages has no image
optimisation or generation runtime, so the OG image is a static 1200×630 PNG by
necessity; `python scripts/og-image.py` regenerates it on the site's theme from
the portrait and the content modules (Pillow, Windows system fonts).
`public/portrait-480.webp` (25KB) is what the page shows: the hero draws the
portrait at most 232px wide, 464 on a 2x screen. It is the profile photo cut out
of its background, so one file serves both themes: `.portrait-disc` and
`.avatar img` in `globals.css` paint a clean ground behind it, pale daylight on
the light page and a deep blue on the dark. `public/portrait.webp` (900px) is
the same crop with the dark ground in the file; the social preview generator and
the JSON-LD read that one, since neither can draw a ground. The crop lives in
the files, not in CSS, so nothing is scaled up on screen. `public/favicon.svg` is the vector form of the same mark.

There is deliberately no `src/app/favicon.ico`: Next emits that convention file
ahead of the explicit `metadata.icons` list, so a leftover one silently wins the
icon race.

## CI

`.github/workflows/verify.yml` runs content drift → types → lint → build, then a
Lighthouse gate, then deploys `out/` to GitHub Pages.

- The Lighthouse gate asserts that `assertion-results.json` exists, so a config
  that aborts before asserting fails closed instead of passing silently.
- `deploy` runs only on `push`, serialised by its own concurrency group with
  cancellation disabled, because cancelling a run mid-publish leaves the already-created
  Pages deployment to finish anyway, under a cancelled run.
- The deployed artifact is built a third time and is asserted file by file
  (`.nojekyll`, both routes, `404.html`) before upload. Without `.nojekyll`,
  Jekyll strips `_next/` and the published site has no JavaScript.
- Third-party actions are pinned to a commit SHA.

**One-time prerequisite:** the GitHub Pages source for `Sergey-Bar/sergey-bar.github.io`
must be set to **GitHub Actions**. It is currently `legacy`, which means a second
Jekyll publisher builds the repository root on every push to `main` and races this
workflow.


## Tested like a product

`npm run test:e2e` runs a Playwright suite against the built export, served as
GitHub Pages serves it: one screen with no scroll and nothing cut at 13 sizes,
the page growing instead of cutting where it cannot fit, no menu and no bar,
the year on GitHub drawn on the page, every sheet (opened by a press, by its
address and by an old anchor; closed by its button, Escape, a press outside and
Back), the sheets without JavaScript, and the 404 (with the old long
pages gone), at desktop and phone sizes, with an axe-core audit
(WCAG 2.2 A and AA) of each state. CI runs it on every push and keeps the HTML
report with the run; it is not published with the site. Traces, screenshots and video are kept on failure. `npm run verify`
ends with it.

## Case studies

`src/content/case-studies.ts` tells two pieces of work as problem, approach,
evidence and outcome. It imports the experience and metrics modules and reads
its figures from them rather than restating them, and throws at build time if
a referenced record is missing. Mjolnir is told once, under Projects.

## Readability

Every text on the page is at least 13px, except the uppercase labels (12px,
tracked) and keyboard keys, and holds at least 4.5:1 against what it sits on.
Small accent text (eyebrows, the case labels) and the focus
ring (at least 7:1 on every surface, where the brand blue fell under 3:1 on
the raised ones) use the lighter `--color-accent-ink` rather than the brighter sky blue, which stays
for marks, bars and icons.
A Playwright spec measures size and contrast on every
visible text node, on desktop and phone.

## Interaction checks

A sheet takes focus when it opens, so the arrow keys scroll it, and
the count-up figures stay decorative with the final value exposed alongside.


See `docs/cinematic-validation.md` for the dated validation log, including the
earlier chat design that this page replaced.

## LinkedIn recommendations

`src/content/recommendations.ts` transcribes 14 recommendations from four
user-supplied LinkedIn screenshots. Titles are the labels shown in those images.
Pavel Kagansky, Roey Alon and Omer Fefer have excerpt flags: only complete
visible sentences are included, with no reconstruction of text behind More.
The home page features three recommendations and a native disclosure for the
remaining eleven. Initials are decorative; no third-party portraits are generated.
