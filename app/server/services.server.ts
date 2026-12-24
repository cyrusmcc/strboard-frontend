import { createContext } from 'react-router';
import { createDb, type Db } from '~/db/client.server';
import { LiveBus } from '~/live/bus.server';
import { ProofOfWork } from '~/safety/proof.server';
import { RateLimiter } from '~/safety/rate-limit';
import { compileWordList } from '~/safety/screen';
import { readEnv, type Env } from './env.server';

/** Everything a loader or action needs, handed over through router context. */
export interface Services {
  env: Env;
  db: Db;
  live: LiveBus;
  proof: ProofOfWork;
  postLimit: RateLimiter;
  reportLimit: RateLimiter;
  loginLimit: RateLimiter;
  blockedWords: RegExp | null;
  close: () => Promise<void>;
}

export const servicesContext = createContext<Services>();

export function createServices(env: Env): Services {
  const { db, close: closeDb } = createDb(env.DATABASE_URL);
  const live = new LiveBus();
  return {
    env,
    db,
    live,
    proof: new ProofOfWork(env.APP_SECRET, [env.POW_COUNTER_MIN, env.POW_COUNTER_MAX]),
    postLimit: new RateLimiter(5, 10 * 60_000),
    reportLimit: new RateLimiter(10, 60 * 60_000),
    loginLimit: new RateLimiter(5, 15 * 60_000),
    blockedWords: compileWordList(env.BLOCKED_WORDS.split(',')),
    close: () => {
      live.close();
      return closeDb();
    },
  };
}

// One set per server process: it owns the database pool, which must outlive
// any single request. Built on first use so importing this file has no effect.
let processServices: Services | undefined;

export function getProcessServices(): Services {
  if (!processServices) {
    const services = createServices(readEnv(process.env));
    // react-router-serve closes its HTTP server on these signals but cannot see
    // the live streams or the pool. Ending both lets Node exit on its own, so a
    // deploy's old container stops in moments instead of at Docker's kill.
    for (const signal of ['SIGTERM', 'SIGINT'] as const) {
      process.once(signal, () => void services.close());
    }
    processServices = services;
  }
  return processServices;
}
