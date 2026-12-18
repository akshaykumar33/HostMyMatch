# Competitor profiles

- **Researched:** 2026-12-18 · **Agent:** product-strategist · **Task:** P1-001 · **Status:** first pass
- **Method:** public web only. Direct fetches of vendor pages, falling back to web search when pages blocked automated
  access or rendered with JavaScript. No logins, no accounts, no contact with vendors.

## Read this first: evidence quality

| Label | Meaning |
|---|---|
| **V** | Stated on the vendor's own site, blog, help centre or app-store listing (URL is the vendor's) |
| **S** | Stated by a third party (review site, comparison blog, press). Plausible, **not verified** with the vendor |
| **U** | Unverified or not found |

**Limitation that applies to the whole document:** most facts were gathered through a web-search tool that summarises
the pages it lists. The URLs are real search results, but a summary can misquote a page. **Every price must be re-checked
on the vendor's pricing page before it is used in a pricing decision** (task P1-008). Direct fetches failed for
challonge.com/pricing (HTTP 403), faceit.com (HTTP 403) and toornament.com (content did not render).

---

## Esports and general bracket platforms

### Challonge
- **Positioning:** bracket generator and tournament host for games and casual competitions. **V** [challonge.com](https://challonge.com/)
- **Formats:** single and double elimination, round robin, Swiss, group stage feeding a final stage, two-stage leagues
  (round-robin season + single-elimination playoffs), "Grand Prix" cumulative races. **V** [features](https://challonge.com/features/tournaments)
- **Pricing:** Premier reported at $6.99/month, up to 512 participants, Stripe-based paid registration with no Challonge fee,
  embeddable themed brackets, file attachments up to 25 MB. **V (via search summary)** [pricing](https://challonge.com/pricing), [help](https://help.challonge.com/pricing)
- **Strength:** fastest path from zero to a bracket; broad format support. **Weakness (inferred):** shallow on team, venue and
  league operations.

### Toornament
- **Positioning:** esports competition management for communities, organizers and game studios. **V** [blog](https://blog.toornament.com/2022/10/update-of-toornaments-subscription-plans/)
- **Pricing (reported):** free tier; Boost €19 per tournament; Community €19/month annual or €29 monthly; Arena from €229/month
  annual or €299 monthly; white label for game studios reported at €2,199/month. **S** [softwaresuggest](https://www.softwaresuggest.com/toornament), [netgen comparison](https://www.netgen-esports.com/compare/netgen-vs-toornament) (a competitor's page: treat with care)
- **API:** organizer API for competition data, enabling custom tools and white-label sites. **S** [apis.io](https://apis.io/providers/toornament/)
- **Strength:** API-first, studio-grade. **Weakness:** costly once branding matters.

### start.gg
- **Positioning:** "Community through competition"; tournaments, rankings, fantasy, shop, developer portal. **V** [start.gg](https://www.start.gg/)
- **Fees:** 6% platform fee on paid online registrations, added on top for attendees, from 14 Feb 2025; cash at venue and free
  events exempt. **S** [tech-insider](https://tech-insider.org/start-gg-vs-challonge-vs-battlefy-2026/), corroborated by an organizer's post [CEO Gaming on X](https://x.com/CEOGaming/status/1890191082635555260)
- **Ownership:** reported to have separated from Microsoft and become independent. **S** [dashfight](https://dashfight.com/news/start-gg-splits-away-from-microsoft-introduces-new-registration-fees-6993)
- **Strength:** dominant in the fighting-game community; strong registration. **Weakness:** fee backlash shows price sensitivity.

### Battlefy
- **Positioning:** esports tournament discovery and management; services for publishers and brands. **V** [battlefy.com](https://battlefy.com/), [services](https://battlefy.com/services)
- **Features (reported):** seeding, check-in, region controls, Discord linking, embeddable bracket and registration widgets,
  game integrations with automated score reporting, white-label portal. **S** [getrivals](https://getrivals.com/blog/best-esports-tournament-platforms-2026/)
- **Pricing:** free basic use; enterprise pricing not public. **S** [capterra](https://www.capterra.com/p/242124/Battlefy/)

### FACEIT
- **Positioning:** competitive gaming platform with matchmaking, anti-cheat, hubs and tournaments. **S**
- **Organizer model:** partner programme with organizer subscriptions; hubs as independent leagues, some paid. **V** [FACEIT support](https://support.faceit.com/hc/en-us/articles/360000738470-FACEIT-Partner-Program)
- **Player subscription:** reported around $10–13/month. **S** [creatoreconomytools](https://creatoreconomytools.com/tool/faceit)
- **Strength:** proprietary anti-cheat and matchmaking are a moat. **Relevance:** HostMyMatch should **not** compete on
  anti-cheat; integrate or stay game-agnostic.

### Matcherino
- **Positioning:** crowdfunded prize pools for community esports. **V** (tournament pages on [matcherino.com](https://matcherino.com/t/guildlock))
- **Fees:** per-tournament configuration; examples show a registration fee split from the prize-pool portion. Exact platform
  take **U**.
- **Relevance:** crowdfunded and sponsor-matched prize pools are a differentiator worth borrowing.

### Game.tv
- **Positioning:** "Tourney" Discord bot running tournaments inside Discord servers. **V** [how to use Tourney](https://www.game.tv/how-to-use-tourney)
- **Funding:** $25M round announced 2019. **S** [PRWeb](https://www.prweb.com/releases/game-tv-closes-25m-round-to-bring-esports-to-discord-twitter-and-facebook-889977868.html)
- **Current status:** **U** — no 2025–2026 evidence found of active development.
- **Relevance:** meeting players inside Discord (and WhatsApp in India) beats asking them to install another app.

## Sports clubs, leagues and federations

### CricHeroes
- **Positioning:** "world's number 1 cricket-scoring app"; scoring free. **V** [App Store](https://apps.apple.com/us/app/cricheroes-cricket-scoring-app/id1222844050)
- **Features:** ball-by-ball scoring and commentary, tournament pages with points tables and leaderboards, NRR calculator,
  live streaming, highlights, downloadable PDFs. **V** [blog](https://blog.cricheroes.com/what-is-cricheroes-pro/)
- **Pricing:** PRO reported at $9.99/month or $24.99/year; per-match stream purchases. **V (App Store, via summary)**
- **Strength:** deep single-sport depth and network effects in India. **Weakness:** cricket only.

### CricClubs
- **Positioning:** free cricket league management with live scoring. **V** [cricclubs.com](https://cricclubs.com/premiumFeatures.do)
- **Pricing:** free basic portal; Essentials $100, Premium $300 (period **U**); Enterprise custom with REST APIs and dedicated apps. **V** [pricing](https://cricclubs.com/pricing.do)
- **Relevance:** league-season workflows (registration → schedule → scoring → stats) are the bar for "league" support.

### Tournament Software (Tournament Planner / League Planner)
- **Positioning:** Dutch vendor of desktop and online planners used by federations (BWF, LTA, KNLTB, Tennis Australia
  reported as customers). **S** [judgemate comparison](https://www.judgemate.com/en/sports/badminton/alternatives/tournament-planner)
- **Features:** draws, seeding, scheduling, live results, rankings, licences, federation file exchange. **S**
- **Relevance:** federation-grade rules and ranking integration are a high bar and a strong moat for B2B.

### Playo
- **Positioning:** India's largest sports community app (5M+ users claimed): venue booking for 50+ sports, games with nearby
  players, events, coaches, Karma points. **V** [Google Play](https://play.google.com/store/apps/details?id=com.techmash.playo&hl=en_IN), [blog](https://blog.playo.co/sports-booking-app-india/)
- **Relevance:** owns the amateur-player and venue relationship in Indian cities; tournament operations are light.
  **Partner, not just competitor**: venue availability is an integration opportunity.

### LeagueApps
- **Positioning:** youth sports club and league management (US). **V** [leagueapps.com](https://leagueapps.com/youth-sports-management-platform/)
- **Pricing:** no subscription; transaction-based processing reported at about 4–5.5% plus website fee. **S** [thefuturesapp](https://www.thefuturesapp.com/news/youth-sports-software-pricing)
- **Relevance:** payment-aligned pricing ("we earn when you earn") is credible for organizers.

### TeamSnap
- **Positioning:** team and club management. **V** [pricing](https://www.teamsnap.com/pricing)
- **Pricing:** Free (roster up to 15), Premium ~$10.83/month, Ultra ~$13.75/month per team billed annually; clubs on
  quote-based "TeamSnap ONE". **V (via summary)**
- **Relevance:** sets expectations for availability, messaging and parent communication.

### SportsEngine (NBC Sports)
- **Positioning:** enterprise youth-sports suite: HQ (league management), Motion, Play (streaming), Tourney, AES. **V** [HQ](https://www.sportsengine.com/hq/)
- **Pricing (reported):** from $79/month (Express), $129/month (Premium), $2,199/year (Pro). **S** [softwareadvice](https://www.softwareadvice.com/club-management/sportsengine-profile/)
- **Relevance:** proof that "one suite" wins enterprise buyers; also shows the US-centric gap (background checks, US payments).

## Events and hackathons

### Eventbrite
- **Fees (reported):** 3.7% + $1.79 per paid ticket plus 2.9% processing (US); free events no fee. **S** [checkoutpage](https://checkoutpage.com/blog/eventbrite-fees); official package page [eventbrite.com](https://www.eventbrite.com/organizer/compare-packages/) not fetched.
- **Relevance:** ticketing and discovery benchmark; no competition engine.

### Unstop
- **Positioning:** Indian student opportunities platform: 21,000+ competitions, 2,500+ hackathons; employer-branding hackathons with
  assessments and proctoring. **V** [unstop.com](https://unstop.com/blog/organizing-a-hackathon-on-unstop), counts **S** [medium](https://medium.com/@nayankamal305/unstop-2026-21-000-competitions-and-hackathons-for-indian-students-how-to-use-it-well-cfd62a1a8ffd)
- **Relevance:** dominant for college/corporate competitions in India; hiring is the revenue engine.

### Devpost
- **Positioning:** hackathon hosting with registration, submissions, multi-round judging and voting. **V** [devpost](https://info.devpost.com/product/public-hackathons)
- **Pricing:** student hackathons free; enterprise and managed services quote-based. **S** [hackathonhost](https://hackathonhost.com/articles/hackathon-platform-pricing-comparison)
- **Relevance:** judging rubrics and submission review are a "competition format" HostMyMatch should model generically.

## Additional competitors discovered

| Name | Why it matters | Evidence |
|---|---|---|
| Hudle | Venue and event-organizer management app; 1,500+ Indian sports clubs claimed | **V** [Google Play](https://play.google.com/store/apps/details?id=com.hudle.partner.app&hl=en_IN) |
| KheloMore | Venue booking and pick-up games across Indian cities | **V** [Google Play](https://play.google.com/store/apps/details?id=com.khelomore.pnp&hl=en_IN) |
| Netgen | White-label esports platform positioned against Toornament | **V** (its own comparison page) |

Not yet researched (candidates for a second pass): HackerEarth (hackathons), Tourneymachine (US youth tournaments),
Spond (club management, Europe), LeagueRepublic, Swiss-pairing tools for chess (e.g. federation pairing software).
