# ADR-0009: Theme packs as CSS custom properties

- **Status:** accepted
- **Date:** 2027-01-01
- **Deciders:** project owner (approved the plan, then left the design choices open: "go ahead as per your choice whole revamp"), ux-designer
- **Related:** P3-007, P3-008, ADR-0008, `docs/research/sport-themes-2027-01.md`

## Context

HostMyMatch serves every sport, but had one dark look for all of them. The owner wants badminton and martial arts to
lead, each with its own character, plus light mode and an Apple-like feel.

## Problem

How can one product change its look by sport without becoming several products to maintain?

## Constraints

Zero spend. Phones on slow networks. WCAG 2.2 AA. Pages are prerendered, so the server does not know the visitor's
choice. New sports are data (ADR-0008), and adding one must not need new screens.

## Alternatives considered

| Option | Strengths | Weaknesses | Cost (local / MVP / scale) | Reversibility |
|---|---|---|---|---|
| A. CSS custom properties chosen by `data-theme` and `data-mode` | No runtime cost; nests, so one page can show several themes; works before JavaScript | Plain CSS gives no type checking of values | 0 / 0 / 0 | Easy |
| B. Theme objects through a React provider | Typed | Needs client rendering, flashes on load, cannot restyle server components | 0 / 0 / 0 | Medium |
| C. Separate designs per sport | Most freedom | Every screen built and tested several times | High effort | Hard |
| D. Keep one look | Nothing to do | Does not meet the goal | 0 / 0 / 0 | n/a |

## Decision

Option A, with five packs: **Court** (racket), **Mat** (martial arts), **Stadium** (team sports), **Arena** (esports)
and **Board** (chess, carrom). Each pack sets colours for both modes, one headline font, corner shape and a playing
surface drawn to scale. Layout, components and the interface font are shared. A sport's family picks its theme.

Visitors choose light, dark or automatic, and a theme for general pages. Tournaments wear their sport's theme.
Competitor colours (red and blue, white and blue) belong to the sport and are never theme tokens.

## Rationale

Only A works with prerendered pages and nests, which lets the home page show sports side by side. The missing type
checking is covered by `apps/web/scripts/contrast.mjs`, which checks every theme and mode.

## Consequences

- A new theme is one CSS block, one surface drawing and one line in `themes.ts`.
- Components may use semantic tokens only. A raw colour breaks in some theme.
- A small inline script sets the saved choice before first paint. Without JavaScript the page is Court, dark.
- The "Matchnight" identity (12° angle, Speedline, Volt as the one action colour) is retired.

## Security implications

The inline script is a constant with no user input. A future Content Security Policy must allow it by hash. Only two
known values are read from browser storage, and unknown values are ignored.

## Cost implications

None. Fonts are open licensed and self-hosted by Next.js.

## Reversibility

Easy: removing the `data-theme` attribute leaves every page in Court.

## Verification criteria

- The contrast check passes for every theme and mode.
- No horizontal page scroll at 360 to 1920 px.
- Adding a sport needs no theme work. If it does, revisit the family mapping.
