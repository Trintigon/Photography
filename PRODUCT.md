# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences matter equally:

- **Eli's AP Photography teacher.** They grade the class work: the Biweekly frames (one photograph every other week, each with a title and an art-language statement), the class Projects and, later, the AP sustained investigation. Their job is to find the newest assignment and read Eli's writing next to the photograph.
- **Everyone else.** Friends, people who found @eli.lang3, and anyone who might book a shoot. They come to look at the photographs.

## Product Purpose

trintigon.github.io/Photography/ is Eli's photography portfolio and his AP Photography class record in one site. It succeeds when a visitor lands and is looking at photographs immediately, and when a teacher can reach the latest class work in one step.

## Positioning

It's one young photographer's work from DC and his travels (street and photojournalism, travel, landscapes, portraits), with the class work sitting alongside his own work instead of hidden away. Nobody else's site has these frames or his own titles and statements.

## Operating Context

- Static site on GitHub Pages, served under `/Photography/` and linked from the front door at trintigon.github.io.
- `tools/build.py` generates every page from `index.html` (the template) plus `data/*.json`. Never hand-edit a generated page.
- Content lives in `data/gallery.json` (27 frames in 4 groups, each with alt text and a caption), `data/biweekly.json` (5 entries, each with a prompt word, title, statement and EXIF line), `data/projects.json` (8 class projects) and `data/pages.json` (the written tabs, all still unwritten).
- `apworld/` is an unrelated AP World History page that lives in this repo. It's outside the photography site's design scope.

## Capabilities and Constraints

- A lightbox for viewing frames, a gallery filter by group, and a contact form.
- Each gallery frame can carry a song (artist, track, link). No frame has one filled in yet.
- **Tabs can be combined.** The class needs the content (bio, education, tips, resume, AP work), not one menu tab each. Grouping is allowed.
- About, Education, Tips, Resume and AP Work have no content yet. Don't write that content for Eli. The note for each page stays an HTML comment.
- Captions are wire-service cutlines: one present-tense sentence about what's in the frame. Titles and statements are Eli's own writing and must never be invented or rewritten.

## Brand Commitments

- **The heart "E" logo** (`assets/logo.svg`), which Eli designed in the Name Logo Design class project, must stay.
- Name: Eli. Instagram @eli.lang3. Based in Washington, DC.
- Not pinned: the dark background, the current fonts and colours, and matching the front door. These are all open for a redesign.

## Evidence on Hand

- 27 portfolio photographs, 5 Biweekly frames with statements, and 8 class projects (images in `images/`, `images/biweekly/` and `images/projects/`).
- No bio, awards, clients, shows or testimonials exist. Don't invent any.

## Product Principles

1. **Photographs first.** Arriving on the site means seeing the work, not a title, an intro or a label.
2. **Less text, more frames.** Every label, eyebrow and caption has to earn its place. Eli's own titles and statements always earn theirs.
3. **The class work is easy to find.** A teacher reaches the newest assignment in one step.
4. **Only what's real is shown.** Unwritten sections stay out of the way until they're written.

## Accessibility & Inclusion

No specific needs have been stated. Use WCAG 2.2 AA as the baseline. Every frame keeps short alt text separate from its caption.
