/**
 * Page backgrounds. A shelf of their own because a background is not a
 * component you place in a layout - it is the surface everything else sits
 * on, with its own constraints: it covers every pixel, sits under every
 * other element, and must never cost a frame.
 *
 * Adding one = an entry here + a variant in components/ui/backdrop.
 */

import { GITHUB } from "@/content/catalogue"

export interface BackgroundEntry {
  slug: string
  /** Registry item name - what the CLI installs. */
  registryName: string
  /** Named export, used in the usage snippet. */
  component: string
  /** The value passed to the component's variant prop. */
  variant: string
  title: string
  tagline: string
  /** The gap it fills, in the same voice as the rest of the catalogue. */
  why: string
  /** How it is built, and why that way. */
  technique: string
  /** Canvas-based and cursor-reactive, rather than layered gradients. */
  live?: boolean
  dependencies: string[]
}

const COMMON = {
  registryName: "backdrop",
  component: "Backdrop",
  dependencies: [] as string[],
}

const LIVE = {
  registryName: "live-backdrop",
  component: "LiveBackdrop",
  live: true,
  dependencies: [] as string[],
}

export const BACKGROUNDS: BackgroundEntry[] = [
  {
    ...COMMON,
    slug: "aurora",
    variant: "aurora",
    title: "Aurora",
    tagline: "Three ribbons drifting on unrelated periods",
    why: "The default hero background, and the one most often done badly — usually with a blur filter over the whole viewport, which is among the most expensive things a page can ask a browser for and which pins a laptop fan on a marketing page.",
    technique:
      "Three radial gradients with very wide stops, moved by transform only. The softness that blur would give comes from the gradient's own falloff instead, at none of the cost. Periods are 26, 31 and 23 seconds precisely because they do not divide into each other, so the composition never visibly repeats.",
  },
  {
    ...COMMON,
    slug: "mesh",
    variant: "mesh",
    title: "Mesh",
    tagline: "Four corners breathing, almost imperceptibly",
    why: "For pages that need colour without movement competing for attention — documentation, dashboards, anything you read rather than scroll past. It is the quietest background here by design.",
    technique:
      "One gradient anchored off each corner, on 29 to 41 second cycles. Slow enough that nobody catches it moving, present enough that the page is not flat.",
  },
  {
    ...COMMON,
    slug: "rays",
    variant: "rays",
    title: "Rays",
    tagline: "A conic sweep turning once every two minutes",
    why: "Volumetric light without a canvas or a shader. The usual version of this is a WebGL fragment shader that costs a frame loop forever; this is one gradient and one rotation.",
    technique:
      "A repeating conic gradient rotated very slowly, with a radial mask doing the real work: without it the rays converge into a hard star at the centre, which is the tell of every bad version of this effect. A second counter-rotating layer at lower opacity keeps it from reading as a single turning wheel.",
  },
  {
    ...COMMON,
    slug: "grid",
    variant: "grid",
    title: "Grid",
    tagline: "Ruled lines with a glow falling through them",
    why: "The developer-product background. Every technical landing page wants one, and the static version is a two-line CSS trick — the part worth shipping is the mask and the pass of light, which is what stops it looking like a spreadsheet.",
    technique:
      "Two linear gradients make the rules, an elliptical mask fades them out before they reach any edge, and a separate band translates down through them on a fourteen second cycle. The lines themselves never animate, so the browser paints that layer once.",
  },
  {
    ...COMMON,
    slug: "dots",
    variant: "dots",
    title: "Dots",
    tagline: "A matrix with a light wandering across it",
    why: "Quieter than a grid and less literal than aurora. Works under dense content because the pattern is regular — the eye stops seeing it within a second, which is exactly what a background should do.",
    technique:
      "A tiled radial gradient for the matrix, which paints once and never moves, plus a single soft light drifting over it on a twenty four second path. All the motion is in one layer.",
  },
  {
    ...COMMON,
    slug: "beams",
    variant: "beams",
    title: "Beams",
    tagline: "Light falling diagonally across the page",
    why: "Directional, so it gives a page a sense of where its light is coming from. Sits well behind a hero where the content is left-aligned and the right side would otherwise be empty.",
    technique:
      "Three skewed gradient bars sliding at different rates. The rotation lives in the base rule, so each keyframe restates it — otherwise the beams snap upright the instant the animation takes over, which is the sort of bug that only shows up once.",
  },
  {
    ...LIVE,
    slug: "tiles",
    variant: "tiles",
    title: "Tiles",
    tagline: "A dense grid that opens around the cursor",
    why: "The loud one. Where the gradient backgrounds sit behind a page and stay out of the way, this is the page's surface and it answers you \u2014 thousands of squares growing, brightening and clearing a space wherever the pointer goes.",
    technique:
      "Canvas, not DOM, and that is the whole design. At a pitch worth looking at this is a few thousand cells; as elements that is a few thousand style writes a frame, which is exactly what made an earlier SVG version crawl. On a canvas it is one element, one paint and a fillRect per cell, so the grid can be dense enough to read as a texture rather than a sprinkle.",
  },
  {
    ...LIVE,
    slug: "halftone",
    variant: "halftone",
    title: "Halftone",
    tagline: "Print dots that swell where you point",
    why: "Borrowed from newsprint, where tone is carried by dot size rather than by ink density. It gives a page a physical, printed quality that a gradient cannot, and the cursor reads as pressure on the plate.",
    technique:
      "One arc per cell, radius driven by cursor distance, on the same canvas loop as the others. A slow ambient term keeps the field from being perfectly flat when nobody is pointing at it.",
  },
  {
    ...LIVE,
    slug: "contours",
    variant: "contours",
    title: "Contours",
    tagline: "A map that rises into a peak under the cursor",
    why: "Topographic rather than luminous. The cursor does not light this background, it deforms it \u2014 the lines bend around a summit that follows you, which reads as terrain instead of a spotlight.",
    technique:
      "Horizontal polylines sampled every seven pixels, each vertex displaced upward by the energy at that point. Because every line reads the same field, they bend together and the result looks like a contour map rather than a stack of unrelated waves.",
  },
  {
    ...LIVE,
    slug: "ripple",
    variant: "ripple",
    title: "Ripple",
    tagline: "A wake left across the whole page",
    why: "The only background here that remembers where you have been. Moving across it drops fronts that keep travelling after the pointer has gone, so a page scrolled through quickly is left visibly disturbed.",
    technique:
      "Up to ten expanding fronts alive at once, each decaying with age, summed per cell. Ripples are thrown by distance travelled rather than on a timer, so a slow drag leaves the same wake as a fast one rather than piling them in one spot.",
  },
]

export const backgroundCommand = (b: BackgroundEntry) =>
  `npx shadcn@latest add ${GITHUB}/${b.registryName}`

export const backgroundBySlug = (slug: string) =>
  BACKGROUNDS.find((b) => b.slug === slug)
