# ADR-0012: One quiet theme on every page

- **Status:** accepted
- **Date:** 2027-01-02
- **Deciders:** project owner ("the theme should be spread same across whole app, every page, and professional, not so heavy, but just cuteness"), ux-designer
- **Related:** P3-014. Supersedes the part of ADR-0009 and ADR-0010 that gave each sport page its own theme, and the full-width opening first built under ADR-0011. The theme mechanism, the Violet palette and the 3D libraries stay.

## Context

Sport pages, tournaments and the World Cup replay each changed the whole page's colours, fonts and corners. The owner
saw the result and asked for one consistent, lighter look.

## Problem

How do pages feel like one professional product, while a visitor can still tell a judo event from a football one?

## Constraints

Zero spend. WCAG 2.2 AA. The theme picker stays, because the owner asked for several themes earlier.

## Alternatives considered

| Option | Strengths | Weaknesses | Cost (local / MVP / scale) | Reversibility |
|---|---|---|---|---|
| A. One theme everywhere; sports differ by icon and a faint court drawing | Consistent, calm, less code | Sports are less vivid | 0 / 0 / 0 | Easy |
| B. Same fonts and shapes, a tint per sport | Keeps some sport colour | Still changes colour from page to page, which is the complaint | 0 / 0 / 0 | Easy |
| C. Remove the other themes too | Least to maintain | Removes a feature the owner asked for | 0 / 0 / 0 | Medium |

## Decision

Option A.

- The visitor's theme, Violet unless they choose another, covers every page. No page can override it.
- Violet headers are pale lavender in light mode and deep indigo in dark mode. Full violet is kept for the logo, buttons
  and links.
- Headlines are smaller, and one size per level across pages.
- Cuteness has a budget: one live scene on the home page, one small drawing in general page headers, nothing in forms,
  tables or brackets.
- Team colours and the red and blue sides stay. They are information, not decoration.

## Rationale

Changing everything between pages hides what stays the same, which is the product. An icon and a drawn playing surface
identify a sport without changing the controls around them.

## Consequences

- `usePageTheme` and `PageTheme` are gone. Only the theme picker's tiles carry a theme of their own.
- `themeForFamily` became `surfaceForFamily`: it picks a drawing, never colours.
- The home page scene is smaller, and phones leave out the gloves.

## Security implications

None.

## Cost implications

None.

## Reversibility

Easy. Themes are still one attribute on one element.

## Verification criteria

- A browser test visits eleven pages and finds the same theme on each, with no override inside the page.
- The contrast check passes, including Violet's header colours in both modes.
