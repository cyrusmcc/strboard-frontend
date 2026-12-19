import type { CSSProperties } from 'react';
import { shapeUrl, tintCss, type StarShape } from '~/theme/palette';

/**
 * A star sprite in any of the seven tints, drawn by masking a colour with the
 * sprite's shape. Replaces the 2022 CSS filter chains, which only approximated
 * each colour.
 */
export function TintedStar({
  shape,
  tint,
  fill,
  src,
  className = 'size-8',
}: {
  shape: StarShape;
  tint: number;
  /** Overrides the tint with any theme colour, for a star drawn as a glyph. */
  fill?: string;
  /** Any other sprite from public/stars, such as the shooting star. */
  src?: string;
  className?: string;
}) {
  const style: CSSProperties = {
    backgroundColor: fill ?? tintCss(tint),
    maskImage: `url(${src ?? shapeUrl(shape)})`,
    maskSize: 'contain',
    maskRepeat: 'no-repeat',
    maskPosition: 'center',
  };
  return <span aria-hidden="true" className={`inline-block shrink-0 ${className}`} style={style} />;
}

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export function ReplyIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 24" className="h-5 w-7">
      <path {...stroke} d="M14.3 4.1V2c0-.8-.8-1.3-1.4-.8l-6.5 6c-.5.4-.5 1.2 0 1.6l6.5 6c.6.5 1.4 0 1.4-.8v-2h.8c6.8 0 13 4.3 15.8 11 .1-10.2-7.3-18.4-16.6-18.9Z" />
      <path {...stroke} d="m7.6 1-6.2 6.2c-.5.4-.5 1.2 0 1.7l6.2 6.1" />
    </svg>
  );
}

export function ShareIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
      <path {...stroke} d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
    </svg>
  );
}

export function MailIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6">
      <rect {...stroke} x="3" y="5" width="18" height="14" rx="2" />
      <path {...stroke} d="m3 7 9 6 9-6" />
    </svg>
  );
}

export function XLogoIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
      <path fill="currentColor" d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L2 3h6.4l4.4 5.9L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z" />
    </svg>
  );
}
