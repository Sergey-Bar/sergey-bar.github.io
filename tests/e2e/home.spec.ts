import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * The home page, tested as a product: a document a reader takes in, with
 * contents beside it and an ask bar under it. Every spec runs against the
 * built static export.
 */

const SECTIONS = [
  ["about", "About me"],
  ["cases", "Case studies"],
  ["projects", "Projects"],
  ["experience", "Experience"],
  ["recommendations", "Recommendations"],
  ["toolbox", "Toolbox"],
  ["contact", "Contact"],
  ["fun", "Something fun"],
] as const;

/**
 * The opening screen shows once per browser session. Every spec but the ones
 * about it starts as a visitor who has already seen it.
 */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem("booted", "1");
    } catch {
      /* A page without storage simply sees the screen. */
    }
  });
});

async function expectAxeClean(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
}

const heading = (page: Page, id: string) => page.locator(`#${id}-heading`);
const field = (page: Page) => page.getByRole("textbox", { name: "Ask about my work" });

async function ask(page: Page, text: string) {
  await field(page).fill(text);
  await field(page).press("Enter");
}

/** Opens the contents the way the layout offers them: beside the page, or in the drawer. */
async function contents(page: Page) {
  const menu = page.getByRole("button", { name: "Contents", exact: true });
  if (await menu.isVisible()) await menu.click();
  return page.getByRole("navigation", { name: "Contents" });
}

test.describe("the first screen", () => {
  test("is the person, the role and the ways to reach them, with nothing to wait for", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1, name: "Sergey Bar" })).toBeInViewport();
    await expect(page.locator(".hero-role")).toHaveText("Senior QA Engineer · Test Automation & AI");
    await expect(page.locator(".hero-stack")).toHaveText("Playwright · TypeScript · Python · CI/CD | Defense & Security");
    await expect(page.getByRole("img", { name: "Sergey Bar" })).toBeInViewport();
    // The pitch is backed on the first screen: three outcomes, each a figure and what it counts.
    const proof = page.locator(".hero-proof li");
    await expect(proof).toHaveCount(3);
    await expect(proof.first()).toHaveText(/^4\s*major releases shipped with zero critical production defects$/);
    for (let i = 0; i < 3; i++) await expect(proof.nth(i)).toBeInViewport();
    // Three minimal links to reach the person, in view on the first screen, and no CV button.
    const links = page.locator(".hero-links a");
    await expect(links).toHaveText(["LinkedIn", "Email", "GitHub"]);
    for (let i = 0; i < 3; i++) await expect(links.nth(i)).toBeInViewport();
    await expect(links.nth(0)).toHaveAttribute("href", /linkedin\.com\/in\//);
    await expect(links.nth(1)).toHaveAttribute("href", /^mailto:[^?]+$/);
    await expect(links.nth(2)).toHaveAttribute("href", /github\.com\//);
    await expect(page.locator(".hero").getByText(/CV/)).toHaveCount(0);
    // Nothing to sit through, and no job-board badge.
    await expect(page.locator(".boot")).toBeHidden();
    await expect(page.getByText("Open to work")).toHaveCount(0);
  });

  test("the page is one document: one h1, then every section as an h2, in order", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    const titles = await page.getByRole("heading", { level: 2 }).allTextContents();
    expect(titles).toEqual(SECTIONS.map(([, label]) => label));
    for (const [id] of SECTIONS) await expect(page.locator(`#${id}`)).toBeVisible();
  });

  test("passes the accessibility audit", async ({ page }) => {
    await page.goto("/");
    await expectAxeClean(page);
  });

  test("has no horizontal overflow, down to 320px", async ({ page }) => {
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      for (const [id] of SECTIONS) {
        await page.locator(`#${id}`).scrollIntoViewIfNeeded();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
        );
        expect(overflow, `${id} at ${width}px`).toBe(false);
      }
    }
  });
});

test.describe("the opening screen", () => {
  test("shows once a session, hands over to the hero by itself, and is gone on the next load", async ({ context }) => {
    const page = await context.newPage();
    // The page's own timers wait for the test, so the handover happens when the test says.
    // Installed alone the clock still runs, and on a busy machine the screen could lift before
    // the checks below had looked at it: it is paused before the page loads.
    await page.clock.install();
    await page.clock.pauseAt(Date.now() + 1_000);
    // The screen also lifts by a CSS delay the clock cannot hold (3.2s, for a page without
    // JavaScript), so the checks start at the first byte and not after the whole page has loaded.
    await page.goto("/", { waitUntil: "commit" });
    const boot = page.locator(".boot");
    await expect(boot).toBeVisible();
    await expect(boot.locator(".boot-title")).toHaveText("Sergey Bar");
    // The page is already there underneath, its own name waiting for the handover.
    await expect(page.getByRole("heading", { level: 1, name: "Sergey Bar", includeHidden: true })).toBeAttached();
    await expect(page.locator(".hero-name")).toHaveCSS("visibility", "hidden");
    // The page's timer starts when it hydrates, which can be after any fixed jump of the clock, so
    // the clock advances in steps until the handover has begun. The steps stay shorter than the
    // handover itself (820ms): the default retry backs off to a second and can step right over it.
    await expect(async () => {
      await page.clock.runFor(300);
      await expect(page.locator("html")).toHaveAttribute("data-boot", /handover|lifting/, { timeout: 100 });
    }).toPass({ timeout: 10_000, intervals: [100] });
    await page.clock.runFor(1_000);
    await expect(page.locator("html")).not.toHaveAttribute("data-boot");
    await expect(boot).toBeHidden();
    await expect(page.locator(".hero-name")).toHaveCSS("visibility", "visible");
    await page.reload();
    await expect(page.locator("html")).not.toHaveAttribute("data-boot");
    await expect(boot).toBeHidden();
  });

  test("a key lifts it at once", async ({ context }) => {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator(".boot")).toBeVisible();
    // The listener exists once the page has hydrated, which can be after the first key; press until it takes.
    await expect(async () => {
      await page.keyboard.press("ArrowDown");
      await expect(page.locator("html")).not.toHaveAttribute("data-boot", "", { timeout: 300 });
    }).toPass({ timeout: 8_000 });
    await expect(page.locator(".boot")).toBeHidden({ timeout: 2_000 });
  });

  test("never shows when the system asks for reduced motion", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("http://localhost:4173/");
    await expect(page.locator("html")).not.toHaveAttribute("data-boot");
    await expect(page.locator(".boot")).toBeHidden();
    await context.close();
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the whole record is there and the contents still jump", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 2 })).toHaveCount(SECTIONS.length);
    await expect(page.locator(".composer")).toBeHidden();
    await expect(page.getByRole("button", { name: "Contents", exact: true })).toBeHidden();
  });
});

test.describe("projects", () => {
  test("lead with a few words; the rest opens on request", async ({ page }) => {
    await page.goto("/#projects");
    const card = page.locator("#projects .card").first();
    await expect(card.locator(".card-title")).toHaveText("Mjolnir");
    await expect(card.locator(".card-stat-value")).toBeVisible();
    await expect(card.getByRole("link", { name: "Open on GitHub" })).toBeVisible();
    const detail = card.locator(".more");
    await expect(detail).not.toHaveAttribute("open");
    await expect(card.locator(".facts")).toBeHidden();
    await detail.locator("summary").click();
    await expect(card.locator(".facts")).toBeVisible();
  });
});

test.describe("the public record", () => {
  test("GitHub's own figures close the projects, each a number, with the day they were counted", async ({ page }) => {
    await page.goto("/#projects");
    const card = page.locator("#projects .card").last();
    await expect(card.locator(".card-title")).toHaveText("GitHub, measured");
    await expect(card.locator(".card-eyebrow")).toHaveText(/^counted by GitHub on \d{1,2} \w{3} \d{4}$/);
    await expect(card.locator(".metric")).toHaveCount(6);
    for (const figure of await card.locator(".metric .sr-only + dd .sr-only").allTextContents()) expect(figure).toMatch(/^\d+$/);
    await expect(card.getByRole("link", { name: "Open my GitHub profile" })).toHaveAttribute("href", /github\.com\//);
    // The merged pull requests are shown as what they changed, each a link to the pull request itself.
    const pulls = card.locator("h4 + ul a");
    expect(await pulls.count()).toBeGreaterThan(0);
    for (const href of await pulls.evaluateAll((links) => links.map((link) => link.getAttribute("href")))) {
      expect(href).toMatch(/^https:\/\/github\.com\/[^/]+\/[^/]+\/pull\/\d+$/);
    }
  });

  test("the year on GitHub is drawn whole: every week the page places is in the file, and the floor under them", async ({ page }) => {
    await page.goto("/#projects");
    const plot = page.locator(".year-plot");
    await expect(plot).toHaveAttribute("aria-label", /^Contributions a day, .+: [\d,]+ over \d+ active days/);
    const hrefs = await plot.locator("use").evaluateAll((uses) => uses.map((use) => use.getAttribute("href")!));
    expect(hrefs.length).toBeGreaterThanOrEqual(53);
    const file = await (await page.request.get(hrefs[0].split("#")[0])).text();
    for (const href of hrefs) expect(file).toContain(`<g id="${href.split("#")[1]}">`);
    expect(file).not.toMatch(/NaN|undefined/);
  });

  test("every toolbox group shown has its own glyph", async ({ page }) => {
    await page.goto("/#toolbox");
    const groups = page.locator("#toolbox h3");
    await expect(groups).toHaveCount(6);
    await expect(page.locator("#toolbox h3 svg")).toHaveCount(6);
  });

  test("a tool with a brand mark shows it, and the sprite holds every mark the page asks for", async ({ page }) => {
    await page.goto("/#toolbox");
    const hrefs = await page
      .locator("#toolbox li svg use")
      .evaluateAll((uses) => uses.map((use) => use.getAttribute("href") ?? ""));
    expect(hrefs.length).toBeGreaterThan(10);
    const sprite = await (await page.request.get("/tool-logos.svg")).text();
    for (const href of hrefs) expect(sprite).toContain(`<symbol id="${href.split("#")[1]}"`);
    // The marks that are images load only near the screen, so each file is asked for by name.
    const images = await page
      .locator("#toolbox li img")
      .evaluateAll((marks) => marks.map((mark) => mark.getAttribute("src") ?? ""));
    expect(images.length).toBeGreaterThan(0);
    for (const src of images) expect((await page.request.get(src)).ok(), src).toBe(true);
  });
});

test.describe("contents", () => {
  test("the person sits at the foot of the menu as a first name and a plan, with no title and no pause control", async ({ page, isMobile }) => {
    await page.goto("/");
    if (isMobile) await page.getByRole("button", { name: "Contents", exact: true }).click();
    const foot = page.locator(".sidebar .side-foot");
    await expect(foot).toBeVisible();
    await expect(foot).toHaveText("SergeyUltra");
    await expect(foot.locator(".avatar")).toBeVisible();
    // The foot is the lowest thing in the menu, and the menu has no head with the name.
    const lowest = await page.evaluate(() => {
      const foot = document.querySelector(".sidebar .side-foot")!.getBoundingClientRect().bottom;
      return Array.from(document.querySelectorAll(".sidebar a, .sidebar nav, .sidebar .side-label"))
        .every((el) => el.getBoundingClientRect().bottom <= foot);
    });
    expect(lowest).toBe(true);
    await expect(page.locator(".sidebar").getByText("QA Tech Lead")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /pause motion|resume motion/i })).toHaveCount(0);
  });

  test("the contents button is on the left, and the menu opens from the left", async ({ page, isMobile }) => {
    test.skip(!isMobile, "the drawer is the narrow layout");
    await page.goto("/");
    const menu = page.getByRole("button", { name: "Contents", exact: true });
    const box = await menu.boundingBox();
    expect(box!.x + box!.width / 2).toBeLessThan((page.viewportSize()!.width) / 2);
    await menu.click();
    await expect(page.locator(".sidebar")).toBeVisible();
    await expect.poll(() => page.locator(".sidebar").evaluate((el) => Math.round(el.getBoundingClientRect().left))).toBe(0);
  });

  test("list every section, numbered, and mark the one in view", async ({ page }) => {
    await page.goto("/");
    const nav = await contents(page);
    const links = nav.getByRole("link");
    await expect(links).toHaveCount(SECTIONS.length);
    await expect(links.first()).toContainText("01");
    await links.filter({ hasText: "Experience" }).click();
    await expect(page).toHaveURL(/#experience$/);
    await expect(heading(page, "experience")).toBeInViewport();
    await expect(page.locator('.side-item[aria-current="location"]')).toContainText("Experience");
  });

  test("on a phone they are a drawer that closes on a jump and on Escape", async ({ page, isMobile }) => {
    test.skip(!isMobile, "the drawer is the narrow layout");
    await page.goto("/");
    const menu = page.getByRole("button", { name: "Contents", exact: true });
    await menu.click();
    await expect(page.locator(".sidebar")).toBeVisible();
    await expect(page.locator(".side-close")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.locator(".sidebar")).toBeHidden();
    await expect(menu).toBeFocused();
    await menu.click();
    await page.getByRole("navigation", { name: "Contents" }).getByRole("link", { name: /Toolbox/ }).click();
    await expect(page.locator(".sidebar")).toBeHidden();
    await expect(heading(page, "toolbox")).toBeInViewport();
    // The bar at the top names the section in view.
    await expect(page.locator(".topline-section")).toHaveText("Toolbox");
  });

  test("Back walks the sections visited before it leaves the page", async ({ page }) => {
    await page.goto("/");
    let nav = await contents(page);
    await nav.getByRole("link", { name: /Projects/ }).click();
    await expect(heading(page, "projects")).toBeInViewport();
    nav = await contents(page);
    await nav.getByRole("link", { name: /Contact/ }).click();
    await expect(page).toHaveURL(/#contact$/);
    await page.goBack();
    await expect(page).toHaveURL(/#projects$/);
    await expect(heading(page, "projects")).toBeInViewport();
    await page.goBack();
    await expect(page).toHaveURL(/localhost:\d+\/$/);
  });

  test("an old anchor lands on its section under the section's own address", async ({ page }) => {
    await page.goto("/#case-studies");
    await expect(page).toHaveURL(/\/#cases$/);
    await expect(heading(page, "cases")).toBeInViewport();
    await page.goto("/?topic=toolbox");
    await expect(page).toHaveURL(/\/#toolbox$/);
    await expect(heading(page, "toolbox")).toBeInViewport();
  });
});

test.describe("the ask bar", () => {
  test("its topics follow the layout until the visitor chooses, then stay as chosen", async ({ page, isMobile }) => {
    await page.goto("/");
    const chips = page.locator(".composer-topics .chip[data-topic]");
    await expect(chips).toHaveCount(SECTIONS.length);
    await expect(page.locator(".composer-status")).toContainText("Auto");
    const plus = page.getByRole("button", { name: "Topics", exact: true });
    await expect(plus).toHaveAttribute("aria-expanded", isMobile ? "true" : "false");
    await expect(plus).not.toHaveAttribute("aria-pressed");
    await expect(page.locator(".composer-model")).toHaveText(/Opus 5\.5\s*Max/);
    if (isMobile) {
      // A phone has no sidebar: the topics are the way round the page.
      await expect(chips.last()).toBeVisible();
    } else {
      // Beside the sidebar, which lists every section, they start put away.
      await expect(chips.last()).toBeHidden();
      await page.getByRole("button", { name: "Topics", exact: true }).click();
      await expect(chips.last()).toBeVisible();
    }
    await expect(page.locator(".composer .chip-route")).toHaveCount(3);
    await chips.filter({ hasText: /Projects/ }).click();
    await expect(heading(page, "projects")).toBeInViewport();
    await expect(chips.last()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(chips.last()).toBeVisible();
    await page.getByRole("button", { name: "Topics", exact: true }).click();
    await expect(chips.last()).toBeHidden();
    await ask(page, "how do I reach you");
    await expect(heading(page, "contact")).toBeInViewport();
    await expect(chips.last()).toBeHidden();
    await page.getByRole("button", { name: "Topics", exact: true }).click();
    await expect(chips.last()).toBeVisible();
  });

  test("on a phone the topics row pulls in as sections are passed, and comes back on the way up", async ({ page, isMobile }) => {
    test.skip(!isMobile, "the single-row topics are the phone layout");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const items = page.locator(".composer-topics > .chips:first-child > li");
    await expect(items).toHaveCount(SECTIONS.length);
    // At the top nothing has been passed.
    for (let i = 0; i < SECTIONS.length; i++) await expect(items.nth(i)).toBeVisible();
    // The third section, whichever it is: the row follows the page's order, not a name.
    await page.evaluate((id) => {
      document.documentElement.style.scrollBehavior = "auto";
      document.getElementById(id)!.scrollIntoView();
    }, SECTIONS[2][0]);
    // The first two sections are behind the reader: folded away and out of the tab order.
    await expect(items.nth(0)).toBeHidden();
    await expect(items.nth(1)).toBeHidden();
    // The section in view leads the row, and what is ahead follows.
    await expect(items.nth(2)).toBeVisible();
    await expect(items.nth(2).locator(".chip")).toHaveAttribute("data-current", "");
    await expect(items.nth(3)).toBeVisible();
    const leading = await items.nth(2).evaluate((li) => Math.round(li.getBoundingClientRect().left));
    expect(leading).toBeLessThan(40);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(items.nth(0)).toBeVisible();
    await expect(items.nth(1)).toBeVisible();
  });

  test("the plan beside the name is plain: no animation, no gradient, a dot between", async ({ page, isMobile }) => {
    await page.goto("/");
    if (isMobile) await page.getByRole("button", { name: "Contents", exact: true }).click();
    const plan = page.locator(".side-foot .side-plan");
    await expect(plan).toHaveText("Ultra");
    const look = await plan.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { animation: cs.animationName, backgroundImage: cs.backgroundImage, dot: getComputedStyle(el, "::before").content };
    });
    expect(look.animation).toBe("none");
    expect(look.backgroundImage).toBe("none");
    expect(look.dot).toContain("·");
  });

  test("previews the section a question would go to while it is typed", async ({ page }) => {
    await page.goto("/");
    await field(page).fill("tell me about your projects");
    await expect(page.locator(".composer-panel")).toHaveAttribute("data-match", "projects");
  });

  test("a question takes the reader to the section that answers it", async ({ page }) => {
    await page.goto("/");
    await ask(page, "where did you work before?");
    await expect(page).toHaveURL(/#experience$/);
    await expect(heading(page, "experience")).toBeInViewport();
    const reply = page.locator(".ask-reply-card");
    await expect(reply).toContainText("where did you work before?");
    await expect(reply).toContainText("Showing Experience");
  });

  const routes: [string, string][] = [
    ["Do you know Java?", "toolbox"],
    ["Postman", "toolbox"],
    ["phone number", "contact"],
    ["Can I get your CV?", "contact"],
    ["where do you live", "about"],
  ];
  for (const [question, id] of routes) {
    test(`"${question}" goes to ${id}`, async ({ page }) => {
      await page.goto("/");
      await ask(page, question);
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(heading(page, id)).toBeInViewport();
    });
  }

  test("a tool's name is handed to the toolbox's own search", async ({ page }) => {
    await page.goto("/");
    await ask(page, "Do you know Java?");
    await expect(page.locator('#toolbox input[type="search"]')).toHaveValue("java");
    await expect(page.locator("#toolbox").getByText("Languages")).toBeVisible();
    await expect(page.locator(".ask-reply-card")).toContainText("searched for “java”");
  });

  test("a tool the toolbox does not list is said so, not missed", async ({ page }) => {
    await page.goto("/");
    await ask(page, "Do you use Puppeteer?");
    const reply = page.locator(".ask-reply-card");
    await expect(reply).toContainText("Puppeteer is not in my toolbox.");
    await expect(reply.locator('.chip[data-topic="toolbox"]')).toBeVisible();
  });

  test("a framework Mjolnir reads points to the project that reads it", async ({ page }) => {
    await page.goto("/");
    await ask(page, "Selenium");
    const reply = page.locator(".ask-reply-card");
    await expect(reply).toContainText("Mjolnir, my open-source scanner, does read Selenium suites");
    await reply.locator('.chip[data-topic="projects"]').click();
    await expect(heading(page, "projects")).toBeInViewport();
    await expect(reply).toBeHidden();
  });

  test("answers a greeting, in English or in Hebrew", async ({ page }) => {
    await page.goto("/");
    await ask(page, "hello");
    await expect(page.locator(".ask-reply-card")).toContainText("Ask about my work");
    await ask(page, "שלום");
    await expect(page.locator(".ask-reply-card")).toContainText("Ask about my work");
  });

  test("admits what it does not know, and stays accessible while it says so", async ({ page }) => {
    await page.goto("/");
    await ask(page, "what is the meaning of life");
    const reply = page.locator(".ask-reply-card");
    await expect(reply).toContainText("No section answers that one yet");
    await expectAxeClean(page);
    await reply.getByRole("button", { name: "Close the reply" }).click();
    await expect(reply).toBeHidden();
  });

  test("a long word breaks inside the reply instead of running off the screen", async ({ page }) => {
    await page.goto("/");
    await ask(page, "x".repeat(140));
    const question = page.locator(".ask-question");
    await expect(question).toBeVisible();
    const fit = await question.evaluate((el) => ({
      inside: el.scrollWidth <= el.clientWidth,
      right: el.getBoundingClientRect().right,
      viewport: document.documentElement.clientWidth,
    }));
    expect(fit.inside).toBe(true);
    expect(fit.right).toBeLessThanOrEqual(fit.viewport);
  });

  test("the statement never leaves a word of one sentence on the other's line", async ({ page }) => {
    await page.goto("/");
    const lines = page.locator(".hero-pitch .line");
    await expect(lines).toHaveCount(2);
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const [first, second] = await lines.evaluateAll((els) => els.map((el) => el.getBoundingClientRect()));
      expect(second.top).toBeGreaterThanOrEqual(first.bottom);
    }
  });

  test("the slash key focuses the field and Escape leaves it", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard shortcuts are for devices with a keyboard");
    await page.goto("/");
    await page.locator(".hero-pitch").click();
    await page.keyboard.press("/");
    await expect(field(page)).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(field(page)).not.toBeFocused();
  });

  test("a link reached by Tab is never hidden behind the ask bar", async ({ page, isMobile }) => {
    test.skip(isMobile, "sequential focus is for devices with a keyboard");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#projects");
    await heading(page, "projects").click();
    let checked = 0;
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      const state = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el?.closest(".home-column")) return null;
        const bar = document.querySelector(".composer-panel")!.getBoundingClientRect();
        const box = el.getBoundingClientRect();
        return { name: el.textContent?.trim().slice(0, 40), bottom: box.bottom, limit: bar.top };
      });
      if (!state) continue;
      checked += 1;
      expect(state.bottom, `"${state.name}" is under the ask bar`).toBeLessThanOrEqual(state.limit);
    }
    expect(checked).toBeGreaterThan(0);
  });
});

test.describe("refreshing the page", () => {
  /** Where the page is, every animation frame from the first, so a glide cannot hide between samples. */
  const trace = (page: Page) =>
    page.evaluate(() => {
      const ys: number[] = [];
      const tick = () => {
        ys.push(Math.round(scrollY));
        if (ys.length < 90) requestAnimationFrame(tick);
      };
      tick();
      return new Promise<number[]>((resolve) => setTimeout(() => resolve(ys), 1600));
    });

  test("a reload with a section's hash returns to where the reader was, not to the section", async ({ page }) => {
    await page.goto("/#projects");
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = "auto";
      scrollTo(0, 3000);
    });
    await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(3000);
    await page.reload();
    const ys = await trace(page);
    // Held at the reader's position from the first frame to the last: no glide to the heading.
    expect(new Set(ys.filter((y) => y > 0))).toEqual(new Set([3000]));
    // The address keeps the section's name, put back once the page had settled.
    await expect(page).toHaveURL(/#projects$/);
  });

  test("a link to a section lands on it at once, and the page is smooth only afterwards", async ({ page }) => {
    await page.goto("/#toolbox");
    const target = await page.evaluate(() => Math.round(document.getElementById("toolbox")!.getBoundingClientRect().top + scrollY));
    const ys = await trace(page);
    // Never mid-way: the page is at the section, or still at the top, in every frame.
    const settled = ys[ys.length - 1];
    expect(settled).toBeGreaterThan(target - 200);
    const steps = ys.slice(1).filter((y, i) => Math.abs(y - ys[i]) > 400);
    expect(steps.length).toBeLessThanOrEqual(1);
    await expect(page.locator("html")).toHaveAttribute("data-settled", "");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("smooth");
  });

  test("a reload mid-page shows no empty ring", async ({ page, isMobile }) => {
    test.skip(isMobile, "the sidebar stands beside the page on a wide screen");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = "auto";
      scrollTo(0, 3000);
    });
    await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(3000);
    await page.reload();
    await expect(page.locator(".home")).toHaveAttribute("data-settled", "");
    // Settled, the ring says where the page is.
    await expect(page.locator(".context-ring")).toHaveCSS("opacity", "1");
    expect(Number(await page.locator(".context-ring").getAttribute("data-read"))).toBeGreaterThan(10);
  });
});

test.describe("something fun", () => {
  test("the button opens the game, Escape closes it, and the page is as it was", async ({ page }) => {
    await page.goto("/#fun");
    await page.getByRole("button", { name: "Play", exact: true }).click();
    const game = page.getByRole("dialog");
    await expect(game).toBeVisible();
    await expect(game.getByRole("button", { name: /sound/i })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(game).toBeHidden();
    await expect(page.locator(".composer-panel")).toBeVisible();
    await expect(page.locator("#fun")).toBeInViewport();
  });
});

test.describe("content", () => {
  test("case studies are the two cases; Mjolnir is told once, under Projects", async ({ page }) => {
    await page.goto("/#cases");
    await expect(page.locator("#cases .card-title")).toHaveText([
      "Quality from zero on a security-critical platform",
      "A memory leak root-caused on a $30M video platform",
    ]);
    await expect(page.locator("#cases").getByText(/green build means anything/)).toHaveCount(0);
    await expect(page.locator("#cases").getByText("80/100")).toHaveCount(0);
  });

  test("the toolbox carries no note about generated code", async ({ page }) => {
    await page.goto("/#toolbox");
    await page.locator("#toolbox").getByRole("button", { name: /Explore all/ }).click();
    await expect(page.locator("#toolbox").getByText(/Used to build and to review/)).toHaveCount(0);
  });

  test("the employers are the IAF emblem as drawn and white wordmarks for the dark ground", async ({ page }) => {
    await page.goto("/");
    const marks = page.locator(".employers img");
    await expect(marks).toHaveCount(4);
    const sources = await marks.evaluateAll((imgs) => imgs.map((img) => img.getAttribute("src")));
    expect(sources[0]).toBe("/logos/iaf-emblem.svg");
    for (const src of sources.slice(1)) expect(src).toMatch(/-on-dark\.(svg|png)$/);
    for (let i = 0; i < 4; i++) await expect(marks.nth(i)).toHaveJSProperty("complete", true);
  });

  test("something fun lists the game's nine tools and opens it from its own corner", async ({ page }) => {
    await page.goto("/#fun");
    await expect(page.locator("#fun .fun-tools li")).toHaveCount(9);
    await expect(page.locator("#fun .card-title")).toHaveText("Wreck the release machine");
    await expect(page.locator("#fun .fun-zone").getByRole("button", { name: "Play", exact: true })).toBeVisible();
  });
});

test.describe("details", () => {
  test("the portrait is sized for where it is shown", async ({ page }) => {
    await page.goto("/");
    const portrait = page.locator(".portrait-img");
    await expect(portrait).toHaveJSProperty("complete", true);
    const { natural, shown } = await portrait.evaluate((img: HTMLImageElement) => ({
      natural: img.naturalWidth,
      shown: img.getBoundingClientRect().width * window.devicePixelRatio,
    }));
    // No more than the pixels a 2x screen needs at the largest size it is drawn.
    expect(natural).toBeLessThanOrEqual(480);
    expect(natural).toBeGreaterThanOrEqual(Math.min(shown, 464));
  });

  test("the portrait is a cutout, and its ground follows the theme", async ({ page }) => {
    await page.goto("/");
    const portrait = page.locator(".portrait-img");
    await expect(portrait).toHaveJSProperty("complete", true);
    // The file's corner is see-through, or the theme's ground would never show.
    const cornerAlpha = await portrait.evaluate((img: HTMLImageElement) => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const context = canvas.getContext("2d")!;
      context.drawImage(img, 0, 0, 1, 1, 0, 0, 1, 1);
      return context.getImageData(0, 0, 1, 1).data[3];
    });
    expect(cornerAlpha).toBe(0);
    for (const selector of [".portrait-disc", ".avatar img"]) {
      const ground = () => page.locator(selector).first().evaluate((el) => getComputedStyle(el).backgroundImage);
      await page.evaluate(() => delete document.documentElement.dataset.theme);
      const light = await ground();
      await page.evaluate(() => (document.documentElement.dataset.theme = "dark"));
      expect(light).toContain("radial-gradient");
      expect(await ground()).not.toBe(light);
    }
  });

  test("the context ring fills as the page is read, and stays out of a screen reader's way", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const ring = page.locator(".context-ring");
    // A reading meter that changes with every wheel tick is noise to assistive technology.
    await expect(ring).toHaveAttribute("aria-hidden", "true");
    await expect(page.getByRole("progressbar")).toHaveCount(0);
    await expect(ring).toHaveAttribute("data-read", "0");
    // Empty at the top: no dot from a zero-length cap.
    await expect(ring.locator(".context-fill")).toHaveCSS("opacity", "0");
    const dash = () => ring.locator(".context-fill").evaluate((c) => getComputedStyle(c).strokeDasharray);
    const empty = await dash();
    await heading(page, "projects").scrollIntoViewIfNeeded();
    await expect.poll(async () => Number(await ring.getAttribute("data-read"))).toBeGreaterThan(20);
    expect(Number(await ring.getAttribute("data-read"))).toBeLessThan(100);
    await expect(ring.locator(".context-fill")).toHaveCSS("opacity", "1");
    expect(await dash()).not.toBe(empty);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(() => ring.getAttribute("data-read")).toBe("100");
  });

  test("the ring follows the page when its height changes without a scroll", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#toolbox");
    const ring = page.locator(".context-ring");
    await expect.poll(async () => Number(await ring.getAttribute("data-read"))).toBeGreaterThan(5);
    const before = Number(await ring.getAttribute("data-read"));
    // The page grows below the reader (a row opening, a search clearing): no scroll event, only a taller page.
    await page.evaluate(() => {
      const spacer = document.createElement("div");
      spacer.style.height = "4000px";
      document.querySelector(".home-column")!.append(spacer);
    });
    await expect.poll(async () => Number(await ring.getAttribute("data-read"))).toBeLessThan(before - 5);
  });

  test("the send button fills only when there is something to send", async ({ page }) => {
    await page.goto("/");
    const send = page.getByRole("button", { name: "Ask", exact: true });
    const empty = await send.evaluate((b) => getComputedStyle(b).backgroundColor);
    await field(page).fill("   ");
    expect(await send.evaluate((b) => getComputedStyle(b).backgroundColor)).toBe(empty);
    await field(page).fill("projects");
    await expect.poll(() => send.evaluate((b) => getComputedStyle(b).backgroundColor)).not.toBe(empty);
  });

  test("the focus ring is the light blue and the footer links are full targets", async ({ page }) => {
    await page.goto("/");
    const links = page.locator(".home-footer a");
    await expect(links).toHaveCount(4);
    for (const height of await links.evaluateAll((all) => all.map((a) => a.getBoundingClientRect().height))) {
      expect(height).toBeGreaterThanOrEqual(24);
    }
    await links.first().focus();
    const ring = await links.first().evaluate((a) => getComputedStyle(a).outlineColor);
    const accentInk = await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.color = "var(--color-accent-ink)";
      document.body.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    });
    expect(ring).toBe(accentInk);
  });
});

test.describe("readability", () => {
  /**
   * Every visible text: at least 12px, and at least 4.5:1 against what it
   * sits on (3:1 for large text). Backgrounds are composed up the tree from
   * the page's own ground, the way they are painted.
   */
  for (const scheme of ["dark", "light"] as const) test(`every text is large enough and has the contrast to read, on the ${scheme} ground`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    // Light is the page's own ground; the dark one is a stored choice.
    if (scheme === "dark") await page.addInitScript(() => localStorage.setItem("theme", "dark"));
    await page.goto("/");
    await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
    const problems = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const g = canvas.getContext("2d", { willReadFrequently: true })!;
      const rgba = (c: string) => {
        g.clearRect(0, 0, 1, 1);
        g.fillStyle = "#000";
        g.fillStyle = c;
        g.fillRect(0, 0, 1, 1);
        const d = g.getImageData(0, 0, 1, 1).data;
        return [d[0], d[1], d[2], d[3] / 255];
      };
      const lum = ([r, gg, b]: number[]) => {
        const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b);
      };
      const ground = rgba(getComputedStyle(document.querySelector(".page-bg")!).backgroundColor);
      const behind = (el: Element) => {
        const layers: number[][] = [];
        for (let n: Element | null = el; n; n = n.parentElement) {
          const c = rgba(getComputedStyle(n).backgroundColor);
          if (c[3] > 0) layers.push(c);
          if (c[3] >= 0.99) break;
        }
        return layers.reverse().reduce((base, c) => base.map((v, i) => (i < 3 ? v * (1 - c[3]) + c[i] * c[3] : 1)), ground);
      };
      // A gradient fill is a ground too, and its lightest stop has to hold the
      // text as well as its darkest. Sheens and glows (translucent stops) are not grounds.
      const stops = (el: Element) => {
        for (let n: Element | null = el; n; n = n.parentElement) {
          const cs = getComputedStyle(n);
          if (cs.backgroundImage.includes("gradient(")) {
            const found = (cs.backgroundImage.match(/(?:oklch|oklab|rgba?|color)\([^()]*\)|#[0-9a-f]{3,8}\b/gi) ?? [])
              .map(rgba)
              .filter((c) => c[3] >= 0.99);
            if (found.length) return found;
          }
          if (rgba(cs.backgroundColor)[3] >= 0.99) break;
        }
        return [];
      };
      const out: string[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let t = walker.nextNode(); t; t = walker.nextNode()) {
        const el = t.parentElement!;
        if (!t.textContent?.trim() || el.closest(".sr-only, script, style, .boot, [aria-hidden='true']")) continue;
        const box = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        if (box.width < 2 || cs.visibility === "hidden" || !el.checkVisibility()) continue;
        const size = parseFloat(cs.fontSize);
        const label = `"${t.textContent.trim().slice(0, 30)}" (${el.className || el.tagName})`;
        if (size < 12) out.push(`${label} is ${size}px`);
        const fill = cs.webkitTextFillColor ? rgba(cs.webkitTextFillColor) : null;
        if (fill && fill[3] === 0) continue; // gradient text, drawn by its background
        const c = rgba(cs.color);
        const large = size >= 24 || (size >= 18.66 && parseInt(cs.fontWeight) >= 700);
        const fills = stops(el);
        for (const bg of fills.length ? fills : [behind(el)]) {
          const fg = c.map((v, i) => (i < 3 ? v * c[3] + bg[i] * (1 - c[3]) : 1));
          const ratio = (Math.max(lum(fg), lum(bg)) + 0.05) / (Math.min(lum(fg), lum(bg)) + 0.05);
          if (ratio < (large ? 3 : 4.5)) out.push(`${label} is ${ratio.toFixed(2)}:1`);
        }
      }
      return [...new Set(out)];
    });
    expect(problems).toEqual([]);
  });
});

test.describe("the ground", () => {
  const paper = (page: import("@playwright/test").Page) =>
    page.evaluate(() => {
      const g = document.createElement("canvas").getContext("2d")!;
      g.fillStyle = getComputedStyle(document.querySelector(".page-bg")!).backgroundColor;
      g.fillRect(0, 0, 1, 1);
      return g.getImageData(0, 0, 1, 1).data[0] > 128 ? "light" : "dark";
    });

  test("is light whatever the device says, until the reader picks dark or auto, and the pick survives a reload", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.goto("/");
    expect(await paper(page)).toBe("light");
    await expect(page.locator("html")).not.toHaveAttribute("data-theme");

    // One small button in the top corner: light, then dark, then the device's ground.
    const theme = page.getByRole("button", { name: /^Theme:/ });
    await expect(theme).toHaveAccessibleName("Theme: Light");
    const box = (await theme.boundingBox())!;
    expect(box.y).toBeLessThan(20);
    expect(box.x + box.width).toBeGreaterThan(page.viewportSize()!.width - 100);
    await theme.click();
    await expect(theme).toHaveAccessibleName("Theme: Dark");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(await paper(page)).toBe("dark");

    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.reload();
    await expect(theme).toHaveAccessibleName("Theme: Dark");
    expect(await paper(page)).toBe("dark");

    // Auto hands the choice back to the device.
    await theme.click();
    await expect(theme).toHaveAccessibleName("Theme: Auto");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "auto");
    expect(await paper(page)).toBe("light");
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    expect(await paper(page)).toBe("dark");

    await theme.click();
    await expect(theme).toHaveAccessibleName("Theme: Light");
    await expect(page.locator("html")).not.toHaveAttribute("data-theme");
    expect(await paper(page)).toBe("light");
  });

  test("the accessibility button opens three reading aids, each kept across a reload", async ({ page }) => {
    await page.goto("/");
    const aids = page.getByRole("group", { name: "Accessibility" });
    await expect(aids).toBeHidden();
    await page.getByRole("button", { name: "Accessibility" }).click();
    await expect(aids.getByRole("switch")).toHaveText(["Larger text", "Higher contrast", "Reduce motion"]);

    const width = () => page.locator("main h1").evaluate((h) => h.getBoundingClientRect().height);
    const before = await width();
    await aids.getByRole("switch", { name: "Larger text" }).click();
    expect(await width()).toBeGreaterThan(before * 1.1);
    await aids.getByRole("switch", { name: "Higher contrast" }).click();
    await aids.getByRole("switch", { name: "Reduce motion" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-contrast", "more");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-text", "large");
    await expect(page.locator("html")).toHaveAttribute("data-contrast", "more");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await page.getByRole("button", { name: "Accessibility" }).click();
    for (const name of ["Larger text", "Higher contrast", "Reduce motion"]) {
      await expect(aids.getByRole("switch", { name })).toHaveAttribute("aria-checked", "true");
      await aids.getByRole("switch", { name }).click();
    }
    await expect(page.locator("html")).not.toHaveAttribute("data-text");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    // Esc puts the menu away.
    await page.keyboard.press("Escape");
    await expect(aids).toBeHidden();
  });
});

test.describe("the 404", () => {
  test("says so and links every section", async ({ page }) => {
    const response = await page.goto("/no-such-page/");
    expect(response?.status()).toBe(404);
    await expect(page).toHaveTitle(/Page not found/);
    await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Projects" }).first()).toHaveAttribute("href", /#projects/);
    await expectAxeClean(page);
  });

  test("the old long pages are gone", async ({ page }) => {
    for (const path of ["/projects/", "/colophon/", "/accessibility/"]) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(404);
    }
  });
});
