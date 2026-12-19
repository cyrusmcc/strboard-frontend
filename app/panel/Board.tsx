import { useReducer, useRef, useState } from 'react';
import { useLive } from '~/live/useLive';
import { StarSky, type SkyHandle, type SkyPick } from '~/sky/StarSky';
import type { StarDetail, StarView } from '~/stars/rules';
import { STAR_SHAPES, STAR_TINTS } from '~/theme/palette';
import { fetchStar } from './api';
import { ArticleView } from './ArticleView';
import { Badges } from './Badges';
import { Composer } from './Composer';
import { REPORTED } from './content';
import { MoreInfo } from './MoreInfo';
import { Nav } from './Nav';
import { Reading } from './Reading';
import { StarCount } from './StarCount';
import { Ticker } from './Ticker';
import { useStarQueue } from './useStarQueue';
import { viewReducer, type Look, type View } from './view';
import { Welcome } from './Welcome';
import { Window } from './Window';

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

/** The reading pane's title bar names what it holds, like a file open in a 90s editor. */
function paneTitle(view: View): string {
  switch (view.kind) {
    case 'reading':
      return `star_${String(view.star.id)}.txt`;
    case 'compose':
      return 'new_star.txt';
    case 'info':
      return 'more_info.txt';
    case 'article':
      return 'news.txt';
    case 'welcome':
      return 'readme.txt';
    case 'missing':
    case 'empty':
      return 'guestbook.txt';
  }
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
  const live = useLive(props.total, () => {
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

  const random = () => {
    setAlert(null);
    const look = randomLook(live.total);
    void queue.take().then((s) => {
      if (s) open(s, look, { x: 0, y: 0 });
      else dispatch({ type: 'empty' });
    });
  };

  const infoOpen = view.kind === 'info' || view.kind === 'article';

  return (
    <div className="mx-auto flex h-dvh w-full max-w-[1280px] flex-col gap-3 p-3 md:gap-4 md:p-6">
      <Nav
        composing={view.kind === 'compose'}
        onHome={home}
        onRandom={random}
        onCompose={() => {
          setAlert(null);
          dispatch({ type: 'toggle-compose' });
        }}
      />
      <div className="flex min-h-0 flex-1 flex-col gap-3 md:flex-row md:gap-4">
        <Window title={paneTitle(view)} bar="var(--color-star-blue)" label="Messages" className="flex-[3] bg-panel md:w-[min(470px,42%)] md:flex-none">
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
            {alert && (
              <p role="status" className="animate-rise font-term text-xl text-star-teal">
                {alert}
              </p>
            )}
            {view.kind === 'welcome' && (
              <Welcome
                onOpenArticle={(id) => {
                  dispatch({ type: 'open-article', id });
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
                onToggleReport={() => {
                  dispatch({ type: 'toggle-report' });
                }}
                onReported={() => {
                  dispatch({ type: 'reported' });
                  setAlert(REPORTED);
                }}
                onSent={sent}
              />
            )}
          </div>
        </Window>
        <Window
          title="sky.exe . click a star"
          bar="var(--color-star-pink)"
          label="Sky"
          status={
            <span className="flex items-center gap-1">
              <span aria-hidden="true" className="size-1.5 animate-blink bg-void" />
              live
            </span>
          }
          className="flex-[2] bg-void md:flex-1"
        >
          <div className="min-h-0 flex-1">
            <StarSky ref={sky} seed={props.seed} onPick={(p) => void pick(p)} />
          </div>
        </Window>
      </div>
      <footer className="flex items-center gap-3">
        <StarCount total={live.total} />
        <div className="hidden min-w-0 flex-1 md:flex">
          <Ticker live={live} />
        </div>
        <div className="ml-auto md:ml-0">
          <Badges
            infoOpen={infoOpen}
            onInfo={() => {
              dispatch({ type: 'toggle-info' });
            }}
          />
        </div>
      </footer>
    </div>
  );
}
