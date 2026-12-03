import type { MetadataRoute } from "next";
import { PAGE_PATHS, siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGE_PATHS.map((path) => ({ url: siteUrl(path) }));
}
