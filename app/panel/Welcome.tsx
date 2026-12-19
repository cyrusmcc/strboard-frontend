import { ARTICLES, WELCOME } from './content';
import { TintedStar } from './icons';

export function Welcome({ onOpenArticle, onRandom }: { onOpenArticle: (id: string) => void; onRandom: () => void }) {
  return (
    <div className="flex animate-rise flex-col gap-5">
      <p className="leading-relaxed text-mist">{WELCOME}</p>
      <button
        type="button"
        onClick={onRandom}
        className="self-start rounded-card border border-dust px-3 py-1.5 font-techna text-sm text-snow transition-colors hover:border-star-teal hover:text-star-teal"
      >
        Catch a random star
      </button>
      <ul className="flex w-full max-w-md flex-col gap-3" aria-label="News">
        {ARTICLES.map((article, i) => (
          <li key={article.id}>
            <button
              type="button"
              onClick={() => {
                onOpenArticle(article.id);
              }}
              className="flex h-12 w-full items-center gap-3 rounded-bubble px-3 text-left font-techna text-void"
              style={{ backgroundColor: `var(--color-star-${i % 2 === 0 ? 'teal' : 'blue'})` }}
            >
              <span className="animate-breathe">
                <TintedStar shape="comet" tint={0} src="/stars/shootstar.png" className="size-7" fill="var(--color-void)" />
              </span>
              <span className="truncate pt-0.5 text-sm">{article.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
