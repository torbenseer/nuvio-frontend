# Frontend Planning Prompt

Use this prompt to ask an agent to plan the first Nuvio frontend in detail without implementing it.

```text
Arbeite im Nuvio Workspace mit zwei getrennten Git-Repos:

- backend/: Laravel API.
- frontend/: leeres Frontend-Repo.

Noch nicht implementieren. Erstelle einen ausgiebigen, konkreten Plan fuer den ersten post-MVP Frontend-Slice.

Lies zuerst:

- backend/docs/00_PRODUCT_VISION.md
- backend/docs/03_UX_FLOWS.md
- backend/docs/05_API_SPEC.md
- backend/docs/11_TEST_PLAN.md
- backend/routes/api.php
- backend/tests/
- frontend/README.md
- frontend/docs/01_POST_MVP_FRONTEND_PLAN.md, falls vorhanden

Wichtig: Pruefe, ob die dokumentierten API-Endpunkte wirklich in routes/api.php und Tests existieren. Wenn Docs und Code auseinanderlaufen, markiere das als Integrationsrisiko und plane gegen den dokumentierten API-Vertrag, aber nenne die benoetigten Backend-Contract-Gaps.

Produkt-Constraints:

- Today Screen zeigt maximal drei Actions.
- Keine ueberladenen Dashboards.
- Energy Mode ist B4, nicht V1. Wenn B4 ihn implementiert, sind die Modi red, yellow, green.
- B4 Red bedeutet kurze Arbeit, idealerweise bis 15 Minuten.
- B4 Yellow bedeutet normale Lerneinheit.
- B4 Green bedeutet tiefere Arbeit, aber keine Simulationen.
- Keine Streaks.
- Keine Streak Freezes.
- Keine XP.
- Keine Badges oder Achievements.
- Keine Leaderboards, Ranks oder Reward Levels.
- Keine Catch-up-, Behind-, Failed- oder Lost-progress-Mechaniken.
- Keine Backlog-Zahlen als Drucksignal.
- Motivation entsteht durch klare naechste Handlung, kleine abgeschlossene Aufgaben, sichtbaren Kompetenzstatus, Review als normale Lernarbeit und Recovery ueber Unsure und Skip. Snooze ist B4.
- V1-Spielraum entsteht durch Lerninteraktion und sichtbaren Kompetenzstatus. Completion States und Mastery Moments sind B4; Skill-Map und interaktive Algebra-Aufgaben sind Later.
- Keine Sterne, Levelnummern, Badge-Slots, Reward-Locks, Countdown-Druck, kuenstliche Scarcity, Lootbox-Gefuehl oder Belohnung fuer Anwesenheit.
- Keine AI.
- Keine Simulationen.
- Keine Payments.
- Keine Custom Task Creation.
- Unsure und Skip sind legitime, nicht beschaemende Wege.
- Multilingual von Anfang an.
- Native Browser-/OS-Sprache zuerst, explizite Spracheinstellung ueber Settings.
- Settings im ersten Slice nur fuer Sprache/Locale, kein Profil- oder Dashboard-Bereich.
- Keine Flaggen als Sprachwahl.
- Keine clientseitige Machine Translation von Lerninhalten.

Stack-Entscheidung:

- Bewerte Next.js kritisch.
- Empfiehl fuer den ersten Slice standardmaessig Vite + React + TypeScript, ausser du findest im Repo harte Gruende dagegen.
- Begruende, warum Next.js fuer diesen Slice nicht die Default-Wahl ist.
- Plane mit TanStack Router, TanStack Query, Zod, React Hook Form, Tailwind CSS, Vitest, React Testing Library, MSW und Playwright.

Der Plan muss enthalten:

1. Empfohlener Stack und Begruendung.
2. Warum nicht Next.js fuer Slice 1.
3. Kleinster sinnvoller erster Frontend-Slice.
4. Benoetigte Screens.
5. Welche API-Endpunkte jeder Screen nutzt.
6. Auth/session-Ansatz mit Laravel Sanctum SPA Auth.
7. Loading-, Error-, Empty-States.
8. Accessibility- und Mobile-Anforderungen.
9. UI-Struktur fuer Today, Task, Review und Feedback.
10. Internationalisierung: Locale-Aufloesung, Settings, BCP-47, `Intl`, `html lang`, Deutsch/Englisch, Layout-Risiken.
11. API-Contract-Gaps oder offene Backend-Fragen.
12. Was explizit out of scope bleibt.
13. Teststrategie mit Unit-, Component-, MSW- und Playwright-Checks.
14. Kleine implementierbare Tickets fuer das frontend Repo.
15. Eine empfohlene Reihenfolge fuer diese Tickets.
16. Akzeptanzkriterien fuer den ersten Slice.

Lege keine Dateien an und aendere keinen Code. Antworte mit einem Plan, der direkt als Arbeitsgrundlage fuer die Frontend-Implementierung genutzt werden kann.
```
