import { solveChallenge, type Challenge } from 'altcha-lib';
import { deriveKey } from 'altcha-lib/algorithms/web/pbkdf2';
import type { RandomBatch, StarDetail } from '~/stars/rules';

export type Sent = { ok: true } | { ok: false; error: string };

async function getJson<T>(url: string): Promise<T | null> {
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  return res.ok ? ((await res.json()) as T) : null;
}

export function fetchRandom(): Promise<RandomBatch | null> {
  return getJson<RandomBatch>('/api/stars/random');
}

export function fetchStar(id: number): Promise<StarDetail | null> {
  return getJson<StarDetail>(`/api/stars/${String(id)}`);
}

/**
 * Fetches a challenge and works it out in the background. Started when a
 * composer opens, so by the time someone has typed a star it is long done.
 */
export async function solveProof(): Promise<string | null> {
  const challenge = await getJson<Challenge>('/api/challenge');
  if (!challenge) return null;
  const solution = await solveChallenge({ challenge, deriveKey, timeout: 60_000 });
  if (!solution) return null;
  return btoa(JSON.stringify({ challenge, solution }));
}

async function post(url: string, body: Record<string, unknown>): Promise<Sent> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.ok) return { ok: true };
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    return { ok: false, error: data?.error ?? 'The sky is having trouble. Try again in a moment.' };
  } catch {
    return { ok: false, error: "Couldn't reach the sky. Check your connection and try again." };
  }
}

export function sendStar(content: string, replyToId: number | null, proof: string): Promise<Sent> {
  return post('/api/stars', { content, replyToId, proof });
}

export function sendReport(starId: number, reason: string, proof: string): Promise<Sent> {
  return post('/api/reports', { starId, reason, proof });
}
