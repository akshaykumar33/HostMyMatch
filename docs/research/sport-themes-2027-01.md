# Sport themes research: badminton, martial arts and the Apple feel (January 2027)

Input for the theme system and logo replacement that follow "Matchnight" (`docs/design/design-system.md`).
All sources accessed 2027-01-01.

**How far to trust this:** most claims come from search excerpts of the linked pages, not from reading every page in
full. App reviews are individual opinions, not a survey. Lines marked *our reading* are design judgement, and
anything marked **unverified** still needs a check.

## 1. What changes in the plan

| Starting idea | Finding | New direction |
|---|---|---|
| Dojo uses brush texture | Brush-style Latin lettering is widely criticised as stereotype (§3) | No brush lettering. Draw on the mat: tatami joints, boundary lines, woven cloth |
| Dojo uses belt colours as accents | Belts mean rank in BJJ, and red and blue identify the athletes in karate (§3) | Belt colours appear only where they state a real rank; one neutral accent for the theme |
| Smash is "court green" | Green and blue are both standard, and dark backgrounds are a BWF requirement at the court ends (§2) | Deep court green on dark as the lead; the light version uses the court as colour blocks |
| Glass effects across the interface | Apple says to keep glass out of the content layer (§4) | Glass on navigation and sheets only; cards and scores stay solid |
| Motion library for page transitions | React 19.3, already installed, has stable view transitions (§5) | Built-in page transitions; Motion only for springs and gestures |

## 2. Badminton

**How the sport presents itself**

- The All England rebrand (monopo London) kept its heritage roundel, turned blue and green into neon green and
  electric blue with burnt orange, and cut the shuttlecock into repeating patterns. Headlines are bold italic sans.
  [monopo](https://monopo.london/work/yonex-all-england-brand-identity)
- England's National Badminton League uses a condensed headline font in roman and italic, and patterns taken from
  **shoe soles**. [TGDH](https://tgdh.co.uk/national-badminton-league)
- The BWF's own mark is a stylised shuttle holding the letters. [BWF](http://corporate.bwfbadminton.com/about)
- *Our reading:* shuttle logos, neon and bold italics are crowded territory. Court geometry and the shuttle's flight
  path (fast, then suddenly slow) are less used and suit motion.

**Physical facts we can design from**

- Areas behind the court ends must not be predominantly white or light, so players can see the shuttle; darker
  colours are recommended.
  [BWF facility specs](https://extranet.bwf.sport/docs/document-system/81/1466/1471/Section%205.3.4%20-%20Specs%20for%20Int_l%20Standard%20Facilities%20-%2026%20April%202026%20V3.0.pdf)
- Court lines are preferably white or yellow.
  [Laws of Badminton](https://extranet.bwf.sport/docs/document-system/81/1466/1470/Section%204.1%20-%20Laws%20of%20Badminton%20-%2026%20April%202025%20V5.0%20(2)%20.pdf)
- The fastest recorded hit is 565 km/h, by Satwiksairaj Rankireddy of India, under test conditions.
  [Yonex](https://www.yonex.com/news/rankireddy-and-tan-smash-guinness-world-records-title-with-the-fastest-badminton-hits)

**Scoring changes on 4 January 2027**

- Games go to 15, not 21. From 14-all a two-point lead wins, and at 20-all the next point wins. The interval moves
  to 8 points. 3×21 stays available as an alternate, and domestic organisers may choose an approved alternate.
  [BWF approval](https://bwfbadminton.com/news-single/2026/04/25/bwf-members-approve-3x15-scoring-system),
  [key changes](https://corporate.bwfbadminton.com/news-single/2026/04/26/key-changes-under-the-3x15-scoring-system)
- **Effect on us:** none today, because a best-of-three badminton result stores games won, not points per game
  (`packages/competition-engine/src/sports.ts`). Mockups must show 15-point games. When per-game points are added,
  organisers need a choice of 15 or 21.

## 3. Martial arts

**Competitor colours carry meaning, and differ by sport**

| Sport | Competitors | Source |
|---|---|---|
| Karate (WKF) | Red belt (aka), blue belt (ao); rank belts are not worn in the bout | [WKF rules 2026](https://www.wkf.net/files/pdf/documents/WKF_2026_Kumite_Competition_Rules_MASTER_COPY_V13FINAL.pdf) |
| Karate (Kyokushin style) | Red (aka), white (shiro) | [MartialMatch](https://martialmatch.com/en/help-center/karate-kumite-scoreboard) |
| Taekwondo | Red, blue | [MartialMatch](https://martialmatch.com/en/help-center/taekwondo-scoreboard) |
| Judo | White, blue | [IJF rules](https://78884ca60822a34fb0e6-082b8fd5551e97bc65e327988b444396.ssl.cf3.rackcdn.com/up/2026/01/IJF_Sport_and_Organisation_Rul-1769443746.pdf), [JudoManager](https://help.judomanager.com/portal/en/kb/articles/detail-menu) |
| Muaythai (WMC) | Red corner, blue corner | [WMC rules 2026](https://wmc.muaythai.sport/wp-content/uploads/2026/09/WMC-Rules-Regulations-2026.pdf) |
| Boxing | Red corner, blue corner | [World Boxing Competition Rules, March 2026, 13.5.1](https://worldboxing.org/wp-content/uploads/2026/10/World-Boxing-Competition-Rules-March-2026-v5.0.pdf), accessed 2027-01-01 |
| BJJ | Not fixed by the draw. When both gis match, the first athlete called wears a green and yellow belt | [IBJJF rules, June 2024](https://aajjb.com/wp-content/uploads/2024/10/2024JUN_IBJJF_Rules_EN.pdf), accessed 2027-01-01 |

So side colours belong to the **sport**, not the theme, and Dojo's accent must not be a red or blue that could be
mistaken for an athlete. Sides always carry a text label too, for colour-blind users.

**The mat is the strongest honest visual source**

- IJF tour mats are yellow (Pantone 123C) and red (1795C); WKF mats are blue and/or red one-metre puzzle squares
  with a different-coloured boundary ring. [IJF](https://78884ca60822a34fb0e6-082b8fd5551e97bc65e327988b444396.ssl.cf3.rackcdn.com/up/2026/01/IJF_Sport_and_Organisation_Rul-1769443746.pdf),
  [WKF tatami](https://www.wkf.net/approved/tatami/details/!/5/about-wkf)
- The WKF's December 2025 rebrand uses Big Shoulders and Archivo and a strict geometric mark.
  [WKF brand book](https://www.wkf.net/files/pdf/documents/WKF_BrandBookV12.pdf)
- *Our reading:* a one-metre square grid with a boundary ring gives Dojo a layout system, as the court does for
  Smash. Precision and restraint set it apart from the aggressive look common in fight promotion.

**What to avoid**

- "Chop suey" lettering: Latin letters imitating brush strokes, also sold as "karate fonts".
  [CNN](https://www.cnn.com/style/article/chop-suey-fonts-hyphenated/index.html),
  [Yu Li, 2025](https://journals.sagepub.com/doi/10.1177/14703572251328349)
- Red sun-ray patterns. They recall Japan's Rising Sun flag, which many Koreans associate with militarism, and
  taekwondo is Korean. [Choi and Park, 2023](https://journals.sagepub.com/doi/full/10.1177/21582440231170722)
- One "Asian" look for every art. Judo and karate are Japanese, taekwondo Korean, modern BJJ Brazilian, and boxing
  is none of these. "Dojo" is a Japanese word, so it is an internal theme name, not a label on a taekwondo or
  boxing page.

## 4. The Apple feel

- **Glass is for navigation, not content**, and should be used sparingly.
  [HIG: Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- **Motion is purposeful, brief, optional and cancellable**, and generally absent from interactions people repeat
  constantly. [HIG: Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
  For us: no flourish on every point a scorer taps; save the big moment for game, match and title.
- **Text should enlarge by at least 200 percent**, and springs tighten under Reduce Motion.
  [HIG: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- **Home-screen icon:** `apple-touch-icon` at 180×180, opaque.
  [Apple](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/ConfiguringWebApplications/ConfiguringWebApplications.html),
  [size guide](https://starck.studio/iconwright/guides/app-icon-sizes)

## 5. Tools

- **Page transitions:** `<ViewTransition>` is stable in React 19.3 and works in the Next.js App Router without
  configuration. Browser back and forward do not trigger it, and unsupported browsers simply skip the animation.
  [React](https://react.dev/blog/2026/09/09/react-19-3), [Next.js](https://nextjs.org/docs/app/guides/view-transitions)
- **Scroll effects:** CSS scroll-driven animation reached all major engines with Firefox 159 in October 2026. Older
  browsers need a static fallback. [Web features explorer](https://web-platform-dx.github.io/web-features-explorer/features/scroll-driven-animations)
- **Springs and gestures:** Motion with `LazyMotion` is about 5 kB for the first render, plus about 24 kB for
  animations or 38 kB with drag and layout, against about 33 kB for the standard component.
  [Motion](https://motion.dev/docs/react-reduce-bundle-size)

## 6. What players complain about in current apps

Single reviews, useful as warnings rather than statistics:

- **Smoothcomp:** hard to reach teammates' upcoming matches; no filter by belt, age or weight; the list jumps back to
  the top. [Google Play](https://play.google.com/store/apps/details?hl=en&id=com.smoothcomp.app),
  [App Store](https://apps.apple.com/us/app/smoothcomp/id6738053432)
- **Badminton4U (BWF):** draws are painful to scroll on a phone; yesterday's matches show instead of today's; results
  spoil the broadcast. [App Store UK](https://apps.apple.com/gb/app/badminton4u/id1573552810?l=en-GB),
  [App Store US](https://apps.apple.com/us/app/badminton4u/id1573552810)

**Design requirements from this:** "my next match" comes first; open on today; lists keep their place; a phone bracket
shows one round at a time instead of a shrunken desktop tree. Beauty that hides the next match fails.

## 7. Fonts and photos

Every font below is under the SIL Open Font License, checked in the
[Google Fonts repository](https://github.com/google/fonts/tree/main/ofl) metadata.

| Role | Candidates | Note |
|---|---|---|
| Smash headlines | Anybody, Sofia Sans Extra Condensed, Archivo | All have italics; Anybody and Archivo also vary in width |
| Dojo headlines | Familjen Grotesk, Archivo, Big Shoulders | Big Shoulders is the WKF's headline font, so it risks looking borrowed |
| Interface | Inter Tight (current), Instrument Sans, Onest | One interface font across all themes |
| Hindi, later | Teko, Mukta, Baloo 2, Noto Sans Devanagari | None of the headline candidates include Devanagari |

**Photos:** the Unsplash licence allows free commercial use without permission.
[Unsplash](https://unsplash.com/license) Searches for badminton, karate, judo and taekwondo return free photos mixed
with paid Unsplash+ ones, so each is checked individually. Candidates:
[badminton jump smash](https://unsplash.com/photos/badminton-player-jumping-in-indoor-court-sxwRpLJTuXc),
[tying a black belt](https://unsplash.com/photos/person-tightening-black-martial-arts-belt-FktPF6cwIWo),
[two fighters competing](https://unsplash.com/photos/two-fighters-competing-in-a-martial-arts-match-J26TT4wzMEE).
The licence does not settle consent of the people shown, so avoid identifiable children.

## 8. Brief for the visual options (next step)

1. **Three logo directions**, replacing the Volt "H". Each must work at 16 px and as an opaque 180 px icon, in one
   colour, and must not depend on a shuttle, fist or any single sport:
   - **Face-off:** two forms meeting across a gap, the moment before a match starts.
   - **Court and mat:** boundary lines from above that read as an "H" or "M".
   - **Bracket path:** two lines joining into one, the winner's route.
2. **Smash:** deep court green, shuttle white, line yellow; court-line layout; shuttle-arc motion, fast then slow.
3. **Dojo:** ink, undyed-cloth white, a tatami-straw accent; one-metre grid with a boundary ring; still, then one
   sharp move.
4. Both on a home page and a match page, phone and desktop, light and dark, with 15-point badminton games and
   correct side colours per martial art.

## 9. Still open

- Name and logo conflicts: no trademark search has been done (D9 in `.engineering/progress/decisions.md`).
- Whether real players and organisers prefer these themes. Nobody has been interviewed (P1-009).
