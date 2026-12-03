import { SITE_AUTHOR, SITE_BRAND, SITE_DESCRIPTION, SITE_URL } from "./site";

/** The schema.org description of the site, rendered once by the root layout. */
export const siteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_BRAND,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  author: { "@type": "Organization", ...SITE_AUTHOR },
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any (web browser)",
} as const;

/** JSON for a `<script type="application/ld+json">`, with `<` escaped so no value can close the tag. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
