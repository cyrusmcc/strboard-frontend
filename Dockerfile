# Strboard: one container serving the page, the API and the live stream.
# Coolify builds this file directly; see docs/SETUP.md.

FROM node:24-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm install -g npm@12 && npm ci

FROM deps AS build
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-slim
ENV NODE_ENV=production PORT=3000
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/build ./build
COPY --from=build /app/drizzle ./drizzle
COPY --from=build /app/public ./public
COPY --from=build /app/app ./app
COPY --from=build /app/tools/db ./tools/db
COPY --from=build /app/package.json /app/tsconfig.json ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD node -e "fetch('http://localhost:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
# Migrations run on every start; they are idempotent and take milliseconds.
# exec makes the server PID 1: a shell there never passes Docker's SIGTERM on,
# so the old container kept answering for the whole kill timeout on a deploy.
CMD ["sh", "-c", "npx tsx tools/db/migrate.ts && exec node_modules/.bin/react-router-serve ./build/server/index.js"]
