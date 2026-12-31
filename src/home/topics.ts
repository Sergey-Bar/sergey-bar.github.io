/**
 * The page's topics, in reading order: each is a tile on the page, a sheet over
 * it and an address (`/#projects`).
 */

export type TopicId = "experience" | "github" | "cases" | "projects" | "recommendations" | "toolbox" | "about";

export type Topic = {
  id: TopicId;
  label: string;
  /** Older anchors that still land here. */
  hashes?: readonly string[];
};

export const topics: readonly Topic[] = [
  { id: "experience", label: "Experience" },
  { id: "github", label: "GitHub" },
  { id: "cases", label: "Case studies", hashes: ["case-studies", "work"] },
  { id: "projects", label: "Projects" },
  { id: "recommendations", label: "Recommendations" },
  { id: "toolbox", label: "Toolbox" },
  { id: "about", label: "About me", hashes: ["profile"] },
];

export const topicById = Object.fromEntries(topics.map((t) => [t.id, t])) as Record<TopicId, Topic>;

/** An address such as `#projects`, or an older one such as `#work`, as its topic. */
export function topicForHash(hash: string): TopicId | null {
  const key = hash.replace(/^#/, "").toLowerCase();
  return topics.find((t) => t.id === key || t.hashes?.includes(key))?.id ?? null;
}
