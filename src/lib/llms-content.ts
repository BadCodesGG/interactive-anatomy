import { llmsFullTxt, llmsTxt, ROOT_URL } from "@/lib/seo-kit";
import { HOME_INTRO, HOME_VIEWS } from "@/lib/home-content";
import { SITE_BRAND, SITE_DESCRIPTION, siteUrl } from "@/lib/site";

/** /llms.txt: what the site is and where to read more. */
export function llmsIndex(): string {
  return llmsTxt({
    name: SITE_BRAND,
    summary: SITE_DESCRIPTION,
    details: HOME_INTRO,
    sections: [
      {
        title: "Pages",
        links: [
          ...HOME_VIEWS.map((v) => ({ title: v.title, url: siteUrl(v.href), description: v.text })),
          { title: "Full text", url: siteUrl("/llms-full.txt"), description: "the home page's copy as plain Markdown" },
        ],
      },
      { title: "About the author", links: [{ title: "badcodes.dev", url: ROOT_URL, description: "the other apps by the same author" }] },
    ],
  });
}

/** /llms-full.txt: the home page's copy itself, read from the same source the page renders. */
export function llmsFull(): string {
  return llmsFullTxt({
    name: SITE_BRAND,
    summary: SITE_DESCRIPTION,
    details: HOME_INTRO,
    sections: [
      { title: "Views", entries: HOME_VIEWS.map((v) => ({ title: v.title, url: siteUrl(v.href), body: v.text })) },
    ],
  });
}
