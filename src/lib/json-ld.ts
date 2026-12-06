import { graph, siteNode, webApplication } from "@/lib/seo-kit";
import { SITE_BRAND, SITE_DESCRIPTION, SITE_URL } from "./site";

/**
 * The schema.org graph of the site, rendered once by the root layout: the anatomy.badcodes.dev
 * WebSite (part of badcodes.dev, authored by its Person; both ids are defined on badcodes.dev) and
 * the WebApplication in it.
 */
export const siteJsonLd = graph(
  siteNode({ url: SITE_URL, name: SITE_BRAND, description: SITE_DESCRIPTION }),
  webApplication({
    url: SITE_URL,
    name: SITE_BRAND,
    description: SITE_DESCRIPTION,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any (web browser)",
  }),
);

/** JSON for a `<script type="application/ld+json">`, with `<` escaped so no value can close the tag. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
