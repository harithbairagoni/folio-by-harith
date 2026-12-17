# Tasks: Light Studio Portfolio Migration

## Phase 1: Setup

- [X] T001 Create the review branch and record the source commit in specs/001-light-studio-migration/plan.md.

## Phase 2: Foundational

- [X] T002 Add Vanta to package.json and package-lock.json and preserve the destination Vite entry points.

## Phase 3: US1 (P1) Visit the reference portfolio

**Independent check:** The hero, laptop carousel, About stage photo and achievements gallery are reachable on desktop and mobile.

- [X] T003 [P] [US1] Bring the reference fonts, demo media and photos into public/studio/ and public/photos/intake/.
- [X] T004 [P] [US1] Port the light studio and gallery through src/components/Studio.tsx, src/components/studioFog.ts, src/components/studio.css, src/components/PremiumPortfolio.tsx and src/components/premium-portfolio.css.
- [X] T005 [US1] Align the Work link with the settled laptop in src/components/studio.css.

## Phase 4: US2 (P2) Review career material

**Independent check:** The existing career chapters and résumé remain accessible from the migrated layout.

- [X] T006 [US2] Connect src/components/ExperienceStories.tsx and resume.html to the migrated navigation in src/components/PremiumPortfolio.tsx.

## Phase 5: US3 (P3) Review the migration on GitHub

**Independent check:** The review branch builds from a fresh checkout and has the destination's main commit in its history.

- [ ] T007 [US3] Update the existing scripts/verify-portfolio.mjs for the new homepage interaction and run the build and checks in package.json.
- [ ] T008 [US3] Commit and push the review branch to folio-by-harith and link the branch from the delivery report.

## Dependencies and implementation strategy

T001 → T002 → US1 → US2 → US3. Static asset import (T003) can proceed in parallel with component porting (T004), with both needed for browser review. The MVP is the light studio homepage, its project carousel and the photo layout from the reference.
