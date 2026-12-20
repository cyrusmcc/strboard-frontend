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
| `BLOCKED_WORDS` | recommended | Comma separated. The 2022 list is in the private `starredit` repo, `backend/src/main/resources/swearlist.txt`. |
| `PORT` | no | Defaults to 3000 in the image |

Generate secrets with `openssl rand -base64 48`.

## 3. Deploying on Coolify (Hetzner)

**Required before launch: change the 2022 database password.** It is committed in plain text in the
private `starredit` repo (`backend/src/main/resources/application.properties`). Shut down or re-password
that old server.

1. **Database.** In the Coolify project, add a PostgreSQL 17 resource. Turn on scheduled backups (daily,
   keep 14) to your S3-compatible storage. Copy its internal connection URL.
2. **App.** Add a resource from the GitHub repo `cyrusmcc/strboard`, branch `main`, build pack
   **Dockerfile**. Port 3000.
3. **Environment.** Set every variable in section 2, with `DATABASE_URL` the internal URL from step 1,
   `TRUST_PROXY=1` and `PUBLIC_ORIGIN=https://strboard.icdtea.com`.
4. **Domain.** Set `https://strboard.icdtea.com` on the app. Add an `A` record for `strboard` in the
   icdtea.com DNS pointing at the Hetzner server. Coolify issues the certificate.
5. **Health check.** The image has one; also set Coolify's to `GET /api/health`.
6. **Deploy.** Migrations run on every container start.
7. **Restore the 2022 stars, once.** Temporarily make the Postgres resource publicly reachable in Coolify
   (or open an SSH tunnel), then from your machine:
   `DATABASE_URL=<public url> npm run db:restore -- strboard-backup.sql`. It refuses to run into a
   database that already has stars. Turn public access off again.
8. **Smoke test.** Open the site, read a star, send one, open `/admin` and sign in. Check a shared link
   preview at https://cards-dev.x.com/validator or by pasting it into a chat.

## 4. Release checklist

- [ ] `npm run verify` green, including Firefox
- [ ] `docker build .` succeeds and `/api/health` answers in the container
- [ ] 2022 database password changed
- [ ] Newake font licensed or replaced (see DECISIONS.md)
- [ ] `BLOCKED_WORDS` set
- [ ] Backups enabled and one restore tested
- [ ] `docs/RISK_ASSESSMENT.md` reviewed and dated
