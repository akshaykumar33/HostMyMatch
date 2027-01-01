# ADR-0010: A violet house look, with sport themes kept for sport pages

- **Status:** accepted
- **Date:** 2027-01-02
- **Deciders:** project owner (supplied a UI brief and reference images, then approved this plan with "go ahead"), ux-designer
- **Related:** P3-012. Extends ADR-0009 and changes its default theme; the theme mechanism is unchanged.

## Context

ADR-0009 gave every sport its own look and used Court, the badminton look, for general pages. The owner's brief asks for
one recognisable HostMyMatch identity: violet, lavender, coral and mint, Manrope and Inter, rounded shapes, a new logo.

## Problem

How does the product get one identity without losing the looks that tell sports apart?

## Constraints

Zero spend. WCAG 2.2 AA. Saved visitor choices must keep working. Components use semantic tokens only.

## Alternatives considered

| Option | Strengths | Weaknesses | Cost (local / MVP / scale) | Reversibility |
|---|---|---|---|---|
| A. Violet as a theme and the default; sports keep theirs | One identity for the product, clear cues per sport, no component changes | Eight themes to check | 0 / 0 / 0 | Easy |
| B. Violet everywhere, sport themes removed | Simplest, strongest single brand | Loses approved work, and every sport looks the same | 0 / 0 / 0 | Medium |
| C. Keep Court as the default | Nothing to do | General pages look like a badminton product | 0 / 0 / 0 | n/a |

## Decision

Option A. **Violet** is the eighth theme and the default. Sport pages and tournaments still wear their sport's theme, and
visitors can still choose any theme for general pages. Inter replaces Instrument Sans as the interface font in every
theme. The logo is an H formed by two sides meeting, which also reads as a player with both arms up.

Two colours from the brief are changed because they fail the contrast rule:

| Use | Brief | Contrast | Used instead |
|---|---|---|---|
| Muted text on the page background | `#8986A6` | 3.28, needs 4.5 | `#625F85` for text; the original stays for control borders |
| White text on coral | `#FF786F` | 2.57, needs 4.5 | Coral is used in pictures only, never behind white text |

## Rationale

A reuses the theme system as designed: one CSS block, one drawing, one line in `themes.ts`. B would discard the cue that
tells a karate bracket from a football one at a glance.

## Consequences

- Visitors who never chose a theme see Violet. A saved choice is unchanged.
- Without JavaScript every page is Violet, dark.
- Themes with a picture (Violet, Cloud, Candy) give it clear space. Themes with a playing surface run it behind the text.

## Security implications

None. No new input, dependency or stored data.

## Cost implications

None. Manrope and Inter are open licensed and self-hosted by Next.js.

## Reversibility

Easy: change `DEFAULT_THEME` and the `:root` selector back to Court.

## Verification criteria

- The contrast check passes for every theme and mode.
- No horizontal page scroll at 360 to 1920 px.
- A saved theme survives the change of default.
