/**
 * Animated SVG illustrations — a shelf of their own, deliberately not part
 * of the component catalogue. An illustration is artwork you drop into a
 * page, not an interface element with props, states and keyboard support,
 * and filing these under Motion buried them among scroll effects and page
 * transitions where nobody looking for art would think to search.
 *
 * Adding a set = one entry here + a renderer in components/IllustrationCard.
 */

import { GITHUB } from "@/content/catalogue"

export interface IllustrationScene {
  /** The value passed to the set's own scene prop. */
  id: string
  title: string
  blurb: string
}

export interface IllustrationSet {
  slug: string
  /** Registry item name — what the CLI installs. */
  registryName: string
  /** Named export, used in the usage snippet. */
  component: string
  title: string
  tagline: string
  /** The gap it fills, in the same voice as the component catalogue. */
  why: string
  /** How the set moves, in one line. */
  motion: string
  scenes: IllustrationScene[]
  dependencies: string[]
}

export const ILLUSTRATIONS: IllustrationSet[] = [
  {
    slug: "spring-scenes",
    registryName: "spring-illustration",
    component: "SpringIllustration",
    title: "Spring Scenes",
    tagline: "Six software concepts running on one spring",
    why: "Illustration is sold as assets — flat images, or SVGs with the colours baked in. Both break the moment a product has two themes, so teams either ship art that fights the page in dark mode or buy the set twice. Every tone here is derived from one accent with color-mix, so the same scene renders crimson by default and orange if someone picks orange, keeping its tonal steps either way, and the light theme pulls the mixes back toward the accent so pale tones do not vanish into paper.",
    motion:
      "One spring across all six — stiffness 320, damping 11. It overshoots the target visibly and settles in two decaying bounces, and because these are springs rather than keyframes a scene redirected mid-flight carries its velocity into the new target instead of snapping.",
    scenes: [
      { id: "deploy", title: "Deploy", blurb: "A rocket springs off its platform while the shadow stretches and thins beneath it." },
      { id: "build", title: "Build", blurb: "Three bars arrive in sequence, overshoot their mark and snap back into a stack." },
      { id: "sync", title: "Sync", blurb: "A pulse crosses the link and the receiving node reacts on impact." },
      { id: "secure", title: "Secure", blurb: "The shackle drops into the body and a ring pulses outward once it seats." },
      { id: "analyze", title: "Analyze", blurb: "Columns spring up to their values in turn, the marker landing last." },
      { id: "automate", title: "Automate", blurb: "The loop turns a quarter at a time, overshooting each stop before it settles." },
    ],
    dependencies: ["motion"],
  },
  {
    slug: "empty-scenes",
    registryName: "empty-illustration",
    component: "EmptyIllustration",
    title: "Empty Scenes",
    tagline: "The six states a product has to report back",
    why: "Empty states get one generic drawing and the sentence \u201cNo data\u201d, which is the least useful thing software can say. Nothing exists yet, nothing matched, the network is down, something broke, everything is finished, the page is gone \u2014 six unrelated situations, each needing a different picture and a different next step. These are drawn to be told apart at a glance, and they take the theme accent like the rest of the shelf.",
    motion:
      "Deliberately slower than the rest of the shelf \u2014 stiffness 110, damping 17, mass 1.5, which is close to critically damped. An empty state is shown to someone who expected content and did not get it, so the art drifts and settles rather than bouncing for attention. The thing that moves in each scene is the thing that is wrong: the gap widens in offline, the panel tilts in error, the magnifier wanders in search.",
    scenes: [
      { id: "empty", title: "Nothing yet", blurb: "An item drifts toward a tray that has never held anything." },
      { id: "search", title: "No matches", blurb: "The magnifier wanders the grid and settles over nothing." },
      { id: "offline", title: "Offline", blurb: "A cloud above a link whose gap keeps widening." },
      { id: "error", title: "Something broke", blurb: "A panel tilts under the weight of the crack across it." },
      { id: "done", title: "All done", blurb: "The check settles in and a ring pulses out past it." },
      { id: "missing", title: "Not found", blurb: "A signpost pointing one way, with the arm you wanted gone." },
    ],
    dependencies: ["motion"],
  },
  {
    slug: "flow-scenes",
    registryName: "flow-illustration",
    component: "FlowIllustration",
    title: "Flow Scenes",
    tagline: "Six things that draw themselves",
    why: "The other two sets move objects that already exist. This one has nothing on screen until the stroke arrives, which is the right grammar for anything that happens over time \u2014 a file going up, a trend emerging, a route taken, a name signed. Drawn rather than placed, so the picture reads as a process instead of a diagram of one, and like the rest of the shelf every tone comes from the theme accent.",
    motion:
      "The one thing a spring cannot do. pathLength wants a duration and an ease, not stiffness and damping: a spring would make the tip of a drawing stroke accelerate and overshoot, and nothing is ever drawn that way. So strokes run on an 850ms ease and stagger, while the endpoints that land once a stroke finishes do get a spring \u2014 those are objects arriving, not lines being drawn.",
    scenes: [
      { id: "upload", title: "Upload", blurb: "The arrow draws up off the floor and the head lands last." },
      { id: "connect", title: "Connect", blurb: "Four links draw inward and their nodes pop on arrival." },
      { id: "route", title: "Route", blurb: "A winding path draws out and plants a pin at the end." },
      { id: "chart", title: "Chart", blurb: "A trend draws across the axis, marking its peak as it lands." },
      { id: "branch", title: "Branch", blurb: "A branch leaves the trunk, runs, and merges back in." },
      { id: "signature", title: "Signature", blurb: "A name writes itself along the rule, then the line fills in." },
    ],
    dependencies: ["motion"],
  },
  {
    slug: "stack-scenes",
    registryName: "stack-illustration",
    component: "StackIllustration",
    title: "Stack Scenes",
    tagline: "Six stacks that come apart to show how they are built",
    why: "Every infrastructure page needs a picture of a thing made of layers, and the usual answer is a flat icon that shows the outside only. These open. A database is three discs, a browser is chrome over content, a rack is units in a frame \u2014 and the drawing says so by pulling apart rather than by being labelled. Useful anywhere a page explains architecture rather than a feature.",
    motion:
      "The grammar the other sets do not have: depth. Each stack explodes and closes on one moderately damped spring \u2014 stiffness 240, damping 19 \u2014 because the subject is architecture and should feel engineered rather than playful. Layers are staggered from the bottom up, so the pile reads as resting on something, and closing runs at half the opening delay: a stack falls shut faster than it is taken apart, and a symmetrical delay feels rubbery.",
    scenes: [
      { id: "layers", title: "Layers", blurb: "Three plates separate and settle back into one block." },
      { id: "database", title: "Database", blurb: "The discs of the cylinder pull apart and stack again." },
      { id: "server", title: "Server", blurb: "Rack units slide out of the frame and back into it." },
      { id: "browser", title: "Browser", blurb: "Chrome lifts off the content it was sitting on." },
      { id: "cards", title: "Cards", blurb: "A deck fans open from its base and squares up again." },
      { id: "cloud", title: "Cloud", blurb: "The cloud lifts off the layers that actually run it." },
    ],
    dependencies: ["motion"],
  },
  {
    slug: "field-scenes",
    registryName: "field-illustration",
    component: "FieldIllustration",
    title: "Field Scenes",
    tagline: "Eight shapes made of tiles that answer the cursor",
    why: "Every other set on this shelf runs on a timer and ignores you. These do nothing until the pointer arrives, then every tile within reach pushes away, grows, turns and brightens by how close it is. The shape is sampled into a grid at build time rather than drawn, so the same code renders a bolt, an arrow, a disc or a plain block from one predicate per shape \u2014 and a new shape is one function, not a new drawing.",
    motion:
      "The grammar is reaction, not playback. Each tile runs its own tiny spring toward a target computed from its distance to the pointer, so the field settles raggedly, the way a real surface would, instead of snapping back in unison. State lives in refs and transforms are written straight to the DOM in one animation frame \u2014 several hundred tiles through React state would re-render the whole field on every mouse move. Each field also stops its loop entirely while off screen, because a gallery runs two dozen of them at once.",
    scenes: [
      { id: "bolt", title: "Bolt", blurb: "A lightning bolt that scatters under the cursor and reforms." },
      { id: "arrow", title: "Arrow", blurb: "An arrow whose tiles lean away from wherever you point." },
      { id: "circle", title: "Disc", blurb: "A disc that ripples outward from the pointer and settles." },
      { id: "square", title: "Block", blurb: "A plain grid, which shows the falloff most clearly." },
      { id: "ring", title: "Ring", blurb: "An annulus, so tiles cross an edge on both sides at once." },
      { id: "hex", title: "Hex", blurb: "Six flat sides that the scatter visibly rounds off." },
      { id: "star", title: "Star", blurb: "Thin points that break up first and reform last." },
      { id: "heart", title: "Heart", blurb: "The implicit curve, so the cusp stays clean at any grid step." },
    ],
    dependencies: [],
  },
  {
    slug: "pulse-scenes",
    registryName: "pulse-illustration",
    component: "PulseIllustration",
    title: "Pulse Scenes",
    tagline: "Six states a product sits in rather than arrives at",
    why: "Everything else on this shelf goes somewhere \u2014 a thing springs into place, a line finishes drawing, a stack closes. These never arrive, because waiting, listening, scanning and idling are not events. A spinner that settles is a bug. Useful wherever a product has to say it is still working without claiming progress it cannot measure.",
    motion:
      "The only set with no JavaScript animation at all. A continuous loop wants a keyframe and a duration, not a spring, so every scene here is CSS \u2014 which the compositor runs without touching the main thread, and which the browser pauses by itself for anyone who asks for less motion. Play state and the off-screen gate are a single attribute on the root, so pausing a field costs no re-render. The equalizer's five bars run on five unrelated durations on purpose: one shared duration makes them beat in lockstep, which reads as a loading bar rather than as sound.",
    scenes: [
      { id: "spinner", title: "Spinner", blurb: "An arc chasing its own track, never catching it." },
      { id: "ripple", title: "Ripple", blurb: "Rings leaving a point every six tenths of a second." },
      { id: "radar", title: "Radar", blurb: "A sweep that lights each blip as it passes over it." },
      { id: "equalizer", title: "Equalizer", blurb: "Five bars on five durations, so they never line up." },
      { id: "breathe", title: "Breathe", blurb: "A slow swell with a halo leaving it \u2014 idle, not busy." },
      { id: "typing", title: "Typing", blurb: "Three dots taking turns inside a bubble." },
    ],
    dependencies: [],
  },
  {
    slug: "reel-scenes",
    registryName: "reel-illustration",
    component: "ReelIllustration",
    title: "Reels",
    tagline: "Short films in four acts, not single ideas on a loop",
    why: "Every other set on this shelf is one idea repeating. A reel has a plot: four acts that run in order, hold, and start again, with a progress bar and a caption so it reads as a sequence rather than a fidget. The canvas is 16:10 rather than square for the same reason \u2014 it should look like something you watch. Use one where a page has to explain a process that takes time, instead of a static diagram with numbered circles.",
    motion:
      "The acts are the state; everything on screen springs toward whatever that act asks of it, so the transitions are continuous rather than cuts. The incident reel tweens the chart line itself, which only works because all four of its paths share the same command structure \u2014 change the number of segments and it snaps instead of bending. One exception proves the rule: the verifying ring in the sign-up reel is a CSS keyframe, because waiting is not a transition and a spring would make it arrive somewhere.",
    scenes: [
      { id: "ship", title: "Ship", blurb: "A build moves down the pipeline: commit, build, test, live." },
      { id: "signup", title: "Sign-up", blurb: "A form fills, verifies, and confirms." },
      { id: "incident", title: "Incident", blurb: "A metric spikes, gets investigated, and recovers." },
      { id: "sync", title: "Sync", blurb: "Records cross one by one until both sides match." },
    ],
    dependencies: ["motion"],
  },
  {
    slug: "wave-scenes",
    registryName: "wave-illustration",
    component: "WaveIllustration",
    title: "Wave Scenes",
    tagline: "Lattices that remember where the cursor has been",
    why: "A field answers where the pointer is. A wave answers where it has been. Moving across one of these drops ripples that keep travelling after the cursor has gone, so a quick drag leaves a wake rather than a highlight \u2014 the difference between a spotlight and water. Four lattices because the same physics reads differently through a square grid, an offset one, concentric rings and a bed of bars.",
    motion:
      "Each ripple is a front expanding at a fixed speed, decaying with both age and distance, and up to eight are alive at once and simply add together. A node is disturbed when a front reaches it, not when the cursor is near it, which is why the crest keeps moving outward after the pointer stops. Ripples are thrown by distance travelled rather than on a timer, so a slow drag leaves the same wake as a fast one, just spread over longer. The loop stops the moment the last ripple dies and everything settles.",
    scenes: [
      { id: "pond", title: "Pond", blurb: "A square grid of dots \u2014 the plainest reading of the physics." },
      { id: "weave", title: "Weave", blurb: "Offset rows, so a front curves instead of stepping." },
      { id: "rings", title: "Rings", blurb: "Concentric lattice, where a centred ripple moves as one band." },
      { id: "bars", title: "Bars", blurb: "A bed of pins the wave travels through end to end." },
    ],
    dependencies: [],
  },
]

export const illustrationCommand = (s: IllustrationSet) =>
  `npx shadcn@latest add ${GITHUB}/${s.registryName}`

export const illustrationBySlug = (slug: string) =>
  ILLUSTRATIONS.find((i) => i.slug === slug)
