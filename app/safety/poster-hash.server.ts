import { createHash } from 'node:crypto';

/**
 * Turns a request into a short identifier that is stable for one UTC day and
 * then changes. Rate limits and moderation can group a burst of posts without
 * Strboard ever storing an address, and nothing links one day to the next.
 */
export function posterHash(address: string, salt: string, now: Date): string {
  const day = now.toISOString().slice(0, 10);
  return createHash('sha256').update(`${salt}:${day}:${address}`).digest('hex').slice(0, 32);
}

/**
 * The client address. Behind Coolify's proxy the socket address is the proxy,
 * so the first X-Forwarded-For entry is used, but only when the deployment says
 * a proxy is in front; otherwise a visitor could set the header themselves.
 * Without a proxy every visitor shares one key, which is only the case in
 * local development.
 */
export function clientAddress(request: Request, trustProxy: boolean): string {
  if (trustProxy) {
    const forwarded = request.headers.get('x-forwarded-for');
    const first = forwarded?.split(',')[0]?.trim();
    if (first) return first;
  }
  return 'direct';
}
