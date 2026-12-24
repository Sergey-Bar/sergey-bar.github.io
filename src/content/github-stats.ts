// GENERATED FILE: do not edit.
// Source: https://api.github.com (public REST API, user Sergey-Bar) and the profile's public contribution calendar
// Refresh: npm run stats:sync    Regenerated on every build, not drift-locked,
// because the numbers move continuously.

export const githubStats = {
  "user": "Sergey-Bar",
  "commitsLastYear": 2270,
  "pullsOpened": 993,
  "pullsOwn": 788,
  "issuesOpened": 536,
  "issuesOwn": 489,
  "mergedUpstream": 18,
  "upstreamProjects": [
    "koala73/worldmonitor",
    "microsoft/vscode-cpptools",
    "microsoft/vscode-js-debug",
    "microsoft/vscode-cmake-tools",
    "huggingface/accelerate",
    "pydantic/pydantic",
    "yamadashy/repomix",
    "langflow-ai/langflow",
    "neomjs/neo",
    "squidfunk/mkdocs-material",
    "langbot-app/LangBot",
    "Misakago/langcore-live2d-studio",
    "FootprintAI/Containarium",
    "elixpo/falera",
    "daniel-b92/bruno-vs-code-extension"
  ],
  "mergedPulls": [
    {
      "repo": "microsoft/vscode-cpptools",
      "number": 14936,
      "title": "docs: point the cpp.hint link at Extension/bin",
      "mergedAt": "2026-12-24"
    },
    {
      "repo": "huggingface/accelerate",
      "number": 4652,
      "title": "docs: point the GradientAccumulationPlugin link at the page that documents it",
      "mergedAt": "2026-12-22"
    },
    {
      "repo": "koala73/worldmonitor",
      "number": 12694,
      "title": "fix(country-brief): name all sanctions authorities in count wording",
      "mergedAt": "2026-12-19"
    },
    {
      "repo": "koala73/worldmonitor",
      "number": 12693,
      "title": "fix(vector-db): settle IndexedDB transactions on abort",
      "mergedAt": "2026-12-19"
    },
    {
      "repo": "daniel-b92/bruno-vs-code-extension",
      "number": 542,
      "title": "fix: accept empty and trailing-comma vars:secret blocks",
      "mergedAt": "2026-12-17"
    },
    {
      "repo": "microsoft/vscode-cmake-tools",
      "number": 5223,
      "title": "docs: fix the issue link scheme in the changelog",
      "mergedAt": "2026-12-17"
    },
    {
      "repo": "microsoft/vscode-js-debug",
      "number": 2512,
      "title": "docs: point the CDP sharing link at EXTENSION_AUTHORS.md",
      "mergedAt": "2026-12-17"
    },
    {
      "repo": "pydantic/pydantic",
      "number": 14562,
      "title": "Drop the settings-sources fragment that does not exist in migration guide",
      "mergedAt": "2026-12-17"
    },
    {
      "repo": "langflow-ai/langflow",
      "number": 17075,
      "title": "docs: point the Entra revocation link at the heading that exists",
      "mergedAt": "2026-12-16"
    },
    {
      "repo": "yamadashy/repomix",
      "number": 2128,
      "title": "docs(fr): use the sandbox slug VitePress generates",
      "mergedAt": "2026-12-16"
    },
    {
      "repo": "langbot-app/LangBot",
      "number": 3575,
      "title": "docs(plugin): fix cross-page anchors that drifted from their headings",
      "mergedAt": "2026-12-15"
    },
    {
      "repo": "neomjs/neo",
      "number": 24318,
      "title": "docs(kimi-code): point the hook example at the canonical Brain file",
      "mergedAt": "2026-12-15"
    },
    {
      "repo": "squidfunk/mkdocs-material",
      "number": 8626,
      "title": "docs: drop a reference definition for a page that no longer exists",
      "mergedAt": "2026-12-15"
    },
    {
      "repo": "squidfunk/mkdocs-material",
      "number": 8625,
      "title": "docs: point the blog post image at the file that exists",
      "mergedAt": "2026-12-15"
    },
    {
      "repo": "FootprintAI/Containarium",
      "number": 4276,
      "title": "test(agent-run): cover the platform-MCP seed in the set -e regression",
      "mergedAt": "2026-12-13"
    },
    {
      "repo": "neomjs/neo",
      "number": 24258,
      "title": "test(component): read one Slider preview snapshot per frame",
      "mergedAt": "2026-12-13"
    },
    {
      "repo": "elixpo/falera",
      "number": 244,
      "title": "tests: cover WIFI_NETWORKS edge cases",
      "mergedAt": "2026-12-12"
    },
    {
      "repo": "Misakago/langcore-live2d-studio",
      "number": 161,
      "title": "docs: add Japanese CONTRIBUTING section",
      "mergedAt": "2026-12-12"
    }
  ],
  "ownRepos": 11,
  "stars": 36,
  "languages": [
    {
      "name": "TypeScript",
      "share": 67.2
    },
    {
      "name": "Go",
      "share": 18.6
    },
    {
      "name": "JavaScript",
      "share": 10
    },
    {
      "name": "Python",
      "share": 1.5
    },
    {
      "name": "Other",
      "share": 2.7
    }
  ],
  "activity": {
    "from": "2025-12-21",
    "to": "2026-12-24",
    "weeks": 53,
    "top": -5,
    "contributions": 9272,
    "activeDays": 165,
    "busiest": {
      "date": "2026-12-23",
      "count": 401
    },
    "current": {
      "days": 61,
      "from": "2026-10-25",
      "to": "2026-12-24"
    },
    "longest": {
      "days": 61,
      "from": "2026-10-25",
      "to": "2026-12-24"
    }
  },
  "windowStart": "2025-12-24",
  "measuredAt": "2026-12-24T12:13:34.517Z",
  "stale": false
} as const;

export type GithubStats = typeof githubStats;
