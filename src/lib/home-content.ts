import { bodyPartCount } from "@/data/body";

/** The home page's visible copy. The page and /llms-full.txt both read it from here, so the two never drift. */
export const HOME_EYEBROW = "Anatomy, exploded";
export const HOME_HEADING = "Take a human apart";
export const HOME_INTRO =
  "Two interactive 3D models built from the open Z-Anatomy atlas. Drag a slider to pull the parts away from each other, pick any part to read what it does, and on the body, scrub through a lifetime.";

export const HOME_VIEWS = [
  {
    href: "/brain",
    title: "Brain",
    poster: "/posters/brain.png",
    alt: "The assembled brain model, coloured by region",
    text: "Fifteen regions, from the lobes of the cortex to the hippocampus and brainstem. Pull them apart and read what each one does.",
  },
  {
    href: "/body",
    title: "Body",
    poster: "/posters/body.png",
    alt: "The assembled body model: skeleton with organs inside",
    text: `The skeleton, the organs and the lymphoid tissue in ${bodyPartCount} parts, with an age slider from infant to senior.`,
  },
] as const;
