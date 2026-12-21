---
name: "Eli — Photography"
description: "A plain white atelier: photographs hung on whitewash, every word on a blank cotton tag."
colors:
  wash: "#eeede9"
  cotton: "#ffffff"
  ink: "#151515"
  grey: "#666562"
  line: "#d9d7d1"
  stitch: "#bcbbb8"
typography:
  body:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "tnum"
  heading:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.55
    fontFeature: "tnum"
  title:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  label:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "tnum"
  meta:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "tnum"
  frame-number:
    fontFamily: "Hanken Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "tnum"
rounded:
  none: "0"
spacing:
  gut: "clamp(1.25rem, 4vw, 3.5rem)"
  gap: "clamp(1.25rem, 3.2vw, 3rem)"
  stitch-inset: "6px"
  target: "2.75rem"
components:
  tag:
    backgroundColor: "{colors.cotton}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "1rem 1.25rem"
  tag-id:
    backgroundColor: "{colors.cotton}"
    textColor: "{colors.ink}"
    padding: "0.85rem 1.4rem"
  card:
    backgroundColor: "{colors.cotton}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    padding: "1.5rem 1.6rem 1.4rem"
    width: "30rem"
  project-tag:
    backgroundColor: "{colors.cotton}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "0.6rem 0.9rem 0.65rem"
  frame-number:
    backgroundColor: "{colors.cotton}"
    textColor: "{colors.grey}"
    typography: "{typography.frame-number}"
    padding: "0.2rem 0.75rem"
  index-link:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    height: "{spacing.target}"
  send-button:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.wash}"
    rounded: "{rounded.none}"
    padding: "0.75rem 1.6rem"
    height: "{spacing.target}"
  field:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0.45rem 0"
---

# Design System: Eli — Photography

## Overview

**Creative North Star: "The Plain White Atelier"**

The photographs hang on a whitewashed wall, and everything that is not a photograph is reduced to a blank cotton tag. A tag is a plain white rectangle held to the wall by four small tack stitches, one in each corner. It carries a number and a few lowercase words, and nothing else. There is no hero, no headline and no display type. The visitor arrives and is already looking at frames.

The world has a single active mark: a thin hand-drawn pen oval ringed around a number, like a number circled on a label. It marks the page you are on, the group you are viewing, and on a tag, that tag's own number. Colour belongs to the photographs alone. The palette is ground, cotton, ink, one grey, a hairline and the stitch. No accent hue appears anywhere, including links, focus and buttons.

This world rejects the dark gallery template it replaced: no dark ground, no tracked monospace eyebrows, no oversized page titles, no accent colour.

**Key Characteristics:**
- Cool whitewash ground with pure white cotton tags. Never cream, never dark.
- One grotesk (Hanken Grotesk) used small, lowercase and with tabular numbers.
- Numbered lines (`1 photographs 2 class 3 about`) do the work of navigation, filters and section heads.
- A pen ring marks the current number. It is the only mark that signals state.
- An asymmetric 12-column hang at the photographs' real proportions, with wide whitewash between frames.

## Colors

A palette of undyed materials with no accent, so the photographs are the only colour on the page.

### Neutral
- **Whitewash** (#eeede9): the page ground, the sticky top line, the lightbox ground, and the text colour on ink. It is cool and must never drift toward cream.
- **Cotton** (#ffffff): the tags only, meaning the identity tag, cards, project tags, the care label, the lightbox tag and the small frame numbers. Cotton is never used as a page ground.
- **Ink** (#151515): all primary text, the pen ring, the focus outline, the send button, the skip link, and the selection background.
- **Grey** (#666562): secondary text such as unringed numbers, "washington, dc", notes, meta lines, field labels and the footer. It clears AA on both wash and cotton.
- **Hairline** (#d9d7d1): one-pixel rules. Used for the top line's bottom edge once the page scrolls, section-head top rules, the footer rule, and as the placeholder behind each frame while it loads.
- **Stitch** (#bcbbb8): the tack-stitch thread on cotton, with darker knots at each end (#a7a6a2, embedded in the stitch SVG). Decorative only.

### Named Rules
**The Photographs Are the Colour Rule.** No hue enters the interface. A link, a focus ring, a hover or a button that adds colour breaks the world.

**The Cotton Is for Tags Rule.** Pure white appears only as a stitched tag on the wash. A white panel without stitches, or a white page ground, is not part of this system.

## Typography

**Body Font:** Hanken Grotesk (self-hosted variable woff2, weights 100 to 900), falling back to Helvetica Neue and then Arial. It is one plain grotesk with no display face, no monospace and no second family.

The whole site sits within a narrow band from 0.75rem to 1.35rem. Hierarchy comes from weight (400 vs 500), grey vs ink, and position, not from size. Copy is lowercase as a house convention. Tabular numbers are on globally (`font-variant-numeric: tabular-nums`) so numbered rows align.

### Hierarchy
- **Title** (500, 1.35rem, 1.2, -0.01em, `text-wrap: balance`): Eli's own titles on Biweekly cards. This is the largest type on the site.
- **Heading** (500, 0.9375rem, 1.55): section heads such as "2 projects" or "contact", always numbered or ruled and never enlarged. The same weight marks the name on the identity tag and project names.
- **Body** (400, 0.9375rem, 1.55): navigation, filters, statements and prose (measure 36rem). Card statements use a softened ink, #2c2c2a.
- **Label** (400, 0.875rem): project tags, the lightbox tag and field labels.
- **Meta** (400, 0.8125rem, grey): exposure and date lines, form notes and the footer.
- **Frame Number** (400, 0.75rem, grey): the two-digit number hanging off each frame.

### Named Rules
**The No Display Type Rule.** No text on any page is larger than the card title (1.35rem). A page announces itself with a ringed number, not a headline.

## Layout

- **Gutter** (`--gut`, clamp(1.25rem, 4vw, 3.5rem)) sets the page's side padding everywhere. **Gap** (`--gap`, clamp(1.25rem, 3.2vw, 3rem)) sets the whitewash between frames.
- **The hang:** a 12-column grid. The row gap is 1.6× the gap and the column gap is 1×. Frames span 10 (full), 8 (wide), 6 (half or square), or 4 (tall or square). They can be offset right or inset (`2 / span 5`, `8 / span 5`), dropped (top margin 2.5× the gap), or bled to the page edge. Images keep their real proportions and are never cropped to a uniform cell.
- **Class page:** each Biweekly entry is a 7fr : 4fr split with the photograph on the left (capped at 78vh tall) and its card bottom-aligned on the right. Entries are separated by clamp(3rem, 9vw, 7rem). Projects use an auto-fill grid (minimum 19rem). A four-frame project spans two columns.
- **About page:** the care label (up to 20rem) sits beside the form (up to 32rem).
- **Hit targets:** every navigation link, filter, jump link, lightbox control and button is at least 2.75rem tall.
- **Breakpoint:** at 760px and below, the hang becomes 2 columns (wide frames span both), offsets and drops are removed, cards overlap the bottom of their photograph by 0.75rem, and the lightbox controls move to the bottom of the screen.

## Elevation & Depth

The wall is flat and only cotton sits off it. Tags carry a faint contact shadow, as if pinned a millimetre proud of the wall. In the lightbox, the photograph itself gets a long, soft drop, as if taken down from the wall.

**Shadow Vocabulary**
- **Tag** (`0 1px 0 rgba(21,21,21,.06), 0 6px 14px -10px rgba(21,21,21,.18)`): every `.tag`.
- **Frame number** (`0 1px 0 rgba(21,21,21,.06), 0 4px 10px -8px rgba(21,21,21,.25)`): the small numbered tag under each frame.
- **Lifted photograph** (`0 30px 60px -40px rgba(21,21,21,.45)`): the lightbox image only.

### Named Rules
**The Only Cotton Lifts Rule.** Shadows belong to tags and to the photograph in the lightbox. Navigation, buttons, fields and frames on the wall stay flat.

## Shapes

All corners are square (radius 0) on tags, buttons, fields and frames. The only curve in the system is the pen ring, a loose open oval drawn with a 1.15px ink stroke and turned -7°. Tags may hang slightly askew: the identity tag at -1.2° and the care label at -1°. Rules are one-pixel hairlines. Fields have no box, only a bottom rule.

## Components

### Tag (signature)
*A blank cotton label held by four tack stitches.* It has a cotton background with one 3×10px stitch SVG in each corner, inset 6px, the tag shadow, and padding of 1rem 1.25rem. Variants include the identity tag ("eli / washington, dc", rotated -1.2°), the card, the project tag (tucked -0.6rem up under its frame), the care label and the lightbox tag. The frame number is a reduced form with only two side stitches.

### Pen Ring (signature)
*A number circled in pen.* `.n` is an inline numeral, grey by default. Its `::before` holds the oval SVG, which sits hidden at scale 0.6. When its parent is `aria-current="page"` or `aria-pressed="true"`, the numeral turns ink and the ring draws on (opacity 0 to 1 over 0.25s, scale 0.6 to 1 over 0.35s, using `--ease`). On card meta lines and the lightbox line, the ring is always shown around that tag's own number. On hover, the numeral turns ink without the ring.

### Navigation: the numbered line
The sticky top line has the heart "E" mark (1.65rem, ink) on the left and `1 photographs 2 class 3 about` on the right, with no underlines. It sits on the wash and gains a hairline bottom edge once the page scrolls past 4px. Group filters (`0 all … 4 portraits`) and class jump links use the same anatomy as bare buttons and links.

### Frame
A borderless button around the image, with a hairline background placeholder and a `zoom-in` cursor. On hover the image dims to 0.9 opacity. A frame-number tag hangs from its lower-left edge (left 0.9rem, bottom -0.95rem). The cutline and group stay screen-reader-only on the wall and appear on the lightbox tag.

### Card
A tag that is at most 30rem wide, holding Eli's title (title role), statement (body) and a meta line (ringed number, prompt word, then the exposure line in grey).

### Care Label
A `dl` on a tag. Each row is a grid with a 6.5rem grey term column, and rows are separated by a one-pixel whitewash rule. Links are not underlined until hover.

### Fields and Send
A field is a grey label above a transparent input that has only a bottom rule. On focus, the rule turns ink and doubles with `0 1px 0` ink, and no outline is drawn. Send is a solid ink block with wash text, square corners and padding of 0.75rem 1.6rem, darkening to #000 on hover.

### Lightbox
The lightbox fills the screen with the wash ground. The lifted photograph is capped at 100dvh minus 11rem, and its tag overlaps the bottom by 0.75rem. "close" is a plain underlined word at the top right. Previous and next are thin stroked chevrons (1.3px ink) drawn as inline SVG. On open, it rises 10px and fades in over 0.45s.

### Focus and motion
Global focus is a 1.5px ink outline offset by 3px. Motion is limited to the ring drawing on, the lightbox lift, and a 0.5s fade when a filter changes. All of it is disabled under `prefers-reduced-motion: reduce`.

## Do's and Don'ts

### Do:
- **Do** put every non-photographic word on whitewash (#eeede9) or on a stitched cotton tag (#ffffff).
- **Do** mark the current page, filter or tag number with the pen ring, and turn that numeral ink (#151515).
- **Do** number navigation, filters and section heads (`1 photographs`, `0 all`, `2 projects`), set in lowercase in Hanken Grotesk.
- **Do** hang frames at their real proportions on the 12-column grid, varying the spans and offsets.
- **Do** keep every interactive target at least 2.75rem tall.
- **Do** use grey (#666562) for secondary text and hairline (#d9d7d1) for rules.

### Don't:
- **Don't** add an accent colour to links, buttons, focus or hover. The photographs are the only colour.
- **Don't** use a dark ground, a second typeface, a monospace face or display-size type (nothing above 1.35rem).
- **Don't** put a tracked uppercase eyebrow or kicker above a section. A numbered line or a hairline rule does that job.
- **Don't** set white panels without stitches, round any corner, or cast shadows from anything other than tags and the lightbox photograph.
- **Don't** put a headline, intro or hero between the top line and the first frame.
