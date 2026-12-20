# Working in Strboard

Read this, then `docs/ARCHITECTURE.md`. `docs/DECISIONS.md` says why each choice and pin went the way
it did; read it before changing one. `docs/SETUP.md` covers local setup and the Coolify deploy.

These are the house rules shared with spacion-19, cut to what applies to a small web app.

1. **Never weaken a guardrail to get green.** Strict TypeScript, the lint rules and the tests are fixed
   points. No `any`, no `eslint-disable`, no skipped test, no deleted assertion. If one seems wrong,
   argue it explicitly.
2. **Never silently drop behaviour.** Inventory what something does before rewriting it, and carry all
   of it. Dropping anything is agreed first.
3. **Root-cause once.** Explain the mechanism before fixing. "Hopefully" means not done.
4. **No temporary code.** No TODO-later, no commented-out alternatives, no dual paths.
5. **Search before building.** Extend what exists; never fork a near-duplicate.
6. **No backward-compatibility scaffolding.** Change the call sites.
7. **Files stay under 400 lines.** Crossing it means splitting.
8. **Comments explain why,** never what.
9. **Docs change in the same commit as the code** they describe.
10. **No dead code.** Delete on the spot.
11. **Verify in the real target.** `npm run build` and the Docker image, not only the dev server.
12. **Report honestly.** Untested or partial work is said to be so.

## Product rules

- **Every star is written by a person.** Nothing generates, seeds or fakes a star, ever. The 2022 seed
  stars Cyrus wrote carry `origin = 'creator'` and show a mark.
- **Nothing identifies a visitor.** No IP address is stored; the poster hash rotates daily
  (`app/safety/poster-hash.server.ts`). No third-party scripts, analytics or fonts from a CDN.
- **A held star looks sent.** The poster is never told the safety screen caught it.
- **No paid feature that hints at who wrote a star.**

## Code rules

- Loaders and actions get everything through `context.get(servicesContext)`. Server logic takes a
  `Services` or `Db` argument so tests build their own; the only process-level instance is in
  `app/server/services.server.ts`.
- Rules shared by browser and server (lengths, schemas) live in `app/stars/rules.ts` only.
- The sky is data (`app/sky/model.ts`, pure and seeded) drawn by `app/sky/renderer.ts`. No
  `Math.random` in the sky; it draws from the seeded `Rng` in `app/lib/rng.ts`.
- Colours, fonts, radii and motion come from `app/theme/theme.css`. No hex literals in `app/` (lint
  enforces it); PixiJS and the share card read `STAR_TINTS` and `CARD_COLORS` from `app/theme/palette.ts`,
  which a test holds to `theme.css`.
- Group by feature (`stars/`, `sky/`, `panel/`, `safety/`, `admin/`, `live/`, `share/`), not by kind.

## Testing

- **Vitest** for logic and every database path, against real Postgres. A test that needs the database
  fails loudly without it; it is never skipped.
- **Playwright** for anything in a browser. Specs click the real canvas at positions from
  `window.__strboard` (dev and test builds only) and assert on state, never pixels. Run Chromium and
  Firefox; Cyrus uses a Firefox-based browser.
- Tests assert behaviour, never that a mock was called. Write them with the code, in the same change.

## Commits

- Authored by Cyrus alone. No co-author trailer, no "Generated with" line, in commits or PRs.
- Subject is a plain sentence about behaviour, no prefix, no trailing period. Body is prose: the
  mechanism, why, and what was run.
- Stage paths, never `git add -A`. Deletions go in their own commit.

## Commands

```
npm run dev        npm run build       npm start
npm run typecheck  npm run lint        npm run test     npm run e2e     npm run verify
npm run db:generate (after editing app/db/schema.ts)    npm run db:migrate
npm run db:restore -- <2022 backup file>
```
