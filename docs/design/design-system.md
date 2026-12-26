# HostMyMatch design system: "Matchnight"

- **Status:** v1, 2026-12-26 · **Owner agent:** ux-designer · **Scope:** web app (desktop, tablet, phone), later mobile apps
- **Product scope it serves (D10):** tournaments for organizers, casual match hosting, venue booking, for every
  sport and esport, and every role: player, captain, organizer, scorer, venue manager, fan.

## 1. What the research says

| Source | Lesson we take |
|---|---|
| EA SPORTS rebrand (Further) | One **signature device** (their "tunnel") unifies many sports; the typeface derives from it; a toolkit spans UI, motion and sound |
| EA SPORTS FC (Uncommon) | A strict **angle grid** (60°); a palette drawn from the stadium (Boot Black, Chalk White, Pitch Green, Turnstile Grey) |
| ESPN identity (2026) | **One owned colour, one owned angle** (7°), a speedline, motion as a core principle |
| Apple Sports | **Compact, heavy variable-width numerals** for scores; dense but readable grids; quiet segmented controls |
| Riot app | Multi-game in one interface; **four card sizes** so big moments read big |
| Instant eSports | Tab navigation; explicit **Live / Upcoming / Final** states; at-a-glance on top, depth below |

Our previous versions failed because each changed colours without **owning** anything. Matchnight owns three things:
the **12° angle**, the **Speedline** device, and **Volt** as the colour of action.

## 2. Brand

- **Name:** HostMyMatch. **Monogram:** an "H" built from two facing brackets, the shape of a match.
- **The 12° angle:** every slab, chip, tab indicator and crest edge is cut at 12°. It reads as motion and as a bracket line.
- **The Speedline:** three parallel bars at 12°, Blue → Volt, used as the brand mark's tail, section openers, live
  indicators and loading. It is the one decorative element; nothing else decorates.
- **Voice:** short, direct, sporty, never hype. "Report score", "Join match", "Book slot". Sentence case.

## 3. Colour

| Token | Hex | Use |
|---|---|---|
| `night` | `#090B10` | Page ground |
| `steel` | `#11151D` | Raised surfaces, cards |
| `concrete` | `#1A202B` | Inputs, hover, nested |
| `terrace` | `#262E3C` | Borders that must be seen, pressed |
| `line` | `#1F2633` | Hairlines |
| `chalk` | `#F3F5F0` | Primary text (15.9:1 on night) |
| `mist` | `#A9B1C1` | Secondary text (8.3:1) |
| `fog` | `#7C8597` | Tertiary text (5.0:1, smallest allowed) |
| `blue` | `#3D5BFF` | Brand, primary actions, selection |
| `volt` | `#D4FF3A` | Action and moment: live, winner, primary CTA on dark (ink text on volt 15:1) |
| `live` | `#FF3B30` | Live dot only |
| `win` / `upcoming` / `final` | `#2FD17A` / `#5B7CFF` / `#7C8597` | Match states (with labels, never colour alone) |
| `danger` | `#FF5C5C` | Destructive and errors |

Team and venue identities bring their own colours; the system stays neutral so every sport and club fits.
Light theme ships later as a full token set, not an inversion.

## 4. Type

- **Saira** (variable: width 50–125, weight 100–900): display, headings, numerals. Scores at width 62, weight 800.
  Headlines at width 75, weight 800. Wide, light labels are not used.
- **Inter Tight**: interface and body. 16 px body, 14 px dense UI, 13 px metadata minimum.
- Scale (1.25): 13 · 14 · 16 · 20 · 25 · 31 · 39 · 49 · 61 · 76. Display tracking −1 %, body 0.
- Numerals are always tabular.

## 5. Shape, space, depth, motion

- 4 px grid. Card padding 16 / 20 / 24 by size. Section spacing 48–80.
- Radius: 6 px on controls, 10 px on cards, with the 12° cut on hero slabs and chips only.
- Depth by surface lift (night → steel → concrete), never heavy shadows. Focus ring: 2 px Volt, 2 px offset.
- Motion: 180 ms ease-out for UI; one orchestrated hero entrance per page (Speedline sweep); live dot pulse.
  All motion stops under `prefers-reduced-motion`.

## 6. Components

App shell (top bar desktop, **bottom tab bar on phones**) · Speedline · Logo · Button (volt, blue, ghost, danger;
sm/md/lg; loading, disabled) · Icon button · Chip and status pill · Segmented control (Live / Upcoming / Results) ·
Tabs · Card in **four sizes** (hero, feature, standard, compact) · Match card · Tournament card · Casual-match card ·
Venue card · Team crest · Score display · Bracket · Standings table · Stat bar · Stepper (wizards) · Form field with
label, hint and error · Select · Toggle · Dialog and bottom sheet · Toast · Empty state · Skeleton · Avatar stack ·
Role badge.

## 7. Information architecture and flows by role

| Area | Who | Primary flow |
|---|---|---|
| **Home / Discover** | Everyone | Live now → featured tournaments → open casual matches near you → venues |
| **Play** | Player, captain | Find a match or tournament → Join / Register → My matches → Report or confirm score |
| **Host** | Organizer, casual host | Create tournament (stepper: Basics → Format → Entrants → Review) or Host a match (sport, time, place, spots) → Manage → Share |
| **Score** | Scorer | My assignments → big-button score entry (phone-first) → submitted for confirmation |
| **Venues** | Venue manager, everyone | List slots → Book → Host there |
| **Account** | Everyone | Profile, organizations, roles, invitations |

Navigation (phone bottom bar): **Home · Play · Host · Venues · Account**. Desktop top bar shows the same five.
Every screen designs: loading (skeleton), empty (with the next action), error (what happened and how to fix),
permission denied, offline, and the populated state.

## 8. Quality bar ("done" for UI)

Checked at 360, 768, 1280 and 1920 px · keyboard-only · contrast verified · reduced motion · no horizontal page
scroll · real or clearly fictional placeholder content, never fake statistics presented as real.
