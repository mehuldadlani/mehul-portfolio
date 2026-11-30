# Product

## Register

brand

## Users

Recruiters, engineering hiring managers, founders, and fellow builders who land on Mehul Dadlani's personal site. They arrive from a resume link, a GitHub profile, a LinkedIn DM, or a hackathon intro. Most scan for 20-40 seconds: they want to know quickly "what is this person exceptional at, and is the work real?" A smaller set (potential collaborators, crypto-native teams) read deeper into the project and hackathon story.

## Product Purpose

A personal portfolio that tells a recruiter, in the first screen and without JavaScript, who Mehul is (product engineer), where he works now (Confido Health), what he is good at (products end to end: mobile, native and the release train behind them) and where the CV is. One scroll later it shows the receipts, each linked to its proof: a 100K+ install app, 50+ production releases, a Mac browser with 2,600+ tests, five hackathon and CTF podiums. Success is a visitor who can repeat the positioning line and believes it.

## Brand Personality

An instrument: confident, tactile and a little playful. The direction is called Signal. Voice is plain and specific, numbers over adjectives. Three words: **engineered, tactile, direct**. It should feel like a well-made device you want to pick up and press, while reading as fast as a timetable.

## Anti-references

- Generic "dev portfolio template" sites (gradient hero, three identical project cards, skill progress bars).
- The Web3 cliche: purple/violet neon glow, holographic gradients, crypto-bro maximalism.
- The security cliche: matrix-green terminal rain, hacker-hoodie imagery.
- SaaS landing-page scaffolding: an uppercase tracked eyebrow above every section, big-gradient-number metric cards, "Trusted by" logo theatre.
- Anything that reads "AI generated default" on sight.

## Design Principles

1. **Show the receipts.** Hard, verifiable numbers, each linked to its source. `lib/content.ts` is the only source of words and numbers.
2. **One signal.** Graphite, paper and a single chartreuse signal colour. On paper it is a highlight behind ink, never text.
3. **Controls that do something.** The dial, the switch, the palette and the invert button all change the page. No decoration pretending to be data.
4. **Recruiter first, play second.** Role, company, positioning, résumé and email are static HTML in the first viewport; the fun is progressive enhancement.
5. **One entrance.** The name resolves once. After that, motion is only feedback.

## Accessibility & Inclusion

WCAG AA minimum for all text (body >= 4.5:1, large text >= 3:1); target AAA for primary copy. Full `prefers-reduced-motion` support: the entrance, the invert wipe, smooth scrolling and the progress line are all removed. Keyboard-navigable, visible focus states, semantic landmarks, and meaningful alt text. The signal colour is never the sole carrier of meaning: every status LED sits next to its text label. Sound is opt-in and off by default.
