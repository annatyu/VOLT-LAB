import type { DrinkSpec } from './drinksData';

interface DrinkDetailModalProps {
  drink: DrinkSpec | null;
  imageUrl?: string;
  isInLog: boolean;
  onClose: () => void;
  onToggleLog: (name: string) => void;
}

export function DrinkDetailModal({
  drink,
  imageUrl,
  isInLog,
  onClose,
  onToggleLog,
}: DrinkDetailModalProps) {
  if (!drink) return null;

  const metrics = [
    { label: 'Кофеин', value: `${drink.caffeineMg} мг` },
    { label: 'Таурин', value: `${drink.taurineMg} мг` },
    { label: 'Сахар', value: `${drink.sugarG} г` },
    { label: 'Калории', value: `${drink.caloriesKcal} ккал` },
  ];

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(10, 12, 14, 0.84)',
        backdropFilter: 'blur(6px)',
        display: 'grid',
        placeItems: 'center',
        zIndex: 115,
        padding: '16px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#14171a',
          border: '1px solid #2a3036',
          borderRadius: '18px',
          padding: '24px',
          width: 'min(94vw, 520px)',
          display: 'grid',
          gap: '18px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
          <div>
            <small style={{ color: '#c8ff2e', letterSpacing: '0.08em' }}>
              {drink.brand.toUpperCase()} · {drink.volumeMl} ML · {drink.flavorTag}
            </small>
            <h2 style={{ margin: '6px 0 0' }}>{drink.name}</h2>
          </div>
          <button type="button" onClick={onClose}>✕</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: imageUrl ? '130px 1fr' : '1fr', gap: '16px', alignItems: 'center' }}>
          {imageUrl && (
            <img
              src={imageUrl}
              alt={drink.name}
              style={{
                width: '130px',
                height: '150px',
                objectFit: 'cover',
                borderRadius: '12px',
                border: '1px solid #2a3036',
              }}
            />
          )}
          <div style={{ display: 'grid', gap: '10px' }}>
            <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.5, opacity: 0.85 }}>
              {drink.description}
            </p>
            <div style={{ fontSize: '20px', fontWeight: 700, color: '#c8ff2e' }}>
              ~ {drink.priceRub} ₽ <small style={{ fontSize: '12px', fontWeight: 400, opacity: 0.7 }}>средняя цена</small>
            </div>
          </div>
        </div>

        {/* Сетка химического состава (из Must Have отчета) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '8px',
          }}
        >
          {metrics.map((m) => (
            <div
              key={m.label}
              style={{
                background: '#0d0f11',
                border: '1px solid #24292e',
                borderRadius: '10px',
                padding: '10px 8px',
                textAlign: 'center',
              }}
            >
              <small style={{ display: 'block', opacity: 0.65, fontSize: '11px' }}>{m.label}</small>
              <strong style={{ fontSize: '15px' }}>{m.value}</strong>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button type="button" onClick={onClose}>
            Закрыть
          </button>
          <button
            type="button"
            className="lime"
            onClick={() => onToggleLog(drink.name)}
          >
            {isInLog ? '✓ В моей коллекции (убрать)' : '＋ Добавить в My Log'}
          </button>
        </div>
      </div>
    </div>
  );
}
