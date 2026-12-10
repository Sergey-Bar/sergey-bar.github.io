import type { MetadataRoute } from "next";

import routes from "@/content/routes.json";
import { site } from "@/content/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // The export is rebuilt on every deploy, so the build's own date is the page's last change.
  const now = new Date();

  return routes.map((route) => ({
    url: `${site.domain}${route.href}`,
    lastModified: now,
    priority: route.priority,
  }));
}
