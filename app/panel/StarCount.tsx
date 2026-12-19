export function StarCount({ total }: { total: number }) {
  return (
    <p className="font-techna text-sm text-mist" aria-live="polite" data-testid="star-count">
      <span key={total} className="inline-block animate-tick">
        {total.toLocaleString('en-US')}
      </span>{' '}
      stars
    </p>
  );
}
