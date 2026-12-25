import { useEffect, useState } from 'react';

export interface LogItem {
  id: string;
  name: string;
  rating: number; // от 1 до 5 звёзд
  date: string;
  note: string;
}

interface TastingModalProps {
  item: LogItem | null;
  imageUrl?: string;
  onClose: () => void;
  onSave: (id: string, rating: number, note: string) => void;
  onDelete: (id: string) => void;
}

export function TastingModal({
  item,
  imageUrl,
  onClose,
  onSave,
  onDelete,
}: TastingModalProps) {
  const [rating, setRating] = useState(5);
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (item) {
      setRating(item.rating || 5);
      setNote(item.note || '');
    }
  }, [item]);

  if (!item) return null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!item) return;
    onSave(item.id, rating, note.trim());
    onClose();
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(10, 12, 14, 0.82)',
        backdropFilter: 'blur(6px)',
        display: 'grid',
        placeItems: 'center',
        zIndex: 110,
      }}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#14171a',
          border: '1px solid #2a3036',
          borderRadius: '16px',
          padding: '24px',
          width: 'min(92vw, 420px)',
          display: 'grid',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {imageUrl && (
            <img
              src={imageUrl}
              alt={item.name}
              style={{
                width: 56,
                height: 56,
                objectFit: 'cover',
                borderRadius: '10px',
                border: '1px solid #2a3036',
              }}
            />
          )}
          <div>
            <small style={{ color: '#c8ff2e', letterSpacing: '0.08em' }}>
              TASTING NOTE · {item.date}
            </small>
            <h3 style={{ margin: '4px 0 0' }}>{item.name}</h3>
          </div>
        </div>

        {/* Выбор оценки в виде звёзд */}
        <div>
          <small style={{ display: 'block', marginBottom: '6px', opacity: 0.75 }}>
            Оценка вкуса
          </small>
          <div style={{ display: 'flex', gap: '6px' }}>
            {[1, 2, 3, 4, 5].map((star) => {
              const active = (hoveredStar ?? rating) >= star;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredStar(star)}
                  onMouseLeave={() => setHoveredStar(null)}
                  style={{
                    background: 'transparent',
                    border: '1px solid #2a3036',
                    borderRadius: '8px',
                    padding: '6px 10px',
                    fontSize: '20px',
                    cursor: 'pointer',
                    color: active ? '#c8ff2e' : '#555d66',
                  }}
                >
                  ★
                </button>
              );
            })}
          </div>
        </div>

        {/* Поле комментария */}
        <div style={{ display: 'grid', gap: '6px' }}>
          <small style={{ opacity: 0.75 }}>Комментарий и впечатления</small>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Например: яркий цитрусовый вкус, без приторной сладости…"
            style={{
              background: '#0d0f11',
              color: '#fff',
              border: '1px solid #2a3036',
              borderRadius: '10px',
              padding: '10px 12px',
              fontFamily: 'inherit',
              resize: 'vertical',
            }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
          <button
            type="button"
            onClick={() => {
              onDelete(item.id);
              onClose();
            }}
            style={{ color: '#ff6b6b' }}
          >
            Удалить
          </button>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="lime">
              Сохранить ↗
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
