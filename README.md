# sergey-bar.github.io

Personal site for Sergey Bar, Senior QA Engineer, Test Automation & AI.
Static export, GitHub Pages, no analytics, no CV file; the CV is sent on request by email or on LinkedIn.

One page: `/`, the whole record as one document, plus the 404. LinkedIn is the
contact route; GitHub is the evidence. There is no contact form and no CV file:
the CV is sent on request, by email or on LinkedIn.

## The page

The home page is one document: everything the old chat answered, shown at
once, in the order a reader takes it in. A recruiter with thirty seconds gets
the record at once; nothing on the page waits for anything.

The first visit of a browser session opens on a short screen: the name rising
in like a heading, the role, and one line that pretends to boot the page
("Negotiating with the release gate…"), a different one each time and each
short enough to stay on one line on a phone. After a little over a second, or at once on a tap, a key, a wheel
or a swipe, it hands over to the hero: the name and the role glide from the
centre into their places in the hero (measured from the text boxes, scaled by
the font sizes) while the screen's ground fades round them, and the hero's own
heading takes over in the same spot. With the hero out of view (an address
that opened on a section) the screen simply fades. The page is already
rendered underneath, so nothing waits for it. The layout's inline script
decides before first paint (and marks the session); the stylesheet keeps a
late fade of its own and shows the hero's name regardless, so a script that
never arrives cannot leave the screen up; and it never shows with motion
under `prefers-reduced-motion`, or without JavaScript.

The page opens on the hero: the name as the page's only `h1`, the role, the
pitch set large as the page's statement, three outcomes that back it (the entries in
`src/content/metrics.ts` that carry a `hero` line: a figure over what it counts,
side by side under a rule, as plain lines on a phone), three minimal links (LinkedIn, Email, GitHub: an outline, an icon
and its name, no CV button) and
the portrait, with the employers underneath on one line and, under them, one
sentence from a direct manager's recommendation set large (the `pull` field in
`src/content/recommendations.ts`; the build fails if it is not verbatim in the
quote). The IAF emblem is
the official one as drawn, white with navy line work. The wordmarks are white
versions of each company's own logo, made for the dark ground and kept next
to their sources in `public/logos/` (`*-on-dark`): FLIR without its tagline,
Nova without the small print that turned to dots, Enabley without the outline
and shadow baked into its PNG. Then eight
numbered sections, each an `h2` with a lead paragraph and its cards: About me,
Case studies, Projects, Experience, Recommendations, Toolbox, Contact,
Something fun. The evidence leads: the work and the products come before the
list of roles, and the toolbox, a list of names, comes last before Contact. The
order lives in two places that must agree, `topics` in `src/home/topics.ts`
(the numbers, the contents, the chips) and `Sections` in
`src/home/sections.tsx`. Long cards keep progressive disclosure: a project shows its
figure, its one-line pitch and the repository, with how it works and its
numbers behind one line; a case study shows the problem, the outcome and one
figure, with the approach and evidence behind one line; a role shows its scope
with the responsibilities and outcomes behind one line; three recommendations
lead and the other twelve open on request. The foot repeats the three ways to
reach Sergey.

All of it is rendered on the server (`src/home/sections.tsx`,
`src/home/hero.tsx`), so a crawler or a visitor without JavaScript reads the
same page and every contents link still jumps. `src/home/home-director.tsx` is
the one client island, and it only adds reading aids around the document:

- **Contents.** On a wide screen a sidebar stands beside the page: the eight
  sections numbered 01 to 08, the profiles (LinkedIn, GitHub, email) and, at
  its foot, the person the way Claude Code keeps the account: the avatar, the
  first name and "Ultra" as plain muted text after a dot, the way Claude Code
  writes the plan beside the name. The name and the title are in the
  hero, so the menu carries only the first name. The section in view is marked
  (`aria-current="location"`, a lit number and an edge bar), measured as the
  last section whose top has passed a third of the screen. On a narrow screen
  the contents are a drawer, and its button is on the left of a slim top bar
  (which also names the section in view), on the side the drawer opens from;
  the drawer takes focus when it opens, and Escape or a jump closes it and
  hands focus back. On a short screen the menu tightens (34px, then 32px
  rows) and, when it still cannot fit, scrolls beneath its pinned foot. In
  landscape on a phone the ask bar keeps to the field and drops its status
  line. A sweep at 17 sizes from 320x568 to 2560x1440 (phones, a phone on its
  side, tablets, the 1023/1024 boundary, desktops) checks horizontal overflow
  at every section, the hamburger's side, the drawer's edge, the foot, the plus
  panel and the ask bar's share of the height.
- **The ask bar.** Fixed under the page, on one row: a plus (every topic), the
  field, and a return-arrow send (quiet until there is something to send).
  Under the box a status line the way Claude Code draws one: "Auto" where the
  mode would be, and "Opus 5.5" with "Max" where the model and its effort
  would be, the effort in the one pink-to-purple shimmer on the page. The
  answers are written, not generated: the line is the joke, hidden from
  assistive technology and replaced by one plain sentence. The ring at its end
  is real: a context meter that fills with the share of the page read, empty
  at the top. It owns its own listeners and writes straight to its element, so
  reading the page never re-renders the page, and it follows the page's height
  (a row that opens, a toolbox search) as well as the scroll. It is
  `aria-hidden`: a progress bar that changes with every wheel tick is noise to
  a screen reader. The buttons are 36px, 44px on a touch screen, and the
  plus is one "Topics" button with `aria-expanded`.
  The plus holds every section as a chip (one row of short names
  on a phone, which pulls in as the page is read: a chip whose section has been
  passed folds away, width, gap and fade, so the section in view leads the row
  and what is ahead follows; it comes back on a scroll up, folded chips leave
  the tab order, and the contents drawer still reaches every section) and the
  profiles as icons. Until the visitor
  chooses, the panel follows the layout: open on a narrow screen, where it is
  the way round the page, and put away beside the sidebar, which already lists
  every section; the stylesheet applies that default before any script runs.
  Once the visitor uses the plus, the choice holds and nothing else opens
  or closes it. The chip for the section in view is marked, and while the
  visitor types, the chip the router would answer with lights up. A question
  is routed by `routeInput` in `src/home/topics.ts` and answered by the page
  itself: the reader is taken to the section, under its own address, and a
  short reply above the bar says where ("Showing Toolbox, searched for
  “java”."); a tool's name is handed to the toolbox's own search. A greeting
  gets a greeting, a well-known tool the toolbox does not list gets an honest
  "not in my toolbox" (and, where Mjolnir reads suites in it, says so), and a
  question no section answers gets "no section answers that one yet" with the
  likeliest sections. It is a lookup, not a model, and the reply says so.
  "/" focuses the field from anywhere and Escape leaves it.

Typed questions are routed by keywords and phrases, phrases outweighing words.
Every tool name in the toolbox routes to it as a whole word, so "Java" or
"Postman" is answered without a hand-kept keyword. Each section has an address
(`#projects`, `#experience`, …): the contents, the chips and the ask bar all
use it, so the address bar can be shared and Back walks the sections visited
before it leaves the site. Old anchors (`#case-studies`, `#work`, `#profile`,
`#play`) and `?topic=` land on their section under its own address. The page's
scroll padding follows the ask bar's measured height, so a link reached by Tab
never focuses beneath it, and a jump lands a section's heading near the top
rather than a gap's height below it.

## Palette

Blue, white and black, after the LinkedIn profile. Near-black ground, a dark
grey panel, LinkedIn blue for fills, a brighter blue for text and glows on
black, and white type. Every status mark is a blue; there is no second hue.
The band of five figures under About and the panel under Contact are the
page's two bold panels: deep blue on either ground, the text in white.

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
card, the ask bar) catches light on its top edge (`--edge`), carries a faint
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

Labels, card eyebrows, tags, sidebar headings and figures are set in the text
face, with tabular figures so numbers still align. Mono appears only where the
page shows terminal output: the opening screen's line.

## Stack

Next.js 15 App Router · TypeScript · Tailwind v4 · one shadcn/ui primitive
(`button`). `output: "export"`, `images.unoptimized`, `trailingSlash`, and
`.nojekyll` emitted into `out/`.

No animation library. Motion is one vocabulary in `globals.css`: `--ease-out`
for anything entering, `--ease-in-out` for anything moving on screen,
`--ease-spring` (a damped spring sampled into `linear()`, under 4% overshoot)
for what lands, never ease-in on a control, interaction feedback under 300ms,
and the longer durations reserved for the opening screen.

The page moves with the scroll, and only with it. Every state is a function of
where the page is scrolled, never of time (CSS scroll timelines, no script), so
a reload mid-page shows what belongs to that position and nothing replays:
a card rises into place and grows to its size as it clears the ask bar; a
section's heading comes up from behind its own baseline; its lead paragraph
fills with ink line by line as it is read; the career's rail is drawn down to
the line the reader is on, and each role's mark lights as the line reaches it;
a thin rail on the menu's edge (under the top bar on a phone) fills with the
share of the page read; and the portrait falls behind the text as the hero
leaves. Only transforms and clips move. No text is ever faded, so it holds its
contrast at every position. A browser without scroll timelines, a reader who
asked for less motion and a page without scripts get the page as it is laid
out. A product screen settles into its frame as it arrives. The three featured
recommendations are a deck: each sticks under the last, which steps back as the
next one arrives; the motion director deals it only while every card fits
between the top and the ask bar, because a card that sticks taller than its
room would hide its own end. In the menu, where the browser draws anchors, the
bar beside the section in view is one mark that slides to the next. The opening
screen's handover brings the statement in word by word under the name, then
the outcomes and the links, once a session.

Two things arrive on a clock, a figure that counts up and the scan's meter
that fills, and only when they were off screen as the page opened (the motion director's
observer reports the page as it opened first, and arms, `data-armed`, only
what is out of view then). A reload that restores the scroll, or an address that lands on a
section, shows what is in view as it is, with the final figures, so a refresh
never blinks. A reload (or a return through history) with a section's hash in
the URL used to restore the scroll and then glide to the heading, because the
browser applies the fragment too and `scroll-behavior: smooth` animated it:
the layout's inline script now sets the hash aside before the page loads, so
the browser restores where the reader was, and the director puts the hash back
in the address once the page has settled. The root only turns smooth then
(`data-settled`), so whatever the browser does while loading is instant, and
the ring waits for the first measure rather than showing
an empty state. The portrait does not move; only the thin ring around it turns. A soft light follows a fine pointer across
the page, moved on the compositor from window-level events so it can never be
left behind; it fades when the pointer leaves the document and does not exist
on touch screens. Looping ambience (the ring, the shimmer, the
background light) stops entirely under `prefers-reduced-motion`, and when the
reader turns on "Reduce motion" in the accessibility menu (an old stored
"pause" from an earlier version is cleared by the layout's script, so nobody is
left stuck with no way back). Nothing on the page waits for an
animation to be read, so reduced motion changes only the light.

Each toolbox group has its own glyph, drawn for this page
(`src/components/toolbox-icons.tsx`): one path each, on the topic icons' grid.
A tool whose maker has a mark shows it in its tag. Most are symbols in one
sprite, `public/tool-logos.svg`, fetched once and drawn in the brand's own
colour, or in the text's where that colour would not read on the dark ground.
The few whose mark only exists in its maker's colours are small images in
`public/tool-logos/`, loaded as they near the screen. `npm run logos`
(`scripts/build-tool-logos.mjs`) writes the sprite and the table beside it,
`src/content/tool-logos.ts`, from two dev-only packages (simple-icons, and
devicon for the brands simple-icons had to drop) and from the files kept in
`scripts/tool-logos/`; the script's header says where each kept file came
from. Each tool is named in that script on purpose, so a tool with no entry,
or no public mark, shows none. The marks are their owners' trademarks, shown
only to name the tool.
The toolbox has a small search island, matching disciplines and tool names.
Group content is server-rendered, with a live result count and clear empty state.
The game opens from the "Play" button in the "Something fun" section. It is a `next/dynamic` chunk that is never referenced by the HTML, so
the budget script never sees it: the full canvas toy (nine tools, particles,
termites, its sound) downloads only when someone opens it.

It plays like a shooter. There is no start card: the game is live the moment it
opens, and the clock starts on the first hit. The HUD carries the run's level
and rank with an XP bar (ten levels, Intern to Legend, by score), the clock
and the best time, the target's integrity as a segmented health bar with the
bugs squashed, a combo counter, and a weapon hotbar on keys 1 to 9 with a
sound toggle (M). Rapid hits build a combo that multiplies the score; combos
of 5, 10, 20 and 35 are announced (Smoke test, Regression run, Load test,
Chaos monkey), and so is every level. Impacts float their points, growing and
warming with the combo, and draw a hit marker; the hammer and the stamp hold
the world still for a few frames. The shake is a fraction of what it was and
capped low: the weight comes from a short zoom towards the impact instead. Bugs
crawl the screen and are worth a second each when squashed, and the screen
talks back as its integrity drops. The result card gives the time, a rank
(Ship it, Hotfix, Rollback), the score, level, bugs and best combo, and banks
the score as career XP on that device, with the best time, in localStorage.
The target is a desktop with nothing open on it: an original painting in the
spirit of the early-2000s wallpaper (a rolling green hill under a deep blue sky
with soft clouds, drawn in canvas, not a copy of any photograph), its icons and
a taskbar. Integrity is measured on the desktop above the taskbar and reaches
zero when 60% of it is wrecked, so a run still ends in under a minute. A touch
screen gets a short haptic tick on the blunt tools.

The sound is synthesised in the browser with the Web Audio API
(`src/components/destruction-audio.ts`): no audio files and nothing licensed
from anyone. Each tool has its own voice from oscillators and filtered noise;
the held tools (chain-saw, flame-thrower, phaser, washing) run a loop while
pressed, and the chain-saw revs as it cuts. The context is created on the first
press, everything passes through one compressor, and the choice to mute is
remembered.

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
It opens with the year as an isometric skyline: a column a day, on a square-root
scale, standing up week by week as it scrolls into view. The same script reads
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

`public/favicon.svg` is the one source of the icon; `scripts/icons.mjs` renders
`favicon-32.png`, `icon-512.png` and `apple-icon.png` from it on every build.
`public/og.png` is a committed binary. GitHub Pages has no image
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
the files, not in CSS, so nothing is scaled up on screen.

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
GitHub Pages serves it: the first screen with nothing to wait for, the heading
outline, every section, the page without JavaScript, no horizontal overflow
down to 320px, the contents and the phone's drawer, Back through visited
sections, old anchors, the ask bar's topics panel, typed routing and the
toolbox search hand-off, the unlisted-tool, greeting and fallback replies, the
keyboard shortcuts, focus never hidden under the ask bar, the opening screen
(once a session, lifted by a key, never under reduced motion), projects folded
behind one line, the pause control overlapping nothing, the game, and the 404
(with the old long pages gone), at desktop and phone sizes, with an axe-core audit
(WCAG 2.2 A and AA) of each state. CI runs it on every push and keeps the HTML
report with the run; it is not published with the site. Traces, screenshots and video are kept on failure. `npm run verify`
ends with it.

## Case studies

`src/content/case-studies.ts` tells two pieces of work as problem, approach,
evidence and outcome. It imports the experience and metrics modules and reads
its figures from them rather than restating them, and throws at build time if
a referenced record is missing. Mjolnir is told once, under Projects.

## Something fun

The last section introduces the game from its own facts: a mock early-2000s
desktop (`bugs.exe` and `release-gate.yml` included) to take down to zero
integrity, the nine tools as the game draws them (read from `TOOLS` in
`src/components/destruction-tools.tsx`, so the list cannot drift), streaks
named the way QA names them and ranks from Intern to Legend. The "Play" button
(`PlayButton`, a plain pill with no pulse) sits in its own striped well with
the two keys that matter.

## Readability

Every text on the page is at least 13px, except the uppercase labels (12px,
tracked) and keyboard keys, and holds at least 4.5:1 against what it sits on.
Small accent text (eyebrows, section numbers, the case labels) and the focus
ring (at least 7:1 on every surface, where the brand blue fell under 3:1 on
the raised ones) use the lighter `--color-accent-ink` rather than the brighter sky blue, which stays
for marks, bars and icons. The game's HUD labels are 11.5px at 70% white,
up from 10px at 50%. A Playwright spec measures size and contrast on every
visible text node, on desktop and phone.

## Interaction checks

The game uses a native modal dialog with keyboard cycling and focus
restoration. Hidden Back to top controls are disabled and do not intercept
pointer input. The ask bar announces one short status line per question to
assistive technology, moves focus to the heading of the section it opens on a
touch screen, and the count-up figures stay decorative with the final value
exposed alongside.

See `docs/cinematic-validation.md` for the dated validation log, including the
earlier chat design that this page replaced.

## LinkedIn recommendations

`src/content/recommendations.ts` transcribes 15 recommendations, 14 from four
user-supplied LinkedIn screenshots. Titles are the labels shown in those images.
Pavel Kagansky, Roey Alon and Omer Fefer have excerpt flags: only complete
visible sentences are included, with no reconstruction of text behind More.
The home page features three recommendations and a native disclosure for the
remaining twelve. Initials are decorative; no third-party portraits are generated.
