# Decisions

Why Strboard is built the way it is. Add a row when a decision changes; never delete one.

| Date | Decision | Why |
|---|---|---|
| 2026-12-19 | Rebuild as one React Router 8 app, replacing Vue 3 and Kotlin/Spring | Cyrus asked for one standard stack across his projects (shared with Doodalio). One language and one container instead of two codebases. |
| 2026-12-19 | React Router 8.5.5, not 7 | 8 is current; it is 7's framework mode with the v8 flags made default. |
| 2026-12-19 | TypeScript 6.0.3, not 7 | Matches spacion-19; typescript-eslint targets the 6 line. |
| 2026-12-19 | PixiJS 8 for the sky | The 2022 sky was PixiJS 6; the sprite logic carried straight over. |
| 2026-12-19 | Server-Sent Events instead of a WebSocket | The count and new-star pings only flow one way. The 2022 socket held a server thread per tab in a sleep loop. |
| 2026-12-19 | Star number is the primary key | `count() + 1` in 2022 let two posts share a number. Restored stars keep theirs. |
| 2026-12-19 | Drop stored IP addresses; daily salted hash instead | The privacy policy always said no personal data was collected. The restore drops every 2022 address. |
| 2026-12-19 | Held stars look sent | Telling the poster invites rewording until the screen is beaten. |
| 2026-12-19 | Proof of work, self-hosted (altcha-lib), not a captcha service | No third party sees a visitor, and no puzzle for people. |
| 2026-12-19 | Word list from the environment, not the repo | The repo is public; the list is easier to change without a deploy. |
| 2026-12-19 | Age 13 and over, as in 2022 | Cyrus's call. |
| 2026-12-19 | Domain strboard.icdtea.com for now | Cyrus no longer holds strboard.io. |
| 2026-12-19 | Contact: @icdteas and dev@cyrusmcc.com | Cyrus's call. |
| 2026-12-19 | tsx is a runtime dependency | Migrations run with it at container start. |
| 2026-12-19 | The look is "old web, new sky": bevelled 90s windows, an LCD hit counter, a ticker and 88x31 badges around the same sky | Cyrus picked it from three directions (a glow-up of 2022, this, an observatory chart). It leans into the guestbook nature of the site and gives it a look people remember. |
| 2026-12-19 | Silkscreen, VT323 and Ubuntu replace Techna Sans, self-hosted through @fontsource | The chosen look's type. All three are open licences (OFL, UFL) and bundled, so no font comes from a CDN. |
| 2026-12-19 | Live stream also says how many skies are open | Feeds the ticker ("3 travelers are stargazing"). A count of open connections only, nothing about who. |
| 2026-12-21 | Keep Newake for the wordmark | Cyrus licensed it for Strboard in 2022. |
| 2026-12-21 | Blocked words match from the start of a word | Matching anywhere, as in 2022, held "suspicious" for one slur and "description" for "script". |
| 2026-12-21 | The 2022 word list, minus links and identity terms, plus self-harm incitement and a few slurs | Links are already held by the link screen; "homo" and "dyke" would hold queer people describing themselves. Against the 749 visible 2022 stars the list holds two, both fit for review. |
| 2026-12-22 | The site's own host is in `allowedActionOrigins` | Traefik ends TLS and react-router-serve does not trust forwarded headers, so the server sees `http://` while browsers send an `https://` Origin. React Router's cross-site check refused the admin sign-in and moderation forms until the host was listed. Star posts go to `/api` routes, which the check does not cover. |

## Pins

Exact versions, shared with the other projects: Node 24, npm 12, react 19.3.1, react-router 8.5.5,
vite 8.4.4, vitest 5.1.2, tailwindcss 4.3.5, typescript 6.0.3, drizzle-orm 0.45.4, postgres 4.3.0,
zod 4.6.7, pixi.js 8.24.0, @playwright/test 1.63.0. Strboard's own: @fontsource/silkscreen,
@fontsource/vt323 and @fontsource/ubuntu 5.3.1. Bump deliberately, one at a time.

## Known and accepted

- `npm audit` reports a moderate esbuild advisory through drizzle-kit's dev-only toolchain. It affects
  esbuild's dev server, which nothing here runs. Revisit when drizzle-kit updates.

## Open

- **AI safety screen.** Planned as a second screen pass for spam and AI filler; not built yet.
