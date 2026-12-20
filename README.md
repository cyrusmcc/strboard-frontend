# Strboard

A sky full of anonymous thoughts from real people. Click a drifting star to read a message, answer it,
or send one of your own into the sky. No accounts, nothing about you kept.

First launched in 2022 (Vue and Kotlin); rebuilt in 2026 as one TypeScript app. All 749 original
stars came back with their numbers.

- **App:** React 19 and React Router 8 (framework mode, server rendered)
- **Sky:** PixiJS 8, framed in 90s windows (Silkscreen, VT323 and Ubuntu, all self-hosted)
- **Data:** Postgres with Drizzle
- **Live:** Server-Sent Events
- **Tests:** Vitest against real Postgres, and Playwright in Chromium, Firefox and a phone viewport

```bash
nvm use && npm install
docker compose up -d                # Postgres with dev, test and e2e databases
cp .env.example .env                # then fill in the secrets
npm run db:migrate
npm run dev                         # http://localhost:5274
npm run verify                      # typecheck, lint, unit, browser tests
```

Read [CLAUDE.md](CLAUDE.md) before changing code, [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how it
fits together, [docs/SETUP.md](docs/SETUP.md) to run and deploy it, and
[docs/DECISIONS.md](docs/DECISIONS.md) for why it is built this way.

MIT licensed. Contact: dev@cyrusmcc.com.
