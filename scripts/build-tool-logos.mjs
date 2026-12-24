#!/usr/bin/env node
/**
 * Builds the toolbox's brand marks: one sprite the page fetches once
 * (`public/tool-logos.svg`) and the table that says which tag gets which mark
 * (`src/content/tool-logos.ts`). Run it by hand after the toolbox changes:
 *
 *   npm run logos
 *
 * The marks come from two packages, both dev-only: simple-icons (CC0) first,
 * and devicon (MIT) for the brands simple-icons had to drop. What neither has
 * is kept in the repository:
 *
 *   scripts/tool-logos/   one-colour marks that join the sprite ("file"):
 *                         kiro, kilocode, hermesagent, antigravity from
 *                         @lobehub/icons-static-svg 1.107.0 (MIT); oracle,
 *                         windows, microsoftoffice from the simple-icons set
 *                         as Iconify carries it (@iconify-json/simple-icons
 *                         1.2.107, CC0).
 *   public/tool-logos/    marks in their makers' own colours, served as
 *                         images ("img"), each taken from the maker's site:
 *                         maestro.dev, ranorex.com, soapui.org,
 *                         genymotion.com, onvif.org, tiger-technology.com,
 *                         resources.jetbrains.com (dotMemory, dotTrace),
 *                         learn.microsoft.com/sysinternals; monday from
 *                         @iconify-json/logos 1.2.21 (CC0).
 *
 * Every tool is named here on purpose: matching by title alone hands "Hermes"
 * the parcel company's mark. A tool with no entry simply shows no mark.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as simpleIcons from "simple-icons";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Toolbox label → [source, name in that source, colour where the source does not give one]. */
const MARKS = {
  Playwright: ["devicon", "playwright"],
  "Playwright CLI": ["devicon", "playwright"],
  "Playwright MCP": ["devicon", "playwright"],
  pytest: ["si", "pytest"],
  Stryker: ["si", "stryker"],
  Appium: ["si", "appium"],
  Maestro: ["img", "maestro.svg"],
  Ranorex: ["img", "ranorex.png"],
  SoapUI: ["img", "soapui.svg"],
  TypeScript: ["si", "typescript"],
  JavaScript: ["si", "javascript"],
  Python: ["si", "python"],
  Java: ["devicon", "java"],
  Bash: ["si", "gnubash"],
  PowerShell: ["devicon", "powershell"],
  "Node.js": ["si", "nodedotjs"],
  HTML: ["si", "html5"],
  CSS: ["si", "css"],
  MCP: ["si", "modelcontextprotocol"],
  Ollama: ["si", "ollama"],
  "Claude Code": ["si", "claudecode"],
  Codex: ["devicon", "codex"],
  OpenCode: ["si", "opencode"],
  Kiro: ["file", "kiro", "#9046ff"],
  "Kilo Code": ["file", "kilocode"],
  Hermes: ["file", "hermesagent"],
  "Google Antigravity": ["file", "antigravity"],
  GraphQL: ["si", "graphql"],
  Postman: ["si", "postman"],
  Bruno: ["si", "bruno"],
  Swagger: ["si", "swagger"],
  RabbitMQ: ["si", "rabbitmq"],
  PostgreSQL: ["si", "postgresql"],
  Oracle: ["file", "oracle", "#f80000"],
  DBeaver: ["si", "dbeaver"],
  JSON: ["si", "json"],
  XML: ["si", "xml"],
  "GitHub Actions": ["si", "githubactions"],
  Jenkins: ["si", "jenkins"],
  Git: ["si", "git"],
  Docker: ["si", "docker"],
  Kubernetes: ["si", "kubernetes"],
  AWS: ["devicon", "amazonwebservices"],
  Azure: ["devicon", "azure"],
  GCP: ["si", "googlecloud"],
  "Visual Studio Code": ["devicon", "vscode"],
  "IntelliJ IDEA": ["si", "intellijidea"],
  k6: ["si", "k6"],
  dotMemory: ["img", "dotmemory.svg"],
  dotTrace: ["img", "dottrace.svg"],
  "Process Explorer": ["img", "sysinternals.png"],
  "Windows Performance Monitor": ["file", "windows", "#0078d4"],
  "Chrome DevTools": ["si", "googlechrome"],
  Sentry: ["si", "sentry"],
  Linux: ["si", "linux"],
  "Windows Server": ["file", "windows", "#0078d4"],
  "Windows Services": ["file", "windows", "#0078d4"],
  "Windows Registry": ["file", "windows", "#0078d4"],
  "Windows Event Viewer": ["file", "windows", "#0078d4"],
  "Hyper-V": ["devicon", "hyperv"],
  Android: ["si", "android"],
  iOS: ["si", "ios"],
  "Android Studio": ["si", "androidstudio"],
  Genymotion: ["img", "genymotion.png"],
  "Tiger Bridge": ["img", "tiger.png"],
  ONVIF: ["img", "onvif.png"],
  Wireshark: ["si", "wireshark"],
  FFmpeg: ["si", "ffmpeg"],
  ffprobe: ["si", "ffmpeg"],
  VLC: ["si", "vlcmediaplayer"],
  Jira: ["si", "jira"],
  "Azure DevOps": ["devicon", "azuredevops"],
  TestRail: ["si", "testrail"],
  Confluence: ["si", "confluence"],
  SonarQube: ["si", "sonarqubeserver"],
  Figma: ["si", "figma"],
  Trello: ["si", "trello"],
  Monday: ["img", "monday.svg"],
  Office: ["file", "microsoftoffice", "#d83b01"],
  Make: ["si", "make"],
};

const bySlug = new Map(
  Object.values(simpleIcons)
    .filter((icon) => icon && icon.slug)
    .map((icon) => [icon.slug, icon]),
);
const devicons = JSON.parse(readFileSync(join(root, "node_modules/devicon/devicon.json"), "utf8"));

/** A brand colour too dark to read on the dark ground is left out: the mark takes the text's. */
function readable(hex) {
  const full = hex.replace("#", "").replace(/^(.)(.)(.)$/, "$1$1$2$2$3$3");
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(full.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.1 ? `#${full.toLowerCase()}` : null;
}

/** One colour, ours to set: the file's own fills, gradients, titles and wrappers go. */
function fromFile(path, hex) {
  const svg = readFileSync(join(root, path), "utf8");
  const open = svg.match(/<svg[^>]*>/)[0];
  const body = svg
    .replace(/<defs>[\s\S]*?<\/defs>|<title>[\s\S]*?<\/title>/g, "")
    .replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, "")
    .replace(/\s(?:fill|style|class|xml:space)="[^"]*"/g, "")
    .replace(/>\s+</g, "><")
    .trim();
  return {
    viewBox: open.match(/viewBox="([^"]+)"/)[1],
    // A rule set on the file's root holds for every path in it, so it moves to the symbol.
    rule: /fill-rule="evenodd"/.test(open) ? ' fill-rule="evenodd"' : "",
    body,
    color: hex ? readable(hex) : null,
  };
}

function mark([source, name, hex]) {
  if (source === "si") {
    const icon = bySlug.get(name);
    if (!icon) throw new Error(`simple-icons has no "${name}"`);
    return { viewBox: "0 0 24 24", rule: "", body: `<path d="${icon.path}"/>`, color: readable(icon.hex) };
  }
  if (source === "file") return fromFile(`scripts/tool-logos/${name}.svg`, hex);
  const entry = devicons.find((icon) => icon.name === name);
  if (!entry) throw new Error(`devicon has no "${name}"`);
  const version = entry.versions.svg.includes("plain") ? "plain" : "original";
  return fromFile(`node_modules/devicon/icons/${name}/${name}-${version}.svg`, entry.color);
}

const toolbox = readFileSync(join(root, "src/content/toolbox.ts"), "utf8");
const symbols = new Map();
const table = {};
for (const [label, ref] of Object.entries(MARKS)) {
  // A tool taken off the toolbox keeps its entry here, so putting it back brings its mark back.
  if (!toolbox.includes(`"${label}"`)) continue;
  const id = ref[1];
  if (ref[0] === "img") {
    if (!existsSync(join(root, "public/tool-logos", id))) throw new Error(`public/tool-logos/${id} is missing`);
    table[label] = [id];
    continue;
  }
  if (!symbols.has(id)) symbols.set(id, mark(ref));
  const { color } = symbols.get(id);
  table[label] = color ? [id, color] : [id];
}

writeFileSync(
  join(root, "public/tool-logos.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg">${[...symbols]
    .map(
      ([id, { viewBox, rule, body }]) =>
        `<symbol id="${id}" viewBox="${viewBox}" fill="currentColor"${rule}>${body}</symbol>`,
    )
    .join("")}</svg>\n`,
);
writeFileSync(
  join(root, "src/content/tool-logos.ts"),
  `/**
 * Which toolbox tag carries which brand mark: a name with an extension is an
 * image in public/tool-logos/, any other a symbol in the sprite
 * (public/tool-logos.svg), with the brand's own colour where it reads on both
 * grounds. Written by scripts/build-tool-logos.mjs; do not edit by hand.
 */
export const toolLogos: Record<string, readonly [mark: string, color?: string]> = ${JSON.stringify(table, null, 2)};
`,
);
console.log(`tool logos: ${symbols.size} marks in the sprite, ${Object.keys(table).length} tags marked`);
