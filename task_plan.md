# Task Plan - Landing Page Localization Finalization

## Goal
Achieve 100% localization for the Ozmar Sport landing page, including all sections, components, and metadata, using `next-intl`.

## Phases

### Phase 1: Resource Preparation ✅
- [x] Audit all landing components for hardcoded strings.
- [x] Consolidate all missing translation keys into `landing.json` (ES/EN).

### Phase 2: Component Refactoring ⏳
- [x] Refactor `LandingHero.tsx`.
- [x] Refactor `NewsSlider.tsx`.
- [x] Refactor `MatchesGrid.tsx` and `MatchCard.tsx`.
- [x] Refactor `StandingsSection.tsx`.
- [ ] Refactor `ProofWidget.tsx`.
- [ ] Refactor `RegisterForm.tsx`.
- [ ] Refactor `PromotedShowcase.tsx`.

### Phase 3: Page & Layout Integration ⏳
- [ ] Refactor `page.tsx` (main landing).
- [ ] Extract Zen Elite Footer from `page.tsx` to `LandingFooter.tsx`.
- [ ] Localize SEO metadata and structured data in `page.tsx`.

### Phase 4: Validation & Cleanup ⏳
- [ ] Test locale switching (ES <-> EN).
- [ ] Verify all links and routes are localized.
- [ ] Remove deprecated `Footer.tsx` if it's no longer used.

## Decisions & Discoveries
- `LandingHero.tsx` is mostly localized but has some hardcoded "Institutional" strings.
- `page.tsx` contains significant hardcoded text in section headers and the footer.
- `NewsSlider.tsx` receives items that are hardcoded in `page.tsx`.

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
| | | |
