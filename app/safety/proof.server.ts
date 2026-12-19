import { CappedMap, createChallenge, randomInt, verifySolution, type Challenge, type Payload } from 'altcha-lib';
import { deriveKey } from 'altcha-lib/algorithms/pbkdf2';

/**
 * Proof of work on every post and report: a browser spends a moment of CPU,
 * which a person never notices and a script posting thousands of stars pays
 * for every time. Self-hosted (ALTCHA's open protocol), so no third party sees
 * a visitor.
 */

const ALGORITHM = 'PBKDF2/SHA-256';
const COST = 5_000;
const LIFETIME_MS = 10 * 60_000;

export class ProofOfWork {
  // A solved challenge is good for one post: remembered until it is evicted,
  // and by then its expiry has long passed.
  readonly #spent = new CappedMap<string, number>({ maxSize: 50_000 });

  constructor(
    private readonly secret: string,
    private readonly counterRange: readonly [number, number],
  ) {}

  async issue(now: number): Promise<Challenge> {
    const [min, max] = this.counterRange;
    return createChallenge({
      algorithm: ALGORITHM,
      cost: COST,
      counter: randomInt(max, min),
      deriveKey,
      expiresAt: new Date(now + LIFETIME_MS),
      hmacSignatureSecret: this.secret,
    });
  }

  async redeem(encoded: string, now: number): Promise<boolean> {
    try {
      const payload = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8')) as Payload;
      const signature = payload.challenge.signature;
      if (!signature) return false;
      const result = await verifySolution({
        challenge: payload.challenge,
        solution: payload.solution,
        deriveKey,
        hmacSignatureSecret: this.secret,
      });
      // Marked spent only after it verifies, atomically, so two posts racing
      // with one solution cannot both get through.
      return result.verified && this.#spent.setIfAbsent(signature, now);
    } catch {
      return false;
    }
  }
}
