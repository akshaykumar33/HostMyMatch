# ADR-0011: Three.js and GSAP for a live 3D home page

- **Status:** accepted
- **Date:** 2027-01-02
- **Deciders:** project owner (asked for WebGPU, WebGL and GSAP, then approved starting this step with Three.js and GSAP), ux-designer
- **Related:** P3-013. Builds on ADR-0009 (themes) and ADR-0010 (Violet).

## Context

The owner's brief asks for a 3D landing page with a shuttlecock, a trophy, sports equipment, particles and scroll
movement. It also asks for WebGPU as an enhancement, a graceful fallback, and no 3D in forms or dashboards.

## Problem

How do we draw a live 3D scene without making the page slower to read, or broken for people whose device cannot run it?

## Constraints

Zero spend. WCAG 2.2 AA and reduced motion. The words and buttons must work before, during and without the 3D.
One codebase for WebGPU and WebGL.

## Alternatives considered

| Option | Strengths | Weaknesses | Cost (local / MVP / scale) | Reversibility |
|---|---|---|---|---|
| A. Three.js `WebGPURenderer` + GSAP ScrollTrigger | One set of materials for WebGPU and WebGL 2, falls back by itself, large community | About 400 KB extra on the home page, loaded late | 0 / 0 / 0 | Easy |
| B. Three.js `WebGLRenderer` only | Smaller and older, fewer surprises | No WebGPU, which the owner asked for | 0 / 0 / 0 | Easy |
| C. React Three Fiber | Scene written as components | Another library to learn and ship for one scene that React never updates | 0 / 0 / 0 | Medium |
| D. A recorded video | Cheapest to play | Cannot follow the theme, the pointer or the scroll; a large file | 0 / 0 / 0 | Easy |

## Decision

Option A, on the home page only.

- `apps/web/src/components/hero3d/` holds the scene. It is loaded with a dynamic `import()` once the browser is idle.
- Every object is built in code. There are no model or texture files, so the theme can recolour them.
- GSAP ties the flight to the scroll position and reveals cards below. It never changes how far the page scrolls.
- Motion stays the library for interface springs. CSS stays the first choice for simple entrances.

## Rationale

`WebGPURenderer` chooses WebGPU or WebGL 2 by itself, so there is one scene to maintain. React Three Fiber helps when
React state drives many objects; here a single frame function does. A video cannot wear eight themes.

GSAP is free, including commercial use, but it is not open source. Its licence forbids use in tools that compete with
Webflow's visual animation builder, which HostMyMatch is not
([standard licence](https://gsap.com/community/standard-license), accessed 2027-01-02). Three.js is MIT.

## Consequences

What a visitor gets when something is missing:

| Situation | Result |
|---|---|
| No WebGPU | The same scene on WebGL 2 |
| No WebGL either, or an error while starting | The Violet drawing |
| Data saver on | The Violet drawing, and the 3D code is never downloaded |
| The pause button | The scene holds still until it is pressed again (WCAG 2.2.2) |
| Reduced motion | One still picture, no scroll movement |
| Frames too slow | Fewer pixels; if still too slow, the scene stops moving |
| Tab hidden or scene scrolled away | Drawing stops |

- Shaders are compiled one object at a time (`compileAsync`). Compiling them all in the first frame froze the page.
- The canvas is decoration: hidden from screen readers and never clickable.

## Security implications

Two new dependencies, pinned to exact versions. No new input, network call or stored data.

## Cost implications

None.

## Reversibility

Easy: delete `hero3d/`, show `FieldArt` in its place, and remove three packages.

## Verification criteria

- `apps/web/e2e/hero3d.spec.ts` passes: normal start, WebGL fallback, no 3D at all, reduced motion, pausing.
- The home page shows no layout shift from the scene.
- No horizontal scroll at 360 to 1920 px in any theme.
