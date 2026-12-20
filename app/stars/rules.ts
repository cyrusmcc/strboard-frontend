import { z } from 'zod';

// Shared by the composer and the API so the two can never disagree.
export const STAR_MIN_LENGTH = 8;
export const STAR_MAX_LENGTH = 1000;
export const REPORT_MIN_LENGTH = 3;
export const REPORT_MAX_LENGTH = 500;
export const RANDOM_BATCH = 8;

const trimmed = z.string().transform((s) => s.trim());

export const newStarSchema = z.object({
  content: trimmed.pipe(
    z
      .string()
      .min(STAR_MIN_LENGTH, `A star needs at least ${String(STAR_MIN_LENGTH)} characters.`)
      .max(STAR_MAX_LENGTH, `A star can hold up to ${String(STAR_MAX_LENGTH)} characters.`),
  ),
  replyToId: z.number().int().positive().nullable(),
  proof: z.string().min(1).max(4000),
});

export const newReportSchema = z.object({
  starId: z.number().int().positive(),
  reason: trimmed.pipe(
    z
      .string()
      .min(REPORT_MIN_LENGTH, 'Tell the inspectors a little more.')
      .max(REPORT_MAX_LENGTH, `Keep it under ${String(REPORT_MAX_LENGTH)} characters.`),
  ),
});

export type NewStar = z.infer<typeof newStarSchema>;
export type NewReport = z.infer<typeof newReportSchema>;

/** What the browser is told about a star. Never carries status or poster data. */
export interface StarView {
  id: number;
  content: string;
  fromCreator: boolean;
  createdAt: string;
  replyTo: { id: number; content: string } | null;
}

export interface StarDetail extends StarView {
  /** The newest few replies, to draw and to open. */
  replies: { id: number; content: string }[];
  /** Every visible reply, which can be more than are listed. */
  replyCount: number;
}

export interface RandomBatch {
  stars: StarView[];
  total: number;
}
