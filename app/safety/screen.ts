/**
 * The first look at a new star, before anyone else sees it. A star that trips
 * it is still accepted, but held for a person to review instead of going into
 * the sky. The poster is told the same thing either way, so the screen cannot
 * be probed by rewording until something slips through.
 */

export interface ScreenResult {
  hold: boolean;
  reason: string | null;
}

// Personal details are the main harm on an anonymous board: the 2022 terms
// promise takedown of anything identifying. Links are held because text-only
// is what keeps spam pointless here.
const URL_PATTERN = /\b(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+\.(?:com|net|org|io|gg|xyz|co|me|ly|app|dev)\b/i;
const EMAIL_PATTERN = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
const PHONE_PATTERN = /(?:\+?\d[\s.()-]?){9,}\d/;
const HANDLE_PATTERN = /(?:^|\s)@[a-z0-9_.]{3,}/i;

/**
 * Each word matches at the start of a word and runs on from there, so "ass"
 * holds "asshole" but not "classic". Matching anywhere, as in 2022, held
 * "suspicious" for "spic" and "description" for "script".
 */
export function compileWordList(words: readonly string[]): RegExp | null {
  const escaped = words
    .map((w) => w.trim().toLowerCase())
    .filter((w) => w.length > 0)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (escaped.length === 0) return null;
  return new RegExp(`\\b(?:${escaped.join('|')})`, 'i');
}

export function screenStar(content: string, blocked: RegExp | null): ScreenResult {
  if (blocked?.test(content)) return { hold: true, reason: 'word list' };
  if (EMAIL_PATTERN.test(content)) return { hold: true, reason: 'email address' };
  if (URL_PATTERN.test(content)) return { hold: true, reason: 'link' };
  if (PHONE_PATTERN.test(content)) return { hold: true, reason: 'phone number' };
  if (HANDLE_PATTERN.test(content)) return { hold: true, reason: 'social handle' };
  return { hold: false, reason: null };
}

/** Reports it takes, from different people, to pull a star until reviewed. */
export const REPORTS_TO_HOLD = 3;
