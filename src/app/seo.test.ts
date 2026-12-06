import { readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { serializeJsonLd, siteJsonLd } from "@/lib/json-ld";
import { PAGE_PATHS, SITE_DESCRIPTION, SITE_URL } from "@/lib/site";
import robots from "./robots";
import sitemap from "./sitemap";

const appDir = path.dirname(fileURLToPath(import.meta.url));

/** Every route with a page.tsx under src/app, as a URL path. A route group, `(name)`, adds no segment. */
function pageRoutes(dir = appDir, prefix = ""): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) {
      const segment = /^\(.*\)$/.test(entry.name) ? "" : `/${entry.name}`;
      return pageRoutes(path.join(dir, entry.name), `${prefix}${segment}`);
    }
    return entry.name === "page.tsx" ? [prefix || "/"] : [];
  });
}

describe("sitemap", () => {
  const urls = sitemap().map((e) => e.url);

  it("lists every page route under src/app, and nothing else", () => {
    expect([...PAGE_PATHS].sort()).toEqual(pageRoutes().sort());
    expect(urls).toHaveLength(PAGE_PATHS.length);
  });

  it("every URL is absolute on the production domain", () => {
    expect(urls).toContain(SITE_URL);
    expect(urls).toContain(`${SITE_URL}/brain`);
    expect(urls).toContain(`${SITE_URL}/body`);
    for (const url of urls) expect(new URL(url).origin).toBe(SITE_URL);
  });
});

describe("robots", () => {
  it("allows everything except the IndexNow target and points at the sitemap", () => {
    const r = robots();
    expect([r.rules].flat()[0]).toEqual({ userAgent: "*", allow: "/", disallow: ["/indexnow/"] });
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});

describe("JSON-LD", () => {
  const nodes = (siteJsonLd as unknown as { "@graph": Record<string, unknown>[] })["@graph"];

  it("describes the site as a WebApplication with the required fields", () => {
    expect(nodes.find((n) => n["@type"] === "WebApplication")).toMatchObject({
      "@type": "WebApplication",
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      name: "Anatomy, exploded",
      author: { "@id": "https://badcodes.dev/#person" },
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any (web browser)",
    });
    expect(siteJsonLd["@context"]).toBe("https://schema.org");
  });

  it("serialises with < escaped, so a value cannot close the script tag", () => {
    const out = serializeJsonLd({ x: "</script><script>" });
    expect(out).not.toContain("<");
    expect(JSON.parse(out)).toEqual({ x: "</script><script>" });
    expect(JSON.parse(serializeJsonLd(siteJsonLd))).toEqual(siteJsonLd);
  });
});
