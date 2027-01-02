# HostMyMatch design system: one product, many surfaces

- **Status:** v3.0, 2027-01-02 · **Decisions:** [ADR-0009](../adr/0009-theme-system.md), [ADR-0010](../adr/0010-violet-house-look.md), [ADR-0011](../adr/0011-live-3d-home-page.md), [ADR-0012](../adr/0012-one-theme-on-every-page.md) · **Research:** [sport themes](../research/sport-themes-2027-01.md)
- **Replaces:** v1 "Matchnight" (dark only, 12° angle, Speedline, Volt), kept in git history
- **Scope:** web app on desktop, tablet and phone

## 1. The idea

One product, one look. HostMyMatch is calm and professional: pale headers, white cards, violet only where you act. A
little cuteness keeps it friendly. Sports differ by icon and by a faint drawing of their playing surface, to real scale.

## 2. Brand

- **Mark:** an H formed by two sides leaning in to meet. The head above turns it into a player with both arms up. Source:
  `apps/web/src/components/brand.tsx`. Icon files come from it with `node scripts/icons.mjs`.
- **Name on screen:** HOST MY MATCH beside the mark. **Taglines:** "Host. Play. Compete." and "Every match has a story."
- **Voice:** short, direct, sentence case. "Enter the result", "Create tournament". No release codes on screen.

## 3. Themes

| Theme | Inspired by | Field | Headline font | Corners | Signature movement |
|---|---|---|---|---|---|
| Violet (default) | The house look | Pale lavender, deep indigo in dark mode | Bricolage Grotesque, sentence case | 14 / 24 px | A trophy, shuttle and ball float slowly |
| Court | Badminton, tennis, table tennis, pickleball, padel | Court green | Anybody, wide italic capitals | 6 / 10 px | A shuttle leaves fast and drops slow |
| Mat | Karate, taekwondo, judo, BJJ, boxing | Fresh tatami | Familjen Grotesk, sentence case | Square | Two athletes step to their marks |
| Stadium | Football, cricket, basketball and other teams | Floodlit blue | Saira, condensed italic capitals | Rounded | A passing move across the pitch |
| Arena | Esports | Purple | Big Shoulders capitals | Large | The winner's route through a bracket |
| Board | Chess, carrom | Walnut | Bricolage Grotesque, sentence case | Small | A knight's route |
| Cloud | Playful | Morning sky | Fredoka, sentence case | Extra round | Smiling clouds drift |
| Candy | Playful | Strawberry milk | Baloo 2, sentence case | Extra round | A happy shuttlecock bobs |

Values live in `apps/web/src/app/themes.css`. The visitor's theme covers every page, in
light, dark or automatic mode. No page overrides it (ADR-0012).

**Cuteness has a budget:** one live scene on the home page, one small drawing in general page headers, none in forms,
tables or brackets.

**Two rules that are easy to break:**

- **Athlete colours are not theme colours.** Karate is red and blue, judo white and blue. They come from the sport profile,
  always appear with their name, and never change with a theme.
- **No costume.** No brush lettering, rising suns or belt colours as decoration. Belts state a rank; they are not an accent.

## 4. Tokens

Components use only these names, never raw colours:

| Group | Tokens |
|---|---|
| Ground | `ground`, `surface`, `surface-2`, `surface-3`, `line`, `line-strong` |
| Text | `ink`, `ink-2`, `ink-3` |
| Action | `accent`, `accent-ink` (text on it), `accent-text` (accent used as text) |
| Field | `field`, `field-ink`, `field-mark` |
| State | `win`, `upcoming`, `danger`, `final`, always with a word |
| Shape | `rounded-ctl`, `rounded-card` |

A photo with text on it carries `data-mode="dark"`, so it stays dark in light mode.

## 5. Type

Figtree for the interface, one headline font per theme. Unbounded is lettering only: the logo and the large name in the footer. (The owner asked for livelier fonts than the brief's Manrope and Inter.) Headlines, names and scores use `.headline`, `.display`
and `.score`, which follow the theme. Page titles are 36 to 60 px and section titles 30 px; only the home page goes larger. Body is 16 px. Numerals are tabular.

## 6. Motion

- CSS for entrances and press feedback. Motion (the library) for springs that follow a finger or can be interrupted:
  navigation pill, score roll, draggable sheet, champion moment. React view transitions between pages.
- One signature movement per theme, played once. Nothing loops except the live dot and the slow float
  of the Violet, Cloud and Candy pictures, which stops with reduced motion.
- No page uses 3D (ADR-0013). Page headers show a photo; each photo's licence and source is in `src/lib/photos.ts`.
- GSAP is for movement tied to scrolling, only on the home page. It never changes how far the page scrolls.
- With reduced motion, movement is removed and a short fade remains.
- Translucent glass is for navigation only. It turns solid when the visitor asks for less transparency.

## 7. Components

**Native controls stay native.** Dropdowns, switches, number fields, text fields and scrollbars are real HTML controls
dressed in `apps/web/src/app/controls.css`, so keyboard, screen reader and form behaviour come from the browser. The open
dropdown list follows the theme where `appearance: base-select` exists (Chrome and Edge 135+, Safari 27+); Firefox keeps
its own list. A `NumberField` needs `<label htmlFor>`: a wrapping label would name its minus button.

Top bar and floating phone tab bar · Appearance menu · PageHero · FieldArt · Photo · SportIcon · SportTile (the icon on its
sport family's colour) · ExplorerTree (the host area's folders) · SideTag · ScoreField
(type or tap) · Flip (rolling number) · Bracket (one round at a time on phones) · Scoreboard · StatusChip · buttons
(`btn-accent`, `btn-quiet`, `btn-field`, `btn-danger`) · report sheet.

Icons are Phosphor, two-tone, filled for the current page. Do not mix in another set.

## 8. Information architecture and flows by role

| Area | Who | Primary flow |
|---|---|---|
| **Home / Discover** | Everyone | Live now → featured tournaments → open casual matches near you → venues |
| **Play** | Player, captain | Find a match or tournament → Join / Register → My matches → Report or confirm score |
| **Host** | Organizer, casual host | Create tournament (stepper: Basics → Format → Entrants → Review) or Host a match (sport, time, place, spots) → Manage → Share |
| **Score** | Scorer | My assignments → big-button score entry (phone-first) → submitted for confirmation |
| **Venues** | Venue manager, everyone | List slots → Book → Host there |
| **Account** | Everyone | Profile, organizations, roles, invitations |

Navigation (phone bottom bar): **Home · Explore · Play · Host · Account**. Venues is linked from the home page and the footer until booking exists. Desktop top bar shows the same five.
Every screen designs: loading (skeleton), empty (with the next action), error (what happened and how to fix),
permission denied, offline, and the populated state.

## 9. Quality bar ("done" for UI)

Checked at 360, 768, 1280 and 1920 px · light and dark · keyboard · `node scripts/contrast.mjs` passes · reduced motion ·
no horizontal page scroll · invented content is labelled "Example", real results name their source.
