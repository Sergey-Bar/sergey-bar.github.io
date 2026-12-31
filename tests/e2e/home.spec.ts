import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * The home page, tested as a product: one screen with a tile a topic, and a
 * sheet over it with the whole of each. Every spec runs against the built
 * static export.
 */

const TOPICS = [
  ["experience", "Experience"],
  ["cases", "Case studies"],
  ["recommendations", "Recommendations"],
  ["about", "About me"],
  ["projects", "Projects"],
  ["toolbox", "Toolbox"],
  ["github", "GitHub"],
] as const;

async function expectAxeClean(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
}

const details = (page: Page, label: string) => page.getByRole("button", { name: `Details: ${label}`, exact: true });
const sheet = (page: Page, id: string) => page.locator(`#${id}`);

test.describe("one screen", () => {
  test("nothing scrolls and nothing is cut, at the sizes people use", async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const sizes = isMobile
      ? [[360, 640], [375, 667], [390, 664], [412, 839]]
      : [[768, 1024], [1024, 768], [1280, 640], [1366, 650], [1440, 780], [1440, 900], [1536, 730], [1920, 950], [2560, 1300]];
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      const problems = await page.evaluate(() => {
        const root = document.documentElement;
        const out: string[] = [];
        if (root.scrollHeight > innerHeight) out.push(`scrolls down ${root.scrollHeight - innerHeight}px`);
        if (root.scrollWidth > innerWidth) out.push(`scrolls sideways ${root.scrollWidth - innerWidth}px`);
        for (const tile of document.querySelectorAll(".tile")) {
          const box = tile.getBoundingClientRect();
          for (const el of tile.querySelectorAll(".tile-head *, .tile-brief, .tile-body *")) {
            if (el.closest("svg") || !el.checkVisibility()) continue;
            const inner = el.getBoundingClientRect();
            if (inner.right > box.right || inner.bottom > box.bottom || inner.left < box.left || inner.top < box.top) {
              out.push(`"${el.textContent?.slice(0, 30)}" leaves ${tile.className}`);
            }
            if (getComputedStyle(el).overflow !== "visible" && el.scrollWidth > el.clientWidth + 1) out.push(`"${el.textContent?.slice(0, 30)}" is cut`);
          }
        }
        return out;
      });
      expect(problems, `at ${width}x${height}`).toEqual([]);
    }
  });

  test("where it cannot fit, the page scrolls instead of cutting: a small phone, larger text, a phone on its side", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("text", "1"));
    for (const [width, height] of [[320, 568], [844, 390]]) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await details(page, "GitHub").scrollIntoViewIfNeeded();
      await expect(details(page, "GitHub")).toBeInViewport({ ratio: 1 });
    }
  });

  test("holds the person, the ways to reach them and every topic", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1, name: "Sergey Bar" })).toBeInViewport();
    await expect(page.locator(".hero-role")).toHaveText("Senior QA Engineer · Test Automation & AI");
    await expect(page.locator(".hero-stack")).toHaveText("Playwright · TypeScript · Python · CI/CD | Defense & Security");
    await expect(page.getByRole("img", { name: "Sergey Bar" })).toBeInViewport();
    const links = page.locator(".hero-links a");
    // Icons alone: the name is for assistive technology and the tooltip.
    await expect(links).toHaveText(["", "", ""]);
    for (const [i, name] of ["LinkedIn", "Email", "GitHub"].entries()) await expect(links.nth(i)).toHaveAccessibleName(name);
    await expect(links.nth(0)).toHaveAttribute("href", /linkedin\.com\/in\//);
    await expect(links.nth(1)).toHaveAttribute("href", /^mailto:[^?]+$/);
    await expect(links.nth(2)).toHaveAttribute("href", /github\.com\//);
    await expect(page.getByRole("heading", { level: 2 })).toHaveText(TOPICS.map(([, label]) => label));
    for (const [, label] of TOPICS) await expect(details(page, label)).toBeInViewport();
  });

  test("on a desktop shows the outcomes, every role and every project", async ({ page, isMobile }) => {
    test.skip(isMobile, "a phone shows one line a topic");
    await page.goto("/");
    await expect(page.locator(".hero-proof li")).toHaveCount(3);
    await expect(page.locator(".hero-proof li").first()).toHaveText(/^4\s*major releases shipped with zero critical production defects$/);
    await expect(page.locator(".roles h3")).toHaveText(["Israeli Air Force", "Nova Ltd.", "Teledyne FLIR", "Enabley"]);
    for (const text of ["Mjolnir", "Lupin", "Penny"]) await expect(page.locator(".tile-projects .rows h3", { hasText: text })).toBeInViewport();
    const marks = page.locator(".role-logo img");
    await expect(marks).toHaveCount(4);
    for (let i = 0; i < 4; i++) await expect(marks.nth(i)).toBeVisible();
  });

  test("has no menu at the side and no bar at the foot", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Contents" })).toHaveCount(0);
    await expect(page.getByRole("textbox")).toHaveCount(0);
    const floating = await page.evaluate(
      () => Array.from(document.querySelectorAll("main, main *")).filter((el) => el.checkVisibility() && getComputedStyle(el).position === "fixed").length,
    );
    expect(floating).toBe(0);
  });

  test("passes the accessibility audit", async ({ page }) => {
    await page.goto("/");
    await expectAxeClean(page);
  });

  test("higher contrast turns the glass solid", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("contrast", "1"));
    await page.goto("/#about");
    for (const surface of [".tile", ".sheet:popover-open"]) {
      const alpha = await page.locator(surface).first().evaluate((el) => {
        const context = document.createElement("canvas").getContext("2d")!;
        context.fillStyle = getComputedStyle(el).backgroundColor;
        context.fillRect(0, 0, 1, 1);
        return context.getImageData(0, 0, 1, 1).data[3];
      });
      expect(alpha, surface).toBe(255);
    }
  });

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
    const ground = () => page.locator(".portrait-disc").evaluate((el) => getComputedStyle(el).backgroundImage);
    const light = await ground();
    await page.evaluate(() => (document.documentElement.dataset.theme = "dark"));
    expect(light).toContain("radial-gradient");
    expect(await ground()).not.toBe(light);
  });
});

test.describe("the year on GitHub", () => {
  test("is drawn on the page itself, whole, with its total", async ({ page }) => {
    await page.goto("/");
    const plot = page.locator(".tile-github .tile-body .year-plot");
    await expect(plot).toBeInViewport({ ratio: 1 });
    const box = (await plot.boundingBox())!;
    expect(box.height).toBeGreaterThan(80);
    await expect(plot).toHaveAttribute("aria-label", /^Contributions a day, .+: [\d,]+ over \d+ active days/);
    await expect(page.locator(".github-total")).toHaveText(/^[\d,]+ contributions in the last year$/);
    // Every week the page places is in the file, and the floor under them.
    const hrefs = await plot.locator("use").evaluateAll((uses) => uses.map((use) => use.getAttribute("href")!));
    expect(hrefs.length).toBeGreaterThanOrEqual(53);
    const file = await (await page.request.get(hrefs[0].split("#")[0])).text();
    for (const href of hrefs) expect(file).toContain(`<g id="${href.split("#")[1]}">`);
    expect(file).not.toMatch(/NaN|undefined/);
  });

  test("its sheet holds GitHub's own figures, the day they were counted and the merged pull requests", async ({ page }) => {
    await page.goto("/#github");
    const github = sheet(page, "github");
    await expect(github.locator(".card-eyebrow")).toHaveText(/^counted by GitHub on \d{1,2} \w{3} \d{4}$/);
    await expect(github.locator(".metric")).toHaveCount(6);
    for (const figure of await github.locator(".metric .sr-only + dd .sr-only").allTextContents()) expect(figure).toMatch(/^\d+$/);
    const pulls = github.locator('a[href*="/pull/"]');
    expect(await pulls.count()).toBeGreaterThan(0);
    for (const href of await pulls.evaluateAll((links) => links.map((link) => link.getAttribute("href")))) {
      expect(href).toMatch(/^https:\/\/github\.com\/[^/]+\/[^/]+\/pull\/\d+$/);
    }
  });
});

test.describe("the sheets", () => {
  test("a press anywhere on a tile opens its sheet, under its own address, and Escape hands focus back", async ({ page }) => {
    await page.goto("/");
    const box = (await page.locator(".tile-projects").boundingBox())!;
    await page.mouse.click(box.x + 20, box.y + box.height - 12);
    await expect(sheet(page, "projects")).toBeVisible();
    await expect(sheet(page, "projects")).toBeFocused();
    await expect(page).toHaveURL(/#projects$/);
    await page.keyboard.press("Escape");
    await expect(sheet(page, "projects")).toBeHidden();
    await expect(details(page, "Projects")).toBeFocused();
    await expect(page).toHaveURL(/localhost:\d+\/$/);
  });

  test("opening a sheet queues no hashchange, which could reopen one closed at once", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => window.addEventListener("hashchange", () => (document.title = "hashchange")));
    await details(page, "Toolbox").click();
    await expect(page).toHaveURL(/#toolbox$/);
    await page.waitForTimeout(200);
    await expect(page).not.toHaveTitle("hashchange");
  });

  test("the close button, a press outside and Back all close it", async ({ page }) => {
    await page.goto("/");
    await details(page, "Toolbox").click();
    await page.getByRole("button", { name: "Close Toolbox" }).click();
    await expect(sheet(page, "toolbox")).toBeHidden();
    await details(page, "Toolbox").click();
    await expect(sheet(page, "toolbox")).toBeVisible();
    await page.mouse.click(4, 4);
    await expect(sheet(page, "toolbox")).toBeHidden();
    await details(page, "About me").click();
    await expect(page).toHaveURL(/#about$/);
    await page.goBack();
    await expect(sheet(page, "about")).toBeHidden();
  });

  test("an address opens its sheet, an old one under the topic's own name, and a reload keeps it", async ({ page }) => {
    await page.goto("/#case-studies");
    await expect(page).toHaveURL(/\/#cases$/);
    await expect(sheet(page, "cases")).toBeVisible();
    await page.reload();
    await expect(sheet(page, "cases")).toBeVisible();
    await page.goto("/?topic=toolbox");
    await expect(page).toHaveURL(/\/#toolbox$/);
    await expect(sheet(page, "toolbox")).toBeVisible();
  });

  for (const [id, label] of TOPICS) {
    test(`${label}: nothing is cut, and it passes the accessibility audit`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/#${id}`);
      await expect(sheet(page, id)).toBeVisible();
      const cut = await sheet(page, id).evaluate((el) => {
        const out = el.scrollWidth > el.clientWidth ? ["the sheet scrolls sideways"] : [];
        for (const card of el.querySelectorAll(".card")) {
          const box = card.getBoundingClientRect();
          for (const inner of card.querySelectorAll("*")) {
            if (inner.closest("svg, .sr-only") || !inner.checkVisibility()) continue;
            const r = inner.getBoundingClientRect();
            if (r.right > box.right + 1 || r.bottom > box.bottom + 1) out.push(inner.textContent!.slice(0, 40));
          }
        }
        return out;
      });
      expect(cut).toEqual([]);
      await expectAxeClean(page);
    });
  }

  test("hold the whole record, with nothing more to open", async ({ page }) => {
    await page.goto("/#experience");
    await expect(page.locator("details")).toHaveCount(0);
    await expect(sheet(page, "experience").locator(".card")).toHaveCount(4);
    await expect(sheet(page, "recommendations").locator(".recommendation-card")).toHaveCount(15);
    await expect(sheet(page, "projects").locator(".card-title")).toHaveText(["Mjolnir", "Lupin", "Penny"]);
    await expect(sheet(page, "cases").locator(".card-title")).toHaveText([
      "Quality from zero on a security-critical platform",
      "A memory leak root-caused on a $30M video platform",
    ]);
    const groups = sheet(page, "toolbox").locator(".tools > div");
    expect(await groups.count()).toBeGreaterThan(6);
    // Every tool the tile names is one the toolbox lists.
    const listed = (await groups.locator("dd > span").allTextContents()).map((tool) => tool.replace(" · ", ""));
    for (const tool of await page.locator(".tile-toolbox .tile-body li").allTextContents()) expect(listed).toContain(tool);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the page is whole and the sheets still open", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 2 })).toHaveCount(TOPICS.length);
    await details(page, "Experience").click();
    await expect(sheet(page, "experience")).toBeVisible();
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
    // Every sheet open at once, so its text is measured too.
    await page.evaluate(() =>
      document.querySelectorAll<HTMLElement>(".sheet").forEach((sheet) => {
        sheet.popover = "manual";
        sheet.showPopover();
      }),
    );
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
        if (!t.textContent?.trim() || el.closest(".sr-only, script, style, [aria-hidden='true']")) continue;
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
    // At the right end of the head, beside the reading aids.
    expect(box.x + box.width).toBeGreaterThan(page.viewportSize()!.width - 110);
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
