import type { StarDetail, StarView } from '~/stars/rules';
import type { StarShape } from '~/theme/palette';

export interface Look {
  shape: StarShape;
  tint: number;
}

/** What the panel beside the sky is showing. */
export type View =
  | { kind: 'welcome' }
  | { kind: 'article'; id: string }
  | { kind: 'info' }
  | { kind: 'compose' }
  | { kind: 'missing' }
  | { kind: 'empty' }
  | { kind: 'reading'; star: StarView; look: Look; detail: StarDetail | null; replying: boolean; reporting: boolean; reported: boolean };

export type ViewAction =
  | { type: 'home' }
  | { type: 'toggle-compose' }
  | { type: 'toggle-info' }
  | { type: 'open-article'; id: string }
  | { type: 'read'; star: StarView; look: Look }
  | { type: 'detail'; detail: StarDetail }
  | { type: 'toggle-reply' }
  | { type: 'toggle-report' }
  | { type: 'reported' }
  | { type: 'missing' }
  | { type: 'empty' };

export function viewReducer(view: View, action: ViewAction): View {
  switch (action.type) {
    case 'home':
      return { kind: 'welcome' };
    case 'toggle-compose':
      return view.kind === 'compose' ? { kind: 'welcome' } : { kind: 'compose' };
    case 'toggle-info':
      return view.kind === 'info' || view.kind === 'article' ? { kind: 'welcome' } : { kind: 'info' };
    case 'open-article':
      return { kind: 'article', id: action.id };
    case 'read':
      return { kind: 'reading', star: action.star, look: action.look, detail: null, replying: false, reporting: false, reported: false };
    case 'detail':
      // A late answer for a star no longer on screen is dropped.
      return view.kind === 'reading' && view.star.id === action.detail.id ? { ...view, detail: action.detail } : view;
    case 'toggle-reply':
      return view.kind === 'reading' ? { ...view, replying: !view.replying, reporting: false } : view;
    case 'toggle-report':
      return view.kind === 'reading' ? { ...view, reporting: !view.reporting, replying: false } : view;
    case 'reported':
      return view.kind === 'reading' ? { ...view, reporting: false, reported: true } : view;
    case 'missing':
      return { kind: 'missing' };
    case 'empty':
      return { kind: 'empty' };
  }
}
