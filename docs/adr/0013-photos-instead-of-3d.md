# ADR-0013: Photos instead of 3D, and one icon family

- **Status:** accepted
- **Date:** 2027-01-02
- **Deciders:** project owner (asked for the 3D to go, and for better photos and icons on every page), ux-designer
- **Related:** P3-018. Supersedes the 3D scene in ADR-0011. GSAP stays for the home page's scroll reveal.

## Context

ADR-0011 put a live 3D scene on the home page. The owner used it, found it odd, and asked for it to be removed.

## Problem

How should pages look lively and true to each sport without 3D, with one theme and one set of icons?

## Constraints

- One theme on every page, and WCAG 2.2 AA contrast.
- No cost. Every photo and icon needs a free licence and a known source.

## Alternatives considered

| Option | Why not |
|---|---|
| Keep the 3D and restyle it | The owner asked for it to go |
| Generated pictures | Real sport photos are more honest |
| Keep Lucide icons | Single tone, and the owner asked for a richer look |

## Decision

- Remove the 3D scene, Three.js and its types. No page uses 3D.
- Page headers show a photo of the sport or the setting. New photos are public domain files in `apps/web/public/photos/`,
  each with its source page in `apps/web/src/lib/photos.ts`.
- Use Phosphor icons (MIT licence) in their two-tone style, in place of Lucide. Sports it does not draw, such as badminton
  and judo, are drawn in the same style in `apps/web/src/lib/sport-icons.tsx`.

## Rationale

Photos show the real sport at once and need no graphics card. One icon family keeps the pages looking like one product.

## Consequences

The home page no longer loads a 3D library and looks the same on every device. Each new photo needs a licence check.

## Security implications

None new. Photos are served from our own site or the image host already allowed. Two packages leave and one arrives.

## Cost implications

0 now, 0 monthly.

## Reversibility

Easy. The 3D code is in the history at `8f4cf05`.

## Verification criteria

Page tests pass on desktop and phone, with no sideways scrolling from 320 to 1920 pixels.
