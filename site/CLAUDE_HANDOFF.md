# Portfolio handoff for Claude Code

Updated November 26, 2026. This document records project context and user decisions, not a request to deploy or publish.

## Start here

The active application is `/Users/shreyaskambhampati/SVK Website/svk-next`, not the older sibling `SVK` project. Work from that directory. Read `AGENTS.md` and any applicable `CLAUDE.md` first. Next.js-specific instructions require consulting the relevant installed documentation in `node_modules/next/dist/docs/` before implementation.

The user wants a premium, personal software-engineering portfolio that does not look generically AI-generated. Many small revisions have accumulated. The immediate priority is reliable composition, alignment, and responsive spacing—not adding more decorative effects. Preserve the user's chosen visual direction while fixing concrete issues.

Local preview: http://localhost:3001/
Live reference: https://www.shreyasvk.com/ (the local rebuild has NOT been deployed).

## User preferences and decisions

- Premium, clean, modern, neutral. Avoid corny slogans and generic marketing copy.
- Order: Hero → About → Experience → Featured projects → Other projects → Skills → Contact.
- An actual personal introduction comes before discussing work.
- Formal portrait: upright, no tilt, no Polaroid frame. No project screenshots.
- Geist Serif for the first name; DM Sans for body, surname, and current section headings. The previous Instrument Serif was replaced at the user's request.
- Three independent themes: Light, Dark, Sapphire. Dark stays dark throughout. Sapphire uses charcoal surfaces, cloudy white text, and restrained blue accents; do not turn every surface navy or use a blue wash everywhere.
- Small sun/moon/gem theme icons and a compact pill. Large circular selected states were explicitly disliked. Preserve comfortable touch targets without enlarging the visible glyphs.
- Continuous film/grain and subtle gradient atmosphere. Separate section gradients created obvious rectangular seams and were removed.
- Muted monochrome animated ASCII ribbons, inspired by the supplied reference. The first attempt was too sparse and too slow. Current version uses smaller, denser characters with discernible flowing motion. Keep it monochrome even in Sapphire.
- Wants fluid GSAP scroll choreography inspired by Apple's product pages, but disliked excessively long pinned project sections. Do not trade usable layout for animation.
- Experience uses an accordion, one job open at a time.
- Projects use a compact continuously moving carousel with Glisse glass controls. Secondary projects are smaller expandable rows. Pause on hover/focus and provide manual controls.
- Featured projects: Probe, CloudDeploy, SentimentSignal. CloudDeploy was chosen over CloudOps Monitor for broader demonstrated engineering scope; CloudOps Monitor remains secondary. “Glisse” refers to the glass-effect library, not an additional personal project.
- The user dislikes unnecessary labels, arbitrary gaps, duplicate personal information, and inconsistent alignment.

## Latest completed request

The user supplied four screenshots and requested removal of:
1. Portrait caption: name + Northeastern University.
2. “Away from the keyboard” label.
3. “Studying / Computer Science & AI” facts block.
4. Experience description: “Research labs, product teams, and real-world infrastructure.”

All were removed from `components/Portfolio.tsx`.
The interests sentence remains, now plain body copy: “Outside of engineering, I enjoy badminton, movies, and gaming.”
The About/Experience boundary now has 24px bottom padding + 24px top padding in `app/refinement.css`. About links have 12px top margin.

Earlier explicit removals: “Based in Atlanta and Boston.” from the hero, and the equivalent About location fact. Employment locations in job records were not removed.

## Current implementation map

- `app/page.tsx`: renders `Portfolio`.
- `app/layout.tsx`: DM Sans and Geist Serif font setup; early persisted-theme initialization; BoardUI DirectionProvider. Imports `globals.css`, then `refinement.css`.
- `app/globals.css`: roughly 3,200 lines of accumulated styles and legacy overrides. Many inactive selectors remain. Watch specificity and media-query interactions.
- `app/refinement.css`: latest layout composition, spacing, typography, breakpoint overrides. Read this alongside globals before changing CSS. Avoid endlessly appending conflicting overrides.
- `components/Portfolio.tsx`: active page markup, navigation, GSAP/ScrollTrigger/Lenis setup, accordion animation, contact form.
- `components/AsciiBackground.tsx`: fixed canvas; monochrome sine-wave bands sampled into glyphs; 24fps cap, reduced-motion still frame, pause while hidden, theme observer, resize handling and cleanup.
- `components/ThemePicker.tsx`: Light/Dark/Sapphire; persists `svk-theme`; sets `data-theme` and `.dark` on html; emits `svk-theme-change`.
- `components/ProjectShowcase.tsx`: continuously sliding featured carousel, duplicate slides, pause/manual controls, walkthrough dialog. Glisse `Glass` and `Button` components. Guard added for missing duplicate slide when reduced-motion preference changes.
- `components/ProjectWalkthrough.tsx`: interactive architectural explanations for Probe/CloudDeploy; illustrative, not live telemetry.
- `lib/data.ts`: experience, secondary projects, links, skills, contact config.
- `public/film-grain.svg`: procedural monochrome noise tile.
- `public/Shreyas-Kambhampati-Resume.pdf`: résumé, the source for project details the user specifically asked us to consult.
- `components/base/buttons/button.tsx`, `components/foundations/direction/direction.tsx`, `styles/`, `utils/`: installed BoardUI source.
- Older `components/sections/*` and other legacy components are not the active page. Trace imports before editing.

## What BoardUI actually does here

BoardUI foundations and utilities are installed. Its Button is used for the contact form submit control, and its DirectionProvider wraps the app. Most page controls remain custom; carousel controls use Glisse. Do not claim the entire page was rebuilt with BoardUI. daisyUI was deliberately not installed to avoid introducing a third component system.

## Animation and layout cautions

A real mobile bug was caused by `.portrait { top: 104px }` surviving when another rule changed its positioning to relative. The image moved visually without reserving space and overlapped the introduction. Fixed by putting the outer portrait in normal flow: `position: static; inset: auto`. Do not reintroduce sticky/relative offsets casually.

The outer portrait's GSAP translation/scale was removed; image reveal/parallax remains inside its own clipped frame.

Horizontal heading/row animations were removed because they made shared left edges look unaligned during scroll. About and Experience reveal primarily through opacity. Maintain stable layout edges.

Section padding previously stacked to huge gaps. Current base section spacing is `clamp(36px, 4vw, 64px)` per side; About→Experience has the tighter explicit 24+24 boundary. Hero minimum height and internal spacing were reduced; hero links now group together rather than spanning the entire row.

The project scene still uses a brief desktop pin (420px scroll) ONLY if the stage fits the viewport; mobile/short screens flow normally. Its aperture reveal remains. Carousel controls no longer fade in late: they are always available.

Reduced-motion preferences skip the main GSAP choreography, stop autoplay, and render a static ASCII frame. Preserve this behavior.

The continuous backdrop is on fixed body pseudo-elements; sections and `.project-scene` are transparent. Reapplying separate gradient backgrounds to containers recreates rectangular seams.

## Build and preview

Stack: Next 16.2.10, React 19.2.4, Tailwind 4, TypeScript, GSAP 3.15, Lenis 1.3, Glisse 0.5, Geist 1.9, React Aria/BoardUI.

```sh
cd '/Users/shreyaskambhampati/SVK Website/svk-next'
npx next build --webpack
npm run start -- --port 3001
```

Webpack production builds have been the reliable verification path. `npm run build` uses the default Next builder. For development: `npm run dev -- --port 3001`.

A production server was started on port 3001 after the last successful build. If restarting, inspect the process listening on that port first and stop only this project's server. Rebuild before restarting production preview. Do not assume an old process/session identifier is still valid.

## Verification status—be precise

- Latest removal/spacing patch passed a production build and TypeScript checks; preview restarted.
- The latest removals were NOT visually checked after that final build.
- Earlier mobile browser inspection verified that the portrait no longer overlaps the caption/introduction and that the About→Experience gap was reduced.
- Earlier composition pass was checked at 1440×900 and 390×844; Light, Dark, Sapphire, and experience accordion behavior were exercised.
- Impeccable detector returned no findings on the prior composition pass. It was not rerun for every subsequent small edit.
- Contact form is wired to Formspree. Do not send test messages without authorization.
- No deployment, commits, or pushes were performed.

## Recommended next steps

1. Load the current preview and verify the latest removals at mobile, intermediate, and desktop widths. Pay particular attention to 760px and 1000px breakpoints and browser zoom.
2. Check About image/text flow, link alignment, and the exact About→Experience boundary. Inspect computed styles rather than guessing from source order.
3. Verify anchor navigation and the pinned project scene after resizing and accordion expansion; check for clipping, blank spacer regions, and hidden controls.
4. Keep motion from moving text out of alignment or making content unreadable while scrolling.
5. If refining further, consolidate conflicting CSS thoughtfully. Do not replace user content or undo approved features to get a cleaner stylesheet.
6. Run the production build and inspect actual screenshots before calling a visual fix complete.

## Skills and design process

User explicitly requested using Impeccable, Frontend Design, and UI/UX Pro Max.
Installed/read locations:
- `/Users/shreyaskambhampati/.codex/skills/impeccable/SKILL.md`
- `/Users/shreyaskambhampati/.codex/skills/frontend-design/SKILL.md`
- `/Users/shreyaskambhampati/.codex/plugins/cache/ui-ux-pro-max-skill/ui-ux-pro-max/2.15.0/.claude/skills/ui-ux-pro-max/SKILL.md`

These are Codex skill locations, not proof of Claude Code auto-discovery. Read applicable files directly or use the host's supported installation method if requested. Impeccable context reported missing PRODUCT.md/DESIGN.md and no automatic design hook. No setup repair was performed. Existing scoped refinements were permitted; no full redesign interview was needed given the extensive user brief. Do not let generic skill defaults override explicit preferences such as ASCII, dark themes, or scroll choreography.

## Workspace safety

The Git root appears to be above `svk-next`; Git reports the entire `svk-next/` directory as untracked alongside unrelated files and a modified sibling `SVK`. Do not use blanket `git add .`, reset, clean, or destructive commands. Preserve all existing user work. Root-level screenshots are historical, not current visual regression proof.

The user prefers action over repeated permission requests. Make reversible local changes within the requested scope, verify them, and report honestly. Do not publish the site or send messages unless asked.
