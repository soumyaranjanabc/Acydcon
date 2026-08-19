# DECISIONS.md — Part 2: The Premium Home Page

Product: Loupe — a real-time infrastructure monitoring dashboard for small
engineering teams (invented for this exercise; the pitch is believable but the
company doesn't exist).

## 1. Why this design direction over the obvious alternative I rejected?

The obvious default for a monitoring/dev-tool landing page is a dark background
with a single neon accent and a static hero screenshot. I rejected the static
screenshot because the product's entire pitch is "live, not lagged" — a frozen
PNG of a dashboard undercuts that claim on sight. Instead the hero itself is a
small cluster of glass telemetry cards streaming simulated numbers (clearly
labeled "demo"), so the UI performs the pitch instead of a headline asserting
it. Glassmorphism was chosen deliberately, not just because it was requested:
translucent panels floating over a moving gradient mesh read as "instruments
layered over live signal," which is exactly what the product does.

## 2. One trade-off made under the time limit, and what I'd do with a real week

The trace/waterfall visualization in the product-showcase section uses a fixed,
hand-authored set of spans rather than a generated or randomized trace shape.
It reads correctly on first load but doesn't demonstrate variety across
visits. With a real week I'd generate a handful of realistic trace shapes
(different service graphs, different failure spans) and rotate between them,
plus add a lightweight canvas-based version of the gradient mesh instead of
blurred divs, since CSS `filter: blur()` at that radius is the single biggest
paint-cost item on lower-end mobile GPUs.

## 3. Where I used AI tools, and what I verified or changed afterward

I used Claude to scaffold the component structure (tilt-on-hover glass card,
Konami-code listener, scroll-reveal via IntersectionObserver) and to draft
first-pass copy. I personally verified and changed:

- Copy honesty pass:removed an initial draft line implying a specific
  customer count; replaced with a plain, verifiable claim ("free under 50k
  events/month") per the assessment's no-fake-numbers constraint.
- Performance: checked that all "live" numbers are clearly labeled *demo*
  in the UI itself, not just in a code comment, so a viewer isn't misled into
  thinking they're seeing real production traffic.
- Accessibility:confirmed interactive elements (theme toggle, CTA
  buttons) have visible focus states and `aria-label`s where icon-only.
- Responsiveness: manually re-checked the hero grid collapses to a single
  column below 640px and that the floating glass cards don't overlap or
  overflow at 390px width.

Everything above I can walk through line-by-line in a follow-up call.
