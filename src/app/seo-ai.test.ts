import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as indexNowKey } from "@/app/indexnow/[key]/route";
import Layout from "@/app/layout";
import Page from "@/app/page";
import robots from "@/app/robots";
import { HOME_HEADING, HOME_INTRO, HOME_VIEWS } from "@/lib/home-content";
import { siteJsonLd } from "@/lib/json-ld";
import { llmsFull, llmsIndex } from "@/lib/llms-content";
import { AI_CRAWLERS } from "@/lib/seo-kit";
import { SITE_URL } from "@/lib/site";
// next.config.ts sits outside src, so the @/ alias cannot reach it.
import nextConfig from "../../next.config";

// next/font only works inside Next's compiler; the layout's markup does not need it.
vi.mock("next/font/google", () => ({ Cormorant_Garamond: () => ({ variable: "" }), EB_Garamond: () => ({ variable: "" }) }));

const appDir = path.dirname(fileURLToPath(import.meta.url));
const homeHtml = renderToStaticMarkup(createElement(Page));

/** Markup to plain text: tags dropped, the entities React writes decoded, whitespace collapsed. */
const text = (markup: string) =>
  markup
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");

describe("edge 1: the home page", () => {
  it("renders exactly one h1 in the server HTML", () => {
    expect(homeHtml.match(/<h1[\s>]/g) ?? []).toHaveLength(1);
    expect(homeHtml).toContain(HOME_HEADING);
  });
});

describe("edge 2: robots", () => {
  it("allows all 11 AI crawlers and keeps the IndexNow rewrite target closed in every group", () => {
    expect(AI_CRAWLERS).toHaveLength(11);
    const r = robots();
    const rules = [r.rules].flat();
    expect(rules.map((g) => g.userAgent)).toEqual(["*", ...AI_CRAWLERS]);
    for (const g of rules) {
      expect(g.allow).toBe("/");
      expect(g.disallow).toEqual(["/indexnow/"]);
    }
    expect(r.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});

describe("edge 3: llms files", () => {
  it("llms-full.txt carries the home page's visible text, from the same source", () => {
    const full = llmsFull();
    expect(full.startsWith("# Anatomy, exploded\n\n> ")).toBe(true);
    expect(full).toContain(HOME_INTRO);
    const visible = text(homeHtml);
    for (const v of HOME_VIEWS) {
      expect(full).toContain(v.text);
      expect(visible).toContain(v.text);
    }
    expect(full).not.toContain("—");
  });

  it("llms.txt links the site's pages and the full text on the production host", () => {
    const index = llmsIndex();
    expect(index.startsWith("# Anatomy, exploded\n\n> ")).toBe(true);
    for (const p of ["/brain", "/body", "/llms-full.txt"]) expect(index).toContain(`(${SITE_URL}${p})`);
    expect(index).not.toContain("—");
  });
});

describe("edge 4: the JSON-LD graph", () => {
  const nodes = (siteJsonLd as unknown as { "@graph": Record<string, unknown>[] })["@graph"];
  const site = nodes?.find((n) => n["@type"] === "WebSite");
  const app = nodes?.find((n) => n["@type"] === "WebApplication");

  it("the WebSite is part of badcodes.dev and authored by its Person", () => {
    expect(site?.isPartOf).toEqual({ "@id": "https://badcodes.dev/#website" });
    expect(site?.author).toEqual({ "@id": "https://badcodes.dev/#person" });
  });

  it("keeps the WebApplication, inside that site and authored by the same Person", () => {
    expect(app?.isPartOf).toEqual({ "@id": `${SITE_URL}/#website` });
    expect(app?.author).toEqual({ "@id": "https://badcodes.dev/#person" });
    expect(app?.applicationCategory).toBe("EducationalApplication");
  });
});

describe("badcodes.dev footer link", () => {
  it("points at the root site", () => {
    const html = renderToStaticMarkup(createElement(Layout, null, null));
    expect(html).toMatch(/<a [^>]*href="https:\/\/badcodes\.dev"[^>]*>Part of badcodes\.dev<\/a>/);
  });
});

describe("edge 5: the IndexNow key route", () => {
  const KEY = "0123456789abcdef0123456789abcdef";
  const ctx = (key: string) => ({ params: Promise.resolve({ key }) });
  const req = new Request("http://localhost/");
  afterEach(() => vi.unstubAllEnvs());

  it("serves the key for the right key only", async () => {
    vi.stubEnv("INDEXNOW_KEY", KEY);
    expect((await indexNowKey(req, ctx("not-the-key-at-all"))).status).toBe(404);
    const ok = await indexNowKey(req, ctx(KEY));
    expect(ok.status).toBe(200);
    expect(await ok.text()).toBe(KEY);
  });

  it("404s while INDEXNOW_KEY is unset or empty", async () => {
    vi.stubEnv("INDEXNOW_KEY", "");
    expect((await indexNowKey(req, ctx(KEY))).status).toBe(404);
    expect((await indexNowKey(req, ctx(""))).status).toBe(404);
  });

  it("is reached by a rewrite from /<key>.txt, while /llms-full.txt keeps its own route", async () => {
    expect(await nextConfig.rewrites?.()).toEqual([
      { source: "/:key([A-Za-z0-9-]{8,128}).txt", destination: "/indexnow/:key" },
    ]);
    // A plain rewrites array runs after the filesystem, so a static route with the same URL wins.
    expect(existsSync(path.join(appDir, "llms-full.txt", "route.ts"))).toBe(true);
    expect(existsSync(path.join(appDir, "llms.txt", "route.ts"))).toBe(true);
  });
});
