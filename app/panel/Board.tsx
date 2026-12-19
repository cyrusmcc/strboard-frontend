import { useReducer, useRef, useState } from 'react';
import { useLive } from '~/live/useLive';
import { StarSky, type SkyHandle, type SkyPick } from '~/sky/StarSky';
import type { StarDetail, StarView } from '~/stars/rules';
import { STAR_SHAPES, STAR_TINTS } from '~/theme/palette';
import { fetchStar } from './api';
import { ArticleView } from './ArticleView';
import { Composer } from './Composer';
import { REPORTED } from './content';
import { MoreInfo } from './MoreInfo';
import { Nav } from './Nav';
import { Reading } from './Reading';
import { ReportForm } from './ReportForm';
import { StarCount } from './StarCount';
import { useStarQueue } from './useStarQueue';
import { viewReducer, type Look, type View } from './view';
import { Welcome } from './Welcome';

export interface BoardProps {
  initialStars: StarView[];
  total: number;
  opened: StarDetail | null;
  missing: boolean;
  seed: number;
}

function initialView({ opened, missing }: BoardProps): View {
  if (opened) return { kind: 'reading', star: opened, look: { shape: 'comet', tint: 1 }, detail: opened, replying: false, reporting: false, reported: false };
  return missing ? { kind: 'missing' } : { kind: 'welcome' };
}

function setUrl(path: string): void {
  // Not a router navigation: the board stays mounted and the sky keeps drifting.
  if (window.location.pathname !== path) window.history.replaceState(window.history.state, '', path);
}

export function Board(props: BoardProps) {
  const [view, dispatch] = useReducer(viewReducer, props, initialView);
  const [alert, setAlert] = useState<string | null>(null);
  const sky = useRef<SkyHandle>(null);
  const queue = useStarQueue(props.initialStars);
  const lastPick = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const total = useLive(props.total, () => {
    sky.current?.shootingStar();
  });

  const open = (star: StarView, look: Look, at: { x: number; y: number }) => {
    setAlert(null);
    lastPick.current = at;
    dispatch({ type: 'read', star, look });
    setUrl(`/star/${String(star.id)}`);
    sky.current?.clearConstellation();
    void fetchStar(star.id).then((detail) => {
      if (!detail) return;
      dispatch({ type: 'detail', detail });
      const linked = [...(detail.replyTo ? [detail.replyTo.id] : []), ...detail.replies.map((r) => r.id)];
      sky.current?.showConstellation(at, linked);
    });
  };

  const openById = async (id: number, look: Look, at: { x: number; y: number }) => {
    const detail = await fetchStar(id);
    if (detail) open(detail, look, at);
    else setAlert('That star has drifted out of reach.');
  };

  const pick = async (p: SkyPick) => {
    const look = { shape: p.shape, tint: p.tint };
    if (p.linkedId !== null) {
      await openById(p.linkedId, look, p.at);
      return;
    }
    const next = await queue.take();
    if (next) open(next, look, p.at);
    else dispatch({ type: 'empty' });
  };

  const randomLook = (seed: number): Look => ({
    shape: STAR_SHAPES[seed % STAR_SHAPES.length] ?? 'comet',
    tint: seed % STAR_TINTS.length,
  });

  const home = () => {
    setAlert(null);
    sky.current?.clearConstellation();
    dispatch({ type: 'home' });
    setUrl('/');
  };

  const sent = (message: string) => {
    setAlert(message);
    sky.current?.shootingStar();
    if (view.kind === 'reading') dispatch({ type: 'toggle-reply' });
    else dispatch({ type: 'home' });
  };

  return (
    <div className="flex h-dvh w-full items-center justify-center p-[2.5vmin]">
      <div className="flex h-full w-full max-w-[1200px] flex-col overflow-hidden rounded-card border-[3px] border-ink bg-void md:max-h-[1000px]">
        <Nav
          composing={view.kind === 'compose'}
          onHome={home}
          onCompose={() => {
            setAlert(null);
            dispatch({ type: 'toggle-compose' });
          }}
        />
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <section className="flex min-h-0 flex-[3] flex-col justify-between overflow-y-auto md:w-1/2 md:flex-none" aria-label="Messages">
            <div className="flex flex-col gap-4 p-4">
              {alert && (
                <p role="status" className="animate-rise font-techna text-sm text-star-teal">
                  {alert}
                </p>
              )}
              {view.kind === 'welcome' && (
                <Welcome
                  onOpenArticle={(id) => {
                    dispatch({ type: 'open-article', id });
                  }}
                  onRandom={() => {
                    const look = randomLook(total);
                    void queue.take().then((s) => {
                      if (s) open(s, look, { x: 0, y: 0 });
                      else dispatch({ type: 'empty' });
                    });
                  }}
                />
              )}
              {view.kind === 'article' && <ArticleView id={view.id} />}
              {view.kind === 'info' && <MoreInfo />}
              {view.kind === 'compose' && <Composer replyToId={null} onSent={sent} />}
              {view.kind === 'missing' && <p className="text-mist">That star has drifted out of reach. Click another one, there are plenty out there.</p>}
              {view.kind === 'empty' && <p className="text-mist">The sky is quiet tonight. Be the first star!</p>}
              {view.kind === 'reading' && (
                <Reading
                  key={view.star.id}
                  view={view}
                  onOpenStar={(id) => void openById(id, view.look, lastPick.current)}
                  onToggleReply={() => {
                    dispatch({ type: 'toggle-reply' });
                  }}
                  onSent={sent}
                />
              )}
            </div>
            <footer className="flex flex-col gap-2 p-4">
              {view.kind === 'reading' && view.reporting && (
                <ReportForm
                  starId={view.star.id}
                  onReported={() => {
                    dispatch({ type: 'reported' });
                    setAlert(REPORTED);
                  }}
                />
              )}
              {view.kind !== 'info' && <StarCount total={total} />}
              <div className="flex items-end gap-4">
                <button type="button" className="font-techna text-xs text-star-blue hover:text-snow" onClick={() => {
                    dispatch({ type: 'toggle-info' });
                  }}>
                  {view.kind === 'info' || view.kind === 'article' ? 'Back' : 'More Info'}
                </button>
                {view.kind === 'reading' && !view.reported && (
                  <button type="button" className="font-techna text-xs text-snow opacity-70 hover:opacity-100" onClick={() => {
                      dispatch({ type: 'toggle-report' });
                    }}>
                    Report
                  </button>
                )}
              </div>
            </footer>
          </section>
          <div className="min-h-0 flex-[2] md:w-1/2 md:flex-none">
            <StarSky ref={sky} seed={props.seed} onPick={(p) => void pick(p)} />
          </div>
        </div>
      </div>
    </div>
  );
}
