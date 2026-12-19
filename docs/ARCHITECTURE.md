# Architecture

One Node process serves the page, the JSON API, the live stream and the share cards. Postgres holds
the stars and reports. Nothing else runs.

```
browser ──► React Router (react-router-serve)
             ├─ /, /star/:id        home.tsx: server-rendered board, first batch of stars
             ├─ /api/stars/random   8 random visible stars and the visible total
             ├─ /api/stars/:id      one star, its visible parent and up to 6 visible replies
             ├─ /api/stars   POST   send a star (proof of work, rate limit, safety screen)
             ├─ /api/reports POST   report a star (3 distinct reporters hold it)
             ├─ /api/challenge      a proof-of-work challenge
             ├─ /api/live           Server-Sent Events: count, new-star
             ├─ /api/health         database reachable
             ├─ /card/:id           1200x630 PNG for link previews
             └─ /admin, /admin/login, /admin/logout   review queue behind a password
```

## Request path

`app/root.tsx` middleware puts the process's `Services` (`app/server/services.server.ts`) into router
context: the Drizzle client, the live bus, the proof-of-work issuer, the rate limiters and the compiled
word list. Routes stay thin and call feature modules with those services.

## Features

| Folder | What it owns |
|---|---|
| `app/stars/` | Shared rules and schemas (`rules.ts`), reads (`queries.server.ts`), sending and reporting (`actions.server.ts`) |
| `app/safety/` | Safety screen, rate limiter, daily poster hash, proof of work |
| `app/admin/` | Review queue, decisions, the admin session cookie |
| `app/live/` | In-process event bus and the browser's `useLive` hook |
| `app/sky/` | Seeded sky model, PixiJS renderer, the React wrapper and the test hook |
| `app/panel/` | Everything beside the sky: the board, reading, composing, reporting, info |
| `app/share/` | Social card rendering (Satori to SVG, resvg to PNG) |
| `app/db/` | Drizzle schema and client; migrations live in `drizzle/` |
| `app/theme/` | `theme.css` tokens and `palette.ts`, the same palette for PixiJS |

## Data

`stars.id` is the number people see ("Star #42"). Restored 2022 stars keep their numbers and new ones
continue from the identity sequence, so two posts can never share a number. `status` is `visible`,
`held` (waiting for review) or `removed` (kept so replies and audits still resolve). Only `visible` stars
ever leave the server, and a reply's parent is attached only when it is visible too.

## The sky

`SkyModel` is plain data stepped by time: a slow wandering drift that wraps at the edges, popping a
clicked star and fading in a replacement, and constellations (a message's parent and replies, ringed
around it and held still so they can be clicked). It draws only from a seeded `Rng`, one draw per star
per step, so a seed replays exactly; that is what the Node tests and `?seed=` in browser tests rely on.
`SkyRenderer` copies the model onto PixiJS sprites each frame and owns every Pixi object it creates.

## Live updates

Sending a visible star publishes `new-star` on the in-process `LiveBus`; every open `/api/live` stream
forwards it, and each browser runs a shooting star and updates its count. In-process works because
Strboard is one container. A second replica would need the bus and the rate limiters moved to Postgres
(`LISTEN/NOTIFY` and a table).

## Safety, in order

1. Proof of work on every send and report (self-hosted ALTCHA protocol, single use per challenge).
2. Rate limit per daily poster hash: 5 stars per 10 minutes, 10 reports per hour, 5 admin logins per
   15 minutes.
3. Screen: word list (`BLOCKED_WORDS`), links, email addresses, phone numbers and social handles hold
   a star for review. The poster sees the same success either way.
4. Reports: three distinct reporters hold a visible star.
5. A person decides in `/admin`.
