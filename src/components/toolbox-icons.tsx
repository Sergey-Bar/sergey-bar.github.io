/**
 * One glyph per toolbox group, drawn for this page on the topic icons' grid
 * (24px, round 1.75px strokes), each a single path. They say what the group is
 * for, not whose tools are in it: a loop that ends in a tick for automation, a
 * pipeline that ends in a gate for CI/CD, a lens with a tick for quality.
 */
const GLYPHS: Record<string, string> = {
  automation: "M20 12a8 8 0 1 1-2.34-5.66M18 2.5v4h-4m-5.5 5.7 2.4 2.4 4.6-5",
  languages:
    "M8 4C6 4 5 5 5 7v2.5C5 10.9 4.2 12 3 12c1.2 0 2 1.1 2 2.5V17c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2.5c0 1.4.8 2.5 2 2.5-1.2 0-2 1.1-2 2.5V17c0 2-1 3-3 3M13.5 9l-3 6",
  ai: "M5 4H3v16h2M19 4h2v16h-2M12 7c.5 3.2 1.8 4.5 5 5-3.2.5-4.5 1.8-5 5-.5-3.2-1.8-4.5-5-5 3.2-.5 4.5-1.8 5-5Z",
  api: "M3 8a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 8h11m-3-3 3 3-3 3M17 16a2 2 0 1 0 4 0a2 2 0 1 0-4 0M17 16H6m3-3-3 3 3 3",
  cicd: "M2 12a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M7 12h2m0 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M14 12h2m3-3 3 3-3 3-3-3Z",
  performance: "M3 16a9 9 0 0 1 18 0M12 16l4.5-6M12 7v2.2M5.6 9.6l1.5 1.5M11 16a1 1 0 1 0 2 0a1 1 0 1 0-2 0",
  systems:
    "M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM3 8.5h18M7 12.5l2.5 2-2.5 2M12 16.5h4",
  network:
    "M9.5 12a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M10.5 4a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M12 5.5v4M3.5 19a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M17.5 19a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M10.2 13.8 6.1 17.9M13.8 13.8l4.1 4.1",
  video:
    "M3 8V6a2 2 0 0 1 2-2h2M17 4h2a2 2 0 0 1 2 2v2M21 16v2a2 2 0 0 1-2 2h-2M7 20H5a2 2 0 0 1-2-2v-2M10 9v6l5-3Z",
  quality: "M4 10.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0M15.2 15.2l5.3 5.3M7.8 10.7l2 2 3.6-4",
  delivery: "M4 4h4v14H4zM10 4h4v8h-4zM16 4h4v11h-4z",
  support:
    "M9 7h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2ZM10 4v3M14 4v3M10 17v3M14 17v3M4 10h3M4 14h3M17 10h3M17 14h3M11 11h2v2h-2z",
};

/** The group's glyph in its tile; a group without one simply has no tile. */
export function ToolboxIcon({ id }: { id: string }) {
  const d = GLYPHS[id];
  if (!d) return null;
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-surface-2 text-accent-ink">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d={d} />
      </svg>
    </span>
  );
}
