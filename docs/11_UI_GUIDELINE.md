# Nuvio UI Guideline And Design System

This document defines the visual system, component behavior, and product copy rules for the first Nuvio frontend slice. It is implementation guidance for frontend agents and should be read together with `06_SCREEN_AND_STATE_SPECS.md`, `07_ACCESSIBILITY_AND_PRODUCT_GUARDRAILS.md`, and `10_INTERNATIONALIZATION_AND_LOCALE.md`.

Nuvio is an adult learning product for focused technical and scientific study. The core loop is:

`Today -> Task -> Attempt -> Feedback -> Review -> Progress`

The interface must make that loop feel calm, finite, and dependable. It must not look like a generic AI app, a template dashboard, a marketing landing page, or a reward system.

## 1. Product Fit

Nuvio is for adult learners who want to make progress without turning learning into a daily compliance game. The important workflows are:

- Open the app and know what to do next.
- Complete one small task.
- Get feedback that is clear, friendly, and useful.
- Revisit weak material through Review.
- See compact competence orientation without pressure.

Design decisions must serve those workflows:

- The UI should reduce planning, not add analytics.
- Review should feel like normal learning work, not a penalty.
- Progress should show evidence, not performance theater.
- Copy should sound written by a product team that understands learning, not by a generic SaaS template.

## 2. Design Principles

1. **One decision per screen.** Today answers "What is worth doing now?", Task and Review ask for one answer, Feedback closes the loop. Do not split attention with secondary dashboards or unrelated panels.
2. **Learning evidence beats activity metrics.** Show practiced, review-ready, retained, and active path states. Do not show streaks, XP, badges, countdowns, or debt.
3. **Recovery is ordinary.** Unsure, Skip, stale reviews, network errors, and returning after a break are normal states. They need clear controls and warm, direct copy, not apology or drama.
4. **The product has edges.** Surfaces should feel purpose-built: compact action rails, evidence strips, restrained status marks, and task-first work areas. Avoid interchangeable card grids and perfectly symmetric dashboard blocks.
5. **Copy is short, specific, friendly, and varied.** Navigation stays terse, actions use verbs, errors explain the next move, and feedback names the learning state with a little encouragement. Avoid repeated "sinnvoll", "calm", "helpful", "unlock", and generic encouragement.
6. **Visual rhythm follows workflow rhythm.** Today may use two uneven columns on desktop, Task uses one quiet work column, Feedback is compact, and Progress is secondary. The layout should not use a universal card pattern for every screen.

## 3. Visual Identity

Nuvio should feel like a serious study desk with a light technical layer: quiet paper-like backgrounds, sharp readable type, restrained surfaces, and a few purposeful color accents for action and learning state.

Avoid:

- Purple-blue gradients and generic glass panels.
- Shadcn-style demo pages made from identical rounded cards.
- Oversized hero copy or marketing composition.
- Stock dashboard charts.
- Nested cards.
- Perfect four-card grids used as the main visual motif.

Prefer:

- A work surface with a clear left edge or top rail.
- Action rows with strong titles and compact metadata.
- Small evidence markers instead of large charts.
- Subtle dividers, not decorative shadows.
- Short, stable controls with visible focus states.

## 4. Color Palette

Use CSS tokens. Names below are semantic; components should not reference raw palette names directly.

### Core

| Token | Hex | Use | Reason |
| --- | --- | --- | --- |
| `--color-bg` | `#F7F4ED` | App background | Warm off-white reduces dashboard glare and gives Nuvio a study-product identity. |
| `--color-surface` | `#FFFCF6` | Main work surfaces | Slight contrast from background without looking like floating cards everywhere. |
| `--color-surface-muted` | `#EFE8DA` | Secondary panels, progress strips | Keeps secondary information visible but quiet. |
| `--color-border` | `#D7CCB8` | Dividers, input borders | Warmer than gray, readable on the paper palette. |
| `--color-text` | `#17201B` | Primary text | Near-black with a green undertone, high contrast without pure black harshness. |
| `--color-text-muted` | `#58625B` | Metadata, helper text | Neutral enough for repeated UI chrome. |

### Action And Accent

| Token | Hex | Use | Reason |
| --- | --- | --- | --- |
| `--color-primary` | `#116149` | Primary buttons, active nav | A grounded green for continuation and study action, not celebration. |
| `--color-primary-hover` | `#0D4E3B` | Primary hover | Keeps hover visible and stable. |
| `--color-accent` | `#A65F2B` | Highlights, current step markers | Clay accent gives the system a recognizable second note without becoming decorative. |
| `--color-review` | `#285E8E` | Review state, review action marker | Separates review from error/warning and makes it normal work. |
| `--color-focus` | `#1F6FEB` | Focus ring | Conventional accessible focus color. |

### Status

| Token | Hex | Use | Reason |
| --- | --- | --- | --- |
| `--color-success` | `#2F6F4E` | Correct, retained | Competence evidence, not confetti. |
| `--color-warning` | `#8A5A00` | Recoverable attention state | For validation and stale data, not overdue pressure. |
| `--color-error` | `#B42318` | Error text, destructive only if needed | Reserved for real errors, never for incorrect answers by default. |
| `--color-info` | `#285E8E` | Review, loading note, system info | Same family as review to avoid warning treatment. |

### Component Tokens

```css
:root {
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  --shadow-focus: 0 0 0 3px rgba(31, 111, 235, 0.28);
  --shadow-panel: 0 1px 2px rgba(23, 32, 27, 0.08);
}
```

Do not introduce a new dominant hue without adding it to this document and naming the product reason.

## 5. Typography

Use a system sans stack first. Add a bundled font only when the implementation has a clear loading and licensing plan.

```css
font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
```

Do not scale type with viewport width. Do not use negative letter spacing.

| Role | Size | Weight | Line height | Use |
| --- | --- | --- | --- | --- |
| `display-sm` | 28px | 650 | 1.15 | Today heading on desktop only. |
| `heading-lg` | 22px | 650 | 1.2 | Task, Review, Feedback headings. |
| `heading-md` | 18px | 650 | 1.25 | Action titles, panel titles. |
| `body` | 16px | 400 | 1.55 | Prompts, feedback, normal text. |
| `body-strong` | 16px | 600 | 1.45 | Important state labels. |
| `small` | 14px | 400 | 1.45 | Helper text, metadata. |
| `caption` | 12px | 600 | 1.35 | Compact status chips, table labels. |

Text width:

- Task prompts: max `68ch`.
- Feedback text: max `58ch`.
- Today action titles: max `42ch` before wrapping.
- Buttons: allow wrapping to two lines on small screens; keep min height stable.

## 6. Layout System

Use a 4px spacing base.

| Token | Size |
| --- | --- |
| `--space-1` | 4px |
| `--space-2` | 8px |
| `--space-3` | 12px |
| `--space-4` | 16px |
| `--space-5` | 20px |
| `--space-6` | 24px |
| `--space-8` | 32px |
| `--space-10` | 40px |
| `--space-12` | 48px |

Page structure:

- Mobile: one column, `16px` side padding, fixed-format controls use stable height.
- Tablet: one work column up to `720px`, optional secondary strip below.
- Desktop Today: asymmetric layout with main action rail `minmax(420px, 640px)` and compact progress column `280px-360px`.
- Desktop Task/Review: centered work column up to `760px`; the action bar aligns with the answer area.
- Desktop Feedback: centered column up to `620px`.

Surface rhythm:

- Do not wrap every section in a card.
- Use one main work surface per screen when framing helps focus.
- Today actions can be repeated cards because they are individual selectable items.
- Progress Summary should be a compact strip or side panel, not a dashboard section.
- Modals are avoided in Slice 1 unless there is no route-based alternative.

## 7. Components

### App Shell

- Minimal top bar with product name, current route label, language/settings utility when available, and logout.
- No broad sidebar in Slice 1.
- Product name should be visible but not oversized.
- Today is the only main destination.

### Buttons

Variants:

- `primary`: filled `--color-primary`, used for the main next action.
- `secondary`: surface background, bordered, used for alternative visible actions.
- `quiet`: text or low-border button for utility actions.
- `danger`: only for destructive settings, not used in V1 learner loop.

Rules:

- Buttons name the action: `Antwort prüfen`, `Review öffnen`, `Pfad starten`.
- Primary buttons are short and stable.
- Unsure and Skip are visible secondary controls, not links hidden under the answer field.
- Disabled buttons remain readable and keep their dimensions.

### Inputs

- Labels are always visible.
- Helper text appears only for input format, units, or validation.
- Error text sits directly under the field and uses `aria-describedby`.
- Numeric inputs should separate display formatting from API payload formatting.
- Focus ring uses `--shadow-focus`.

### Navigation

- Keep labels short: `Heute`, `Einstellungen`, `Abmelden`.
- Do not add nav items for future screens before they exist.
- Breadcrumbs are not needed in Slice 1.

### Today Action

Structure:

- Left marker: small vertical bar or dot using action type color.
- Title: concrete backend or frontend action title.
- Metadata row: estimated time, type label, optional compact state.
- Primary control: action button.

Rules:

- Render at most three actions.
- Do not show backend `reason` in V1.
- Review action marker uses `--color-review`, not warning colors.
- Avoid identical card heights if content differs naturally; keep controls aligned.

### Panels

- Use panels for bounded tools or secondary state, not for every paragraph.
- One panel level only. No card inside card.
- Border plus subtle background is preferred over heavy shadows.

### Tables And Lists

- Tables are not part of V1 learner screens except future admin/internal tools.
- Lists should be short and scannable.
- Progress lists use state labels, not percentages or rankings.

### Modals

- Avoid in Slice 1.
- If used later: trap focus, name the dialog, provide one primary action and one escape path.

### Toasts

- Use sparingly for background saves or retry results.
- Toast copy is one sentence.
- Do not use toasts for critical validation that belongs near a field.

### Empty States

Empty states are small operational states, not illustration-heavy marketing blocks.

Structure:

- Specific title.
- One short sentence.
- One clear next action when available.

Examples:

- `Noch kein Lernpfad aktiv`
- `Starte den ersten Pfad, damit Nuvio passende Aufgaben auswählen kann.`
- `Pfad starten`

## 8. Screen Direction

### Login

Purpose: authenticate without turning the page into a marketing hero.

Visual:

- Compact form surface.
- Small product mark and direct heading.
- No feature list, testimonials, or generic hero illustration.

Copy examples:

- Heading: `Einloggen`
- Email label: `E-Mail`
- Password label: `Passwort`
- Submit: `Einloggen`
- Invalid credentials: `Das passt noch nicht: E-Mail oder Passwort prüfen.`
- Network error: `Login ist gerade nicht erreichbar. Versuch es gleich noch einmal.`

### Today

Purpose: answer "What should I do now?" without planning.

Visual:

- Desktop may use an asymmetric main action rail plus a narrow evidence column.
- Mobile stacks heading, actions, then progress.
- No dashboard card grid, no charts, no backlog list.

Copy examples:

- Heading normal: `Heute`
- Subheading with actions: `Such dir einen Einstieg aus. Einer reicht.`
- Returning after pause: `Schön, dass du wieder da bist. Wir machen hier weiter.`
- No enrollment: `Noch kein Lernpfad aktiv`
- No available work: `Für den Moment ist alles in Ordnung. Du kannst später weitermachen.`
- API error: `Heute lädt gerade nicht. Deine Lernarbeit bleibt erhalten.`
- Retry: `Erneut laden`

Today action labels:

- Task: `Aufgabe starten`
- Review: `Review öffnen`
- Start path: `Pfad starten`
- Progress only: `Stand ansehen`

Avoid overusing `sinnvoll`. It may appear occasionally, but not as the default heading, action title, and helper text at once.

### Start Path

Purpose: start the first available path when Today has no active enrollment.

Visual:

- Compact confirmation or short list when B4 path list exists.
- No catalog browser, filters, recommendation carousel, or exploration page.

Copy examples:

- Heading: `Lernpfad starten`
- Empty: `Gerade ist noch kein Pfad verfügbar.`
- Success: `Pfad gestartet.`
- Error: `Der Pfad konnte nicht gestartet werden. Versuch es noch einmal.`

### Task

Purpose: complete one small task.

Visual:

- Prompt first.
- One answer area.
- Controls directly below or sticky only when it does not cover content.

Copy examples:

- Submit: `Antwort prüfen`
- Pending submit: `Wird geprüft`
- Unsure: `Unsicher`
- Skip: `Überspringen`
- Validation empty: `Gib eine Antwort ein oder markiere die Aufgabe als unsicher.`
- Duplicate submit: `Diese Antwort ist schon angekommen.`
- Task unavailable: `Diese Aufgabe ist gerade nicht mehr verfügbar.`

### Review

Purpose: recall previously seen material.

Visual:

- Same work layout as Task.
- Small review marker, not warning treatment.

Copy examples:

- Heading: `Review`
- Submit: `Antwort prüfen`
- Stale review: `Dieses Review ist schon erledigt oder nicht mehr offen.`
- No review available: `Gerade steht kein Review bereit.`
- B4 snooze: `Später erinnern`

### Feedback

Purpose: close the attempt and explain the next learning state.

Visual:

- Compact result block.
- Optional evidence strip for completion state or mastery moment after API evidence.
- One primary return action.
- No confetti, reward reveal, XP, badge, or level copy.

Copy examples:

- Correct: `Richtig. Das sitzt für jetzt.`
- Incorrect: `Noch nicht ganz. Das ist ein guter Punkt für die nächste Wiederholung.`
- Unsure: `Unsicher markiert. Gute Entscheidung, das später noch einmal zu sehen.`
- Skipped: `Übersprungen. Du kannst die Stelle später wieder aufnehmen.`
- Review retained: `Behalten. Du hast es nach Abstand wieder abrufen können.`
- Return: `Zurück zu Heute`

### Progress Summary

Purpose: provide compact orientation over competence states.

Visual:

- Evidence strip or narrow panel.
- No charts in V1.
- No percent-complete pressure.

Copy examples:

- Title: `Stand`
- Practiced: `Geübt`
- Review due: `Bereit fürs Review`
- Retained: `Behalten`
- Empty: `Noch keine Lernarbeit aufgezeichnet. Sobald du startest, erscheint hier dein Stand.`

### Settings

Purpose: manage only language and locale behavior.

Visual:

- Simple form rows.
- No profile dashboard.

Copy examples:

- Heading: `Einstellungen`
- Language: `Sprache`
- Timezone: `Zeitzone`
- Save: `Speichern`
- Saved: `Gespeichert`
- Save error: `Die Einstellung wurde noch nicht gespeichert. Versuch es bitte erneut.`

## 9. Interaction Style

Hover:

- Buttons darken or show a stronger border.
- Today actions may lift by `1px` or increase border contrast.
- Do not animate scale on primary work controls.

Focus:

- Always visible.
- Use `--shadow-focus`.
- Focus moves to the screen heading after route changes.
- After validation failure, focus moves to the first invalid field.

Loading:

- Use skeletons only where layout shape is stable.
- Name long pending actions: `Wird geprüft`, `Review wird geladen`.
- Disable controls during submit and preserve dimensions.

Disabled:

- Disabled controls remain readable.
- Add reason text near the control when the disabled state is not obvious.

Error:

- System/API errors use warm operational language, explain the impact, and offer a retry path.
- Validation errors sit near fields.
- Incorrect answers are not styled as system errors.

Success:

- Success confirms state change with a brief encouraging note when it fits the workflow.
- No confetti, no celebratory inventory, no superlatives.

## 10. Text Style

### General Rules

- German V1 chrome may use `du` where it makes recovery, feedback, and empty states warmer. Avoid sounding chatty in navigation and system labels.
- Prefer nouns for navigation: `Heute`, `Review`, `Einstellungen`.
- Prefer verbs for actions: `Starten`, `Antwort prüfen`, `Erneut laden`.
- Keep buttons to one to three words when possible.
- Keep empty states to a title, one sentence, and one action.
- Use product name only when it clarifies system behavior: `Nuvio bringt die Stelle später wieder.`
- Avoid vague SaaS filler: `nahtlos`, `intuitiv`, `optimiert`, `smarter`, `deine Lernreise`, `maximiere`, `entdecke`.
- Avoid repeated sentence starts across states.
- Prefer encouraging precision over generic praise: name the next useful state instead of saying "super", "perfekt", or "grossartig".
- Do not use shame, urgency, or loss framing.

### Tone By Context

| Context | Tone | Pattern |
| --- | --- | --- |
| Navigation | Knapp | `Heute`, `Einstellungen`, `Abmelden` |
| Primary action | Clear verb | `Antwort prüfen`, `Review öffnen` |
| System status | Ruhig | `Wird geladen`, `Gespeichert` |
| Validation | Direct and local | `Gib eine Zahl ein.` |
| Recoverable error | Hilfreich | `Die Verbindung ist abgebrochen. Deine Eingabe bleibt erhalten.` |
| Feedback | Freundlich und konkret | `Noch nicht ganz. Das ist ein guter Punkt für die nächste Wiederholung.` |
| Empty state | Specific | `Noch kein Lernpfad aktiv.` |
| Return after pause | Normalisierend | `Schön, dass du wieder da bist. Wir machen hier weiter.` |

### Forbidden Or Restricted Copy

Forbidden:

- `nachholen`
- `verpasst`
- `Rückstand`
- `überfällig` in learner-facing copy
- `Tagesziel verpasst`
- `Serie`, `Streak`, `Streak Freeze`
- `XP`, `Badge`, `Achievement`, `Level unlocked`
- `rette`, `verliere nicht`, `nur noch heute`
- `failed`, `behind`, `catch up`, `lost progress`

Restricted:

- `sinnvoll`: use occasionally, not as the main repeated product voice.
- `weiter`: useful, but avoid using it as every button label.
- `kurz`: acceptable for Review, but avoid implying the learner should rush.
- `geschafft`: acceptable only for completed work, not as a reward slogan.

## 11. Copy Examples

| Context | Before | After | Reason |
| --- | --- | --- | --- |
| Today heading | `Heute sinnvoll` | `Heute` | Shorter and less slogan-like. |
| Today helper | `Willkommen zurück. Hier sind sinnvolle nächste Schritte.` | `Schön, dass du wieder da bist. Such dir einen Einstieg aus.` | Warmer return copy without catch-up pressure. |
| First task action | `Ein kleiner nächster Schritt` | `Lineare Gleichungen üben` | Product-specific and concrete when node/task title is known. |
| Review action | `Bereit zum Wiederholen` | `Review zu linearen Gleichungen` | Names the work instead of using generic encouragement. |
| Review metadata | `Das kommt genau richtig wieder.` | `Nach Abstand wieder abrufen` | Explains the learning reason in friendlier language. |
| Empty no enrollment | `Keine passende Aufgabe im Moment.` | `Noch kein Lernpfad aktiv.` | Specific cause instead of vague absence. |
| Empty complete | `Du musst nichts künstlich erledigen.` | `Für den Moment ist alles in Ordnung. Du kannst später weitermachen.` | Reassuring without creating obligation. |
| Submit button | `Starten` on task screen | `Antwort prüfen` | Names the actual action. |
| Validation | `Fehler bei der Eingabe.` | `Gib eine Zahl ein.` | Local, actionable, no generic error. |
| Network error | `Etwas ist schiefgelaufen.` | `Die Verbindung ist abgebrochen. Deine Eingabe bleibt erhalten.` | Explains impact and reduces uncertainty. |
| Incorrect feedback | `Noch nicht ganz. Das ist gutes Review-Material.` | `Noch nicht ganz. Das ist ein guter Punkt für die nächste Wiederholung.` | Clearer next state with a constructive tone. |
| Unsure feedback | `Nicht sicher? Passt.` | `Unsicher markiert. Gute Entscheidung, das später noch einmal zu sehen.` | Confirms the choice as useful. |
| Skip feedback | `Für jetzt überspringen. Kein Problem.` | `Übersprungen. Du kannst die Stelle später wieder aufnehmen.` | Friendly and precise. |
| Return button | `Zurück zu Today` | `Zurück zu Heute` | German UI chrome should not mix route names unnecessarily. |
| Settings save error | `Speichern fehlgeschlagen.` | `Die Einstellung wurde noch nicht gespeichert. Versuch es bitte erneut.` | Clear object and warmer next action. |

## 12. Implementation Guidance

### Components To Build First

1. `AppShell`: narrow top bar, route outlet, utility area.
2. `Button`: primary, secondary, quiet, danger.
3. `Field`: label, input slot, helper, error.
4. `TodayAction`: action marker, title, metadata, action button.
5. `ProgressSummary`: compact evidence strip/panel.
6. `WorkSurface`: single task/review layout wrapper.
7. `ActionBar`: submit, unsure, skip with stable pending states.
8. `FeedbackResult`: result heading, body, optional evidence strip.
9. `EmptyState`: title, body, optional action.
10. `Toast`: background save/retry messages only.

### Tokens To Implement First

- Colors from Section 4.
- Radius tokens.
- Spacing tokens.
- Type roles.
- Focus shadow.
- Button heights: `40px` default, `44px` touch minimum.
- Work widths: `620px`, `760px`, `1040px`.

### Text Rules To Encode

- Translation keys live outside screen components.
- Button labels use action verbs.
- Empty states have max one body sentence.
- Frontend-owned errors have specific messages by error type.
- Forbidden-copy fixture test rejects pressure and reward words.
- German and English strings are both tested for wrapping on mobile.

### Priorities

1. Replace generic visual defaults with the token set and core components before building screens.
2. Implement Today without dashboard patterns: max three actions, asymmetric desktop layout, compact Progress Summary.
3. Implement Task/Review as one work surface with visible Unsure and Skip.
4. Implement Feedback with friendly, factual result copy and one return action.
5. Add i18n fixtures containing German and English app chrome.
6. Add component tests for forbidden copy, max-three actions, focus, and mobile wrapping.
7. Add B4-only components behind explicit contracts: Energy Mode, Snooze, Completion State, Mastery Moment, Skill-Map.

## 13. Acceptance Criteria

- UI screens do not look like a dashboard template or AI-tool demo.
- Today renders no more than three actions and no backlog list.
- Task and Review expose exactly one answer area and visible Submit, Unsure, and Skip controls.
- Progress Summary shows competence state only.
- Feedback contains no reward, loss, or pressure language.
- German and English app chrome use varied, context-specific copy.
- Empty, loading, validation, API error, conflict, and stale-review states have specific text.
- Design tokens are used by components instead of ad hoc colors and spacing.
- Mobile text wraps without overlap.
- Focus states are visible and tested.
- Existing functional requirements from the screen specs remain intact.
