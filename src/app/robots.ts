import type { MetadataRoute } from "next";

import { site } from "@/content/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    // Crawlers read only this host-root robots.txt, so project sites served under this host list their sitemaps here.
    sitemap: [`${site.domain}/sitemap.xml`, `${site.domain}/Penny/sitemap.xml`],
    host: site.domain,
  };
}
