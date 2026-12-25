import { useState } from 'react';
import { DRINKS_CATALOG } from './drinksData';
import type { LogItem } from './TastingModal';

interface DailyNormCalculatorProps {
  logs: LogItem[];
}

const DAILY_CAFFEINE_LIMIT_MG = 400; // безопасная суточная норма кофеина для взрослых
const DAILY_SUGAR_LIMIT_G = 50; // рекомендованный верхний предел добавленного сахара

export function DailyNormCalculator({ logs }: DailyNormCalculatorProps) {
  const [scope, setScope] = useState<'today' | 'all'>('today');

  const todayStr = new Date().toLocaleDateString();
  const targetLogs =
    scope === 'today' ? logs.filter((item) => item.date === todayStr) : logs;

  const totals = targetLogs.reduce(
    (acc, entry) => {
      const spec = DRINKS_CATALOG.find((drink) => drink.name === entry.name);
      if (!spec) return acc;
      return {
        caffeine: acc.caffeine + spec.caffeineMg,
        sugar: acc.sugar + spec.sugarG,
        calories: acc.calories + spec.caloriesKcal,
      };
    },
    { caffeine: 0, sugar: 0, calories: 0 },
  );

  const caffeinePercent = Math.round((totals.caffeine / DAILY_CAFFEINE_LIMIT_MG) * 100);
  const sugarPercent = Math.round((totals.sugar / DAILY_SUGAR_LIMIT_G) * 100);

  const getBarColor = (percent: number) => {
    if (percent > 100) return '#ff5c5c';
    if (percent >= 75) return '#ffb84d';
    return '#c8ff2e';
  };

  return (
    <section
      style={{
        background: '#14171a',
        border: '1px solid #2a3036',
        borderRadius: '16px',
        padding: '20px',
        marginBottom: '24px',
        display: 'grid',
        gap: '16px',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <div>
          <small style={{ color: '#c8ff2e', letterSpacing: '0.08em' }}>
            HEALTH MONITOR · СУТОЧНАЯ НОРМА
          </small>
          <h3 style={{ margin: '4px 0 0' }}>
            Калькулятор кофеина и сахара ({targetLogs.length}{' '}
            {targetLogs.length === 1 ? 'банка' : 'банок'})
          </h3>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className={scope === 'today' ? 'lime' : undefined}
            onClick={() => setScope('today')}
          >
            За сегодня ({todayStr})
          </button>
          <button
            type="button"
            className={scope === 'all' ? 'lime' : undefined}
            onClick={() => setScope('all')}
          >
            Вся коллекция
          </button>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '16px',
        }}
      >
        {/* Шкала кофеина */}
        <div
          style={{
            background: '#0d0f11',
            border: '1px solid #24292e',
            borderRadius: '12px',
            padding: '14px',
            display: 'grid',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
            <span>Кофеин</span>
            <strong>
              {totals.caffeine} / {DAILY_CAFFEINE_LIMIT_MG} мг ({caffeinePercent}%)
            </strong>
          </div>
          <div
            style={{
              height: '8px',
              background: '#1e2328',
              borderRadius: '999px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${Math.min(100, caffeinePercent)}%`,
                height: '100%',
                background: getBarColor(caffeinePercent),
                transition: 'width 0.25s ease',
              }}
            />
          </div>
          <small style={{ opacity: 0.7 }}>
            {caffeinePercent > 100
              ? 'Превышена суточная норма кофеина (400 мг)'
              : `Осталось в запасе: ${Math.max(0, DAILY_CAFFEINE_LIMIT_MG - totals.caffeine)} мг`}
          </small>
        </div>

        {/* Шкала сахара */}
        <div
          style={{
            background: '#0d0f11',
            border: '1px solid #24292e',
            borderRadius: '12px',
            padding: '14px',
            display: 'grid',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
            <span>Сахар</span>
            <strong>
              {totals.sugar} / {DAILY_SUGAR_LIMIT_G} г ({sugarPercent}%)
            </strong>
          </div>
          <div
            style={{
              height: '8px',
              background: '#1e2328',
              borderRadius: '999px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${Math.min(100, sugarPercent)}%`,
                height: '100%',
                background: getBarColor(sugarPercent),
                transition: 'width 0.25s ease',
              }}
            />
          </div>
          <small style={{ opacity: 0.7 }}>
            {sugarPercent > 100
              ? 'Превышен суточный лимит сахара (50 г)'
              : `Осталось в запасе: ${Math.max(0, DAILY_SUGAR_LIMIT_G - totals.sugar)} г · Калорий: ${totals.calories} ккал`}
          </small>
        </div>
      </div>
    </section>
  );
}
