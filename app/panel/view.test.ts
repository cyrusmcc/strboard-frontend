import { describe, expect, it } from 'vitest';
import type { StarDetail, StarView } from '~/stars/rules';
import { viewReducer, type View } from './view';

const star = (id: number): StarView => ({ id, content: `star ${String(id)}`, fromCreator: false, createdAt: '2022-08-06T00:00:00.000Z', replyTo: null });
const detail = (id: number): StarDetail => ({ ...star(id), replies: [], replyCount: 0 });
const look = { shape: 'comet', tint: 2 } as const;

describe('viewReducer', () => {
  it('New Star toggles between the composer and the welcome text', () => {
    const open = viewReducer({ kind: 'welcome' }, { type: 'toggle-compose' });
    expect(open.kind).toBe('compose');
    expect(viewReducer(open, { type: 'toggle-compose' }).kind).toBe('welcome');
  });

  it('More Info and Back toggle, and Back also leaves an article', () => {
    expect(viewReducer({ kind: 'welcome' }, { type: 'toggle-info' }).kind).toBe('info');
    expect(viewReducer({ kind: 'info' }, { type: 'toggle-info' }).kind).toBe('welcome');
    expect(viewReducer({ kind: 'article', id: 'v1' }, { type: 'toggle-info' }).kind).toBe('welcome');
  });

  it('drops a detail that arrives after another star was opened', () => {
    const reading = viewReducer({ kind: 'welcome' }, { type: 'read', star: star(2), look });
    expect(viewReducer(reading, { type: 'detail', detail: detail(1) })).toBe(reading);
    const filled = viewReducer(reading, { type: 'detail', detail: detail(2) });
    expect(filled.kind === 'reading' && filled.detail?.id).toBe(2);
  });

  it('replying and reporting never show at once', () => {
    let view: View = viewReducer({ kind: 'welcome' }, { type: 'read', star: star(3), look });
    view = viewReducer(view, { type: 'toggle-reply' });
    view = viewReducer(view, { type: 'toggle-report' });
    expect(view.kind === 'reading' && [view.replying, view.reporting]).toEqual([false, true]);
    view = viewReducer(view, { type: 'reported' });
    expect(view.kind === 'reading' && [view.reporting, view.reported]).toEqual([false, true]);
  });
});
