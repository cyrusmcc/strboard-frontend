import { ARTICLES, WELCOME } from './content';
import { TintedStar } from './icons';

export function Welcome({ onOpenArticle }: { onOpenArticle: (id: string) => void }) {
  return (
    <div className="flex animate-rise flex-col gap-5">
      <p className="leading-relaxed text-mist">{WELCOME}</p>
      <div className="flex flex-col gap-2">
        <h2 className="font-pixel text-[10px] text-star-teal">News</h2>
        <ul className="flex flex-col gap-2" aria-label="News">
          {ARTICLES.map((article, i) => (
            <li key={article.id}>
              <button
                type="button"
                onClick={() => {
                  onOpenArticle(article.id);
                }}
                className="flex w-full items-center gap-3 border border-rule px-3 py-2 text-left hover:border-star-teal"
              >
                <span className="animate-breathe">
                  <TintedStar shape="comet" tint={i % 2 === 0 ? 1 : 2} src="/stars/shootstar.png" className="size-6" />
                </span>
                <span className="min-w-0 flex-1 truncate font-term text-xl text-snow">{article.title}</span>
                <span className="shrink-0 font-pixel text-[10px] text-haze">{article.date}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
