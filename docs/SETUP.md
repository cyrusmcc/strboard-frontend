# Setup

## 1. Local development

```bash
nvm use                       # Node 24
npm install -g npm@12         # once
npm install
npx playwright install chromium firefox   # once, for browser tests
docker compose up -d          # Postgres 17 with strboard_dev, strboard_test, strboard_e2e
cp .env.example .env          # fill in the secrets (any long random strings locally)
npm run db:migrate
npm run dev                   # http://localhost:5274
```

To work with the real 2022 stars locally: `npm run db:restore -- path/to/strboard-backup.sql`
(into an empty database; needs `pg_restore` on your PATH for the custom-format dump).

The dev server uses port 5274 and the browser tests start their own on 5275, so neither can attach to
another project's server.

### Commands

| Command | What it does |
|---|---|
| `npm run verify` | typecheck, lint, unit and browser tests. Run before calling anything done. |
| `npm run test` | Vitest against `strboard_test` (`TEST_DATABASE_URL` overrides) |
| `npm run e2e` | Playwright against `strboard_e2e` (`E2E_DATABASE_URL` overrides). `PW_HEADED=1` uses the real GPU. |
| `npm run db:generate` | New migration after editing `app/db/schema.ts` |

## 2. Environment variables

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | yes | Postgres connection string |
| `APP_SECRET` | yes | 32+ random characters. Signs proof-of-work challenges and the admin cookie. |
| `POSTER_HASH_SALT` | yes | 16+ random characters. Changing it resets every rate limit. |
| `ADMIN_PASSWORD` | yes | 12+ characters, for `/admin` |
| `TRUST_PROXY` | in production | `1` behind Coolify's proxy, so the real client address is used for rate limits |
| `PUBLIC_ORIGIN` | in production | `https://strboard.icdtea.com`. Used in share links and card URLs. |
| `BLOCKED_WORDS` | recommended | Comma separated; each entry matches from the start of a word, so `ass` holds "asshole" but not "classic". The live list is kept out of this public repo, in the project files beside the deploy notes; it began as the 2022 `swearlist.txt` in the private `starredit` repo. |
| `PORT` | no | Defaults to 3000 in the image |

Generate secrets with `openssl rand -base64 48`.

## 3. Deploying on Coolify (Hetzner)

As deployed on 2026-12-21: Coolify project `starboard`, app `strboard`.

1. **Database.** Strboard uses the shared private PostgreSQL 17 resource `shared-postgres` (Coolify
   project `shared`), with its own `strboard` role and database and `CONNECT` revoked from `PUBLIC`.
   Backups run daily at 03:00 UTC and keep 14. They are stored on the server only until S3 storage is
   added. The database is never made public.
2. **App.** A resource from the GitHub repo `cyrusmcc/strboard-frontend`, branch `main`, build pack
   **Dockerfile**, port 3000. If the repo is renamed, change the app's repository in Coolify too.
3. **Environment.** Every variable in section 2, with `DATABASE_URL` the shared resource's internal URL
   for the `strboard` role, `TRUST_PROXY=1` and `PUBLIC_ORIGIN=https://strboard.icdtea.com`.
4. **Domain.** `https://strboard.icdtea.com` on the app. A wildcard record already points icdtea.com
   subdomains at the server, so no DNS change is needed. Coolify issues the certificate. The host
   is also listed in `allowedActionOrigins` in `react-router.config.ts`; a new domain goes there
   too, or React Router refuses the admin forms as cross-site.
5. **Health check.** Leave Coolify's own check off: it runs curl or wget, which `node:24-slim` does not
   have, and it failed the first deploy. The image's `HEALTHCHECK` covers `/api/health`.
6. **Deploy.** Every push to `main` deploys through GitHub's webhook to Coolify, so merging a PR ships it.
   Migrations run on every container start.
7. **Restore the 2022 stars, once (done 2026-12-21).** The image has neither `pg_restore` nor
   `tools/restore`, and the database stays private, so the restore runs on the server: `pg_restore
   --data-only --table=message -f -` in the Postgres container turns the dump into a plain `COPY` file,
   `docker cp` puts that file and `tools/restore/` into the app container, and
   `npx tsx tools/restore/restore.ts <file>` loads it (it accepts a plain dump). It refuses to run into
   a database that already has stars. Result: 833 stars, 749 visible, 84 held, new stars from 836.
8. **Smoke test.** Open the site, read a star, send one, open `/admin` and sign in. Check a shared link
   preview at https://cards-dev.x.com/validator or by pasting it into a chat.

## 4. Release checklist

- [ ] `npm run verify` green, including Firefox
- [ ] `docker build .` succeeds and `/api/health` answers in the container
- [ ] `BLOCKED_WORDS` set
- [ ] Backups enabled and one restore tested
- [ ] `docs/RISK_ASSESSMENT.md` reviewed and dated
