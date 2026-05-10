# Findings - Landing Page Localization

## Audit of Landing Components

### LandingHero.tsx
- Hardcoded: `EST. 2024 — OZMAR_SPORT_INSTITUTIONAL` (footer-like bar).
- Hardcoded numbers: `94.2%`, `2.5M+` (might be fine as numbers, but labels are already localized).

### page.tsx
- Section Titles: "NUESTRA TECNOLOGÍA", "EVENTOS DESTACADOS", "WORLD CUP", "SERVICIOS ÉLITE", "POSICIONES_GLOBALES", "PLANES ÉLITE".
- Section Descriptions: Descriptions for Technology, World Cup, Services, Pricing.
- Footer: Full footer implementation (lines 288-360) is hardcoded.
- News Slider Items: Default items are hardcoded in the component call.

### MatchesGrid.tsx
- Labels: "REAL-TIME PICKS", "Alpha Engine v4.0", "Institutional-grade analysis...", "ALL MARKETS", "PREMIER", "LA LIGA".
- Empty state: "NO DATA DETECTED FOR CURRENT SELECTION".

### StandingsSection.tsx
- Labels: "LIVE TABLES", "PREMIER LEAGUE", "LA LIGA", "SERIE A", "BUNDESLIGA", "TEAM", "PJ", "W", "D", "L", "PTS".
- Sidebar: "TOP SCORERS", "ZONE MARKERS", "Champions League", "Europa League", "Relegation Zone".
- Neural prediction text: "Neural Engine predicts an 89.2% probability...".

### ProofWidget.tsx
- Need to audit.

### RegisterForm.tsx
- Need to audit.
