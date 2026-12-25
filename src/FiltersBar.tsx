export type BrandFilter = 'All' | 'Monster' | 'Red Bull' | 'Volt';
export type RatingFilter = 'all' | '5' | '4plus' | 'unrated';

interface FiltersBarProps {
  isOpen: boolean;
  isMyLog: boolean;
  brandFilter: BrandFilter;
  onlyInLog: boolean;
  ratingFilter: RatingFilter;
  onBrandChange: (brand: BrandFilter) => void;
  onOnlyInLogChange: (value: boolean) => void;
  onRatingChange: (rating: RatingFilter) => void;
  onReset: () => void;
}

export function FiltersBar({
  isOpen,
  isMyLog,
  brandFilter,
  onlyInLog,
  ratingFilter,
  onBrandChange,
  onOnlyInLogChange,
  onRatingChange,
  onReset,
}: FiltersBarProps) {
  if (!isOpen) return null;

  const brands: BrandFilter[] = ['All', 'Monster', 'Red Bull', 'Volt'];
  const ratings: Array<{ value: RatingFilter; label: string }> = [
    { value: 'all', label: 'Все оценки' },
    { value: '5', label: 'Только 5 ★' },
    { value: '4plus', label: '4 ★ и выше' },
    { value: 'unrated', label: 'Без оценки' },
  ];

  const hasActiveFilters = isMyLog
    ? ratingFilter !== 'all'
    : brandFilter !== 'All' || onlyInLog;

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '10px',
        padding: '14px 16px',
        marginBottom: '20px',
        background: '#14171a',
        border: '1px solid #2a3036',
        borderRadius: '12px',
      }}
    >
      {isMyLog ? (
        <>
          <small style={{ opacity: 0.7, marginRight: '4px' }}>ОЦЕНКА:</small>
          {ratings.map((item) => (
            <button
              key={item.value}
              type="button"
              className={ratingFilter === item.value ? 'lime' : undefined}
              onClick={() => onRatingChange(item.value)}
            >
              {item.label}
            </button>
          ))}
        </>
      ) : (
        <>
          <small style={{ opacity: 0.7, marginRight: '4px' }}>БРЕНД:</small>
          {brands.map((brand) => (
            <button
              key={brand}
              type="button"
              className={brandFilter === brand ? 'lime' : undefined}
              onClick={() => onBrandChange(brand)}
            >
              {brand}
            </button>
          ))}

          <button
            type="button"
            className={onlyInLog ? 'lime' : undefined}
            onClick={() => onOnlyInLogChange(!onlyInLog)}
            style={{ marginLeft: 'auto' }}
          >
            {onlyInLog ? '✓ Только добавленные' : 'Только добавленные'}
          </button>
        </>
      )}

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onReset}
          style={{ color: '#ff6b6b', marginLeft: isMyLog ? 'auto' : undefined }}
        >
          Сбросить ✕
        </button>
      )}
    </div>
  );
}
