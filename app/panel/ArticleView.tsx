import { ARTICLES } from './content';
import { Contact } from './MoreInfo';

export function ArticleView({ id }: { id: string }) {
  const article = ARTICLES.find((a) => a.id === id);
  if (!article) return null;
  return (
    <article className="flex animate-rise flex-col gap-3">
      <h2 className="font-term text-3xl leading-none text-snow">{article.title}</h2>
      <p className="font-pixel text-[10px] text-haze">{article.date}</p>
      {article.body.map((paragraph) => (
        <p key={paragraph.slice(0, 24)} className="leading-relaxed text-mist">
          {paragraph}
        </p>
      ))}
      <Contact />
    </article>
  );
}
