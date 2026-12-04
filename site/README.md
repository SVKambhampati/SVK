# Shreyas Kambhampati — portfolio

Next.js, React, and GSAP. Run `npm run dev` for development, or `npm run build` and `npm run start -- --port 3001` for the local production preview.

## Current design

A direct introduction followed by biography, project narratives, experience, skills, and contact. A warm ivory About section pairs a framed portrait with a personal introduction and interests. The charcoal palette uses brighter foregrounds and quiet project surfaces, with scroll-driven line artwork in the hero. Project screenshots, particle art, scrolling buzzwords, decorative numbering, and stacked project panels are not mounted.

- `components/Portfolio.tsx`: page structure, navigation, form, and scoped section reveals.
- `components/ProjectWalkthrough.tsx`: interactive Probe and CloudDeploy architecture explanations with selectable schematic stages, previous/next controls, and readable mobile stage grids. GSAP draws the connecting trace on scroll and transitions text on step selection. The diagrams are explicitly illustrative, not live dashboards.
- `lib/data.ts`: project and résumé content, biography, links, and contact configuration.
- `app/globals.css`: responsive presentation.

The walkthroughs support mouse/touch selection, arrow keys, Home/End, and reduced motion. All step content is grounded in the résumé or repository descriptions. Probe and CloudDeploy descriptions follow `Shreyas_Kambhampati_RTX_Resume.pdf` and `Shreyas Kambhampati Resume (2).pdf`; the older CloudDeploy README is not used to infer current implementation status.

Contact submits to the existing Formspree endpoint. Required fields and pending/success/error feedback are preserved. No test message has been sent.

Earlier section components and visual experiments remain in the repository but are not mounted by the current page.

The local résumé link uses the latest reviewed RTX résumé PDF from Downloads. Conflicting AddressSync / DeKalb delivery percentages were removed pending a verified source. Desktop and 390px mobile browser checks covered walkthrough clicks, arrow-key selection, overflow, form labels, and console errors.
