import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, TextureLoader } from 'three';
import './style.css';
/// <reference path="./virtual-texture-manifest.d.ts" />
import { textures } from 'virtual:texture-manifest';
import { GoogleAuthModal, type UserProfile } from './GoogleAuthModal';
import { TastingModal, type LogItem } from './TastingModal';
import { FiltersBar, type BrandFilter, type RatingFilter } from './FiltersBar.tsx';
import { DRINKS_CATALOG, type DrinkSpec } from './drinksData';
import { DrinkDetailModal } from './DrinkDetailModal';
import { DailyNormCalculator } from './DailyNormCalculator';


const names = [
  'Monster Ultra Paradise',
  'Monster Mango Loco',
  'Monster Energy Original',
  'Red Bull Classic',
  'Red Bull Peach Edition',
  'Red Bull Purple Edition',
  'Neon Voltage',
];

// Разбиваем название карточки и имя файла на нормализованные токены (слова)
function tokenizeName(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/i, '') // убираем расширение файла
    .replace(/[^a-z0-9]+/g, ' ') // _, -, пробелы и т.п. -> пробел
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

// Считаем оценку совпадения между названием карточки и именем файла
function scoreTextureMatch(drinkName: string, textureName: string): number {
  const drinkTokens = tokenizeName(drinkName);
  const fileTokens = tokenizeName(textureName);
  if (drinkTokens.length === 0 || fileTokens.length === 0) return 0;

  const drinkSet = new Set(drinkTokens);
  const fileSet = new Set(fileTokens);

  // 1. Точное совпадение набора слов после нормализации
  if (drinkTokens.join('_') === fileTokens.join('_')) return 1000;

  // 2. Количество общих слов
  let common = 0;
  for (const token of drinkSet) {
    if (fileSet.has(token)) common += 1;
  }
  if (common === 0) return 0;

  // 3. Штраф за лишние слова-модификаторы вкуса/издания в файле, которых нет в названии карточки
  const variantModifiers = new Set([
    'classic',
    'peach',
    'purple',
    'ultra',
    'paradise',
    'mango',
    'loco',
    'original',
    'juiced',
    'green',
    'edition',
  ]);

  let extraVariantPenalty = 0;
  for (const token of fileSet) {
    if (!drinkSet.has(token) && variantModifiers.has(token)) {
      extraVariantPenalty += 3;
    }
  }

  // 4. Учитываем покрытие названия карточки и точность совпадения имени файла
  const coverage = common / drinkSet.size;
  const precision = common / fileSet.size;

  return common * 10 + coverage * 25 + precision * 15 - extraVariantPenalty;
}

const sideTextures = textures.filter((texture) => !/cap|lid|top|bottom|base|dno|krysh/i.test(texture.name));
const topTextureFile = textures.find((texture) => /cap|lid|top|krysh/i.test(texture.name));
const bottomTextureFile = textures.find((texture) => /bottom|base|dno/i.test(texture.name));
const greenTexture = sideTextures.find((texture) => /monster.?green|green.?monster/i.test(texture.name));

// Ищем текстуру с максимальным баллом совпадения по названию карточки и имени файла
function sidePathFor(name: string): string {
  let bestUrl = '';
  let bestScore = 0;

  for (const texture of sideTextures) {
    const score = scoreTextureMatch(name, texture.name);
    if (score > bestScore) {
      bestScore = score;
      bestUrl = texture.url;
    }
  }

  // Порог отсечения, чтобы не подставлять случайную банку при слабом совпадении
  return bestScore >= 15 ? bestUrl : '';
}

function makeCapTexture(image: HTMLImageElement) {
  const size = Math.min(image.naturalWidth, image.naturalHeight);
  const insetX = (image.naturalWidth - size) / 2;
  const insetY = (image.naturalHeight - size) / 2;
  const cropInset = size * 0.095;
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 768;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not create texture canvas');
  context.drawImage(
    image,
    insetX + cropInset,
    insetY + cropInset,
    size - cropInset * 2,
    size - cropInset * 2,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function Can({ textureUrl }: { textureUrl: string }) {
  const sideTexture = useLoader(TextureLoader, textureUrl);
  const [topSource, bottomSource] = useLoader(TextureLoader, [
    topTextureFile?.url || '',
    bottomTextureFile?.url || '',
  ]);
  const topTexture = useMemo(() => makeCapTexture(topSource.image), [topSource]);
  const bottomTexture = useMemo(() => makeCapTexture(bottomSource.image), [bottomSource]);

  sideTexture.wrapS = RepeatWrapping;
  sideTexture.colorSpace = SRGBColorSpace;
  // Put the middle of the flattened label at the camera-facing point of the can.
  sideTexture.offset.x = 0.5;

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 4, 5]} intensity={1.5} />

      {/* Printed cylindrical label */}
      <mesh>
        <cylinderGeometry args={[0.68, 0.68, 2.4, 96, 1, true]} />
        <meshStandardMaterial map={sideTexture} metalness={0.24} roughness={0.42} />
      </mesh>

      {/* Rolled top and bottom seams */}
      <mesh position={[0, 1.185, 0]}>
        <cylinderGeometry args={[0.68, 0.64, 0.065, 96]} />
        <meshStandardMaterial color="#899598" metalness={0.94} roughness={0.25} />
      </mesh>
      <mesh position={[0, -1.185, 0]}>
        <cylinderGeometry args={[0.68, 0.64, 0.065, 96]} />
        <meshStandardMaterial color="#778285" metalness={0.95} roughness={0.28} />
      </mesh>

      {/* UV-mapped lid and base disks */}
      <mesh position={[0, 1.219, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.59, 96]} />
        <meshStandardMaterial map={topTexture} metalness={0.55} roughness={0.34} />
      </mesh>
      <mesh position={[0, -1.219, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.57, 96]} />
        <meshStandardMaterial map={bottomTexture} metalness={0.55} roughness={0.36} />
      </mesh>

      {/* Raised rolled rims */}
      <mesh position={[0, 1.223, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.625, 0.025, 12, 96]} />
        <meshStandardMaterial color="#d2d8d6" metalness={0.96} roughness={0.22} />
      </mesh>
      <mesh position={[0, -1.223, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.62, 0.023, 12, 96]} />
        <meshStandardMaterial color="#aeb8b8" metalness={0.96} roughness={0.25} />
      </mesh>

      <OrbitControls autoRotate autoRotateSpeed={0.8} enableZoom={false} enableDamping dampingFactor={0.08} />
    </>
  );
}

function App() {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('volt_user');
      return saved ? (JSON.parse(saved) as UserProfile) : null;
    } catch {
      return null;
    }
  });
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  // Отдельный ключ хранения для каждого Google-аккаунта
  const storageKey = user ? `logs_${user.email}` : 'logs_guest';

  function handleGoogleLogin(profile: UserProfile) {
    setUser(profile);
    localStorage.setItem('volt_user', JSON.stringify(profile));
    setIsLoginOpen(false);
  }

  function handleLogout() {
    setUser(null);
    localStorage.removeItem('volt_user');
    if (page === 'My log') setPage('Discover');
  }

  const [page, setPage] = useState('Discover');
  const [query, setQuery] = useState('');
  const [drink, setDrink] = useState(0);
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [logs, setLogs] = useState<LogItem[]>(() => {
  try {
    const key = user ? `logs_${user.email || user.name}` : 'logs_guest';
    return JSON.parse(localStorage.getItem(key) || '[]') as LogItem[];
  } catch {
    return [];
  }
});
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [brandFilter, setBrandFilter] = useState<BrandFilter>('All');
  const [onlyInLog, setOnlyInLog] = useState(false);
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>('all');

  const activeFiltersCount =
    page === 'My log'
      ? Number(ratingFilter !== 'all')
      : Number(brandFilter !== 'All') + Number(onlyInLog);

  function resetFilters() {
    setBrandFilter('All');
    setOnlyInLog(false);
    setRatingFilter('all');
  }


  // Автоматически загружаем дневник при входе, выходе или смене аккаунта
  useEffect(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(storageKey) || '[]') as Array<Partial<LogItem>>;
      setLogs(
        parsed.map((item, idx) => ({
          id: item.id || `legacy-${idx}-${Date.now()}`,
          name: item.name || 'Unknown Drink',
          rating: typeof item.rating === 'number' ? item.rating : 0,
          date: item.date || new Date().toLocaleDateString(),
          note: item.note || '',
        })),
      );
    } catch {
      setLogs([]);
    }
  }, [storageKey]);


   const [detailDrink, setDetailDrink] = useState<DrinkSpec | null>(null);

  const activeDrinkSpec = DRINKS_CATALOG[drink] ?? DRINKS_CATALOG[0];
  const activeName = activeDrinkSpec.name;

  // Вычисляем текстуру для 3D-банки один раз через useMemo
  const activeTextureUrl = useMemo(() => {
    return sidePathFor(activeName) || greenTexture?.url || sideTextures[0]?.url || '';
  }, [activeName]);

  const totalCountLabel = String(DRINKS_CATALOG.length).padStart(2, '0');
  const currentCountLabel = String(drink + 1).padStart(2, '0');


  function toggleMyLog(name: string) {
    // Если пользователь не авторизован — открываем окно входа через Google
    if (!user) {
      setIsLoginOpen(true);
      return;
    }

    const exists = logs.some((item) => item.name === name);

    if (exists) {
      const updated = logs.filter((item) => item.name !== name);
      setLogs(updated);
      localStorage.setItem(storageKey, JSON.stringify(updated));
      return;
    }

    const newEntry: LogItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      rating: 0,
      date: new Date().toLocaleDateString(),
      note: '',
    };
    const updated = [newEntry, ...logs];
    setLogs(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  }


    function handleSaveLog(id: string, rating: number, note: string) {
    const updated = logs.map((item) =>
      item.id === id ? { ...item, rating, note } : item,
    );
    setLogs(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  }

  function handleDeleteLog(id: string) {
    const updated = logs.filter((item) => item.id !== id);
    setLogs(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  }


  const editingItem = logs.find((item) => item.id === editingLogId) || null;

  return (
    <>
      <header>
  <b>⚡ VOLT / LAB</b>
  <nav>
    {['Discover', 'Catalog', 'My log'].map((item) => (
      <button key={item} onClick={() => setPage(item)}>
        {item === 'My log' ? `My log (${logs.length})` : item}
      </button>
    ))}
  </nav>

  {user ? (
  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
    {user.picture && (
      <img
        src={user.picture}
        alt={user.name}
        style={{ width: 28, height: 28, borderRadius: '50%' }}
      />
    )}
    <span style={{ fontSize: '13px', opacity: 0.9 }}>{user.name}</span>
    <button onClick={handleLogout}>Выйти</button>
  </div>
) : (
  <button className="lime" onClick={() => setIsLoginOpen(true)}>
    SIGN IN WITH GOOGLE ↗
  </button>
)}
</header>
      <main>
        <section className="hero">
          <div>
            <small>THE DAILY CHARGE · CURATED</small>
            <h1>Find your<br /><em>frequency.</em></h1>
            <p>Energy, by design. Explore the can, compare the chemistry, keep your own tasting log.</p>
            <button className="lime" onClick={() => setPage('Catalog')}>Explore the lineup ↗</button>
            <div className="stats">
              <span>{totalCountLabel} <small>CURATED CANS</small></span>
              <span>360° <small>TURN THE CAN</small></span>
            </div>
          </div>
          <div className="can">
            {activeTextureUrl && topTextureFile && bottomTextureFile ? (
              <Canvas camera={{ position: [0, 0, 4], fov: 36 }} fallback={<p className="canvas-error">WebGL недоступен в этом браузере</p>}>
                <Can textureUrl={activeTextureUrl} />
              </Canvas>
            ) : <p>Place JPEG label textures in public/textures.</p>}
            <label>{currentCountLabel} / {totalCountLabel} — {activeName}</label>
          </div>
                </section>

        <div className="bar">
          <h2>{page === 'My log' ? 'Your tasting log' : 'The lineup'}</h2>
          <input
            placeholder="Search…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button
            className={activeFiltersCount > 0 ? 'lime' : undefined}
            onClick={() => setIsFiltersOpen((prev) => !prev)}
          >
            {isFiltersOpen ? 'FILTERS −' : 'FILTERS +'}
            {activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ''}
          </button>
        </div>

        <FiltersBar
          isOpen={isFiltersOpen}
          isMyLog={page === 'My log'}
          brandFilter={brandFilter}
          onlyInLog={onlyInLog}
          ratingFilter={ratingFilter}
          onBrandChange={setBrandFilter}
          onOnlyInLogChange={setOnlyInLog}
          onRatingChange={setRatingFilter}
          onReset={resetFilters}
        />
               {page === 'My log' ? (
          <>
         <DailyNormCalculator logs={logs} />

         {logs.length === 0 ? (
           <p style={{ opacity: 0.75, padding: '24px 0' }}>
             В вашем дневнике пока пусто. Нажмите <strong>＋ Add tasting</strong> на любой банке в каталоге!
           </p>
         ) : (
           <div className="grid">
                          {logs
              .filter((item) => {
                const matchesQuery = item.name.toLowerCase().includes(query.toLowerCase());
                if (!matchesQuery) return false;
                if (ratingFilter === '5') return item.rating === 5;
                if (ratingFilter === '4plus') return item.rating >= 4;
                if (ratingFilter === 'unrated') return item.rating === 0;
                return true;
              })
              .map((item) => {

                  const imageUrl = sidePathFor(item.name);
                  const starsLabel =
                    item.rating > 0
                      ? '★'.repeat(item.rating) + '☆'.repeat(5 - item.rating)
                      : '☆☆☆☆☆ (без оценки)';

                  return (
                    <article
                      className="drink-card"
                      key={item.id}
                      onClick={() => setEditingLogId(item.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="drink-image">
                        {imageUrl ? (
                          <img src={imageUrl} alt={`${item.name} can artwork`} loading="lazy" decoding="async" />
                        ) : (
                          <span className="missing-art">No artwork</span>
                        )}
                        <span className="drink-volume">{item.date}</span>
                      </div>
                      <div className="drink-info">
                        <small
                            style={{
                              color: '#c8ff2e',
                              fontSize: '20px',
                              letterSpacing: '2px',
                              lineHeight: 1.2,
                            }}
                          >
                            {starsLabel}
                          </small>

                        <h3>{item.name}</h3>
                        <p>{item.note ? item.note : 'Нажмите на карточку, чтобы поставить оценку и оставить отзыв'}</p>
                        <button
                          onClick={(event) => {
                            event.stopPropagation();
                            setEditingLogId(item.id);
                          }}
                        >
                          ✎ Оценить / Комментарий
                        </button>
                      </div>
                    </article>
                  );
                })}
            </div>
          )}
          </>
        ) : (
                    <div className="grid">
            {DRINKS_CATALOG
              .filter((item) => {
                const matchesQuery = item.name.toLowerCase().includes(query.toLowerCase());
                if (!matchesQuery) return false;

                if (brandFilter !== 'All' && item.brand !== brandFilter) {
                  return false;
                }

                if (onlyInLog && !logs.some((logItem) => logItem.name === item.name)) {
                  return false;
                }

                return true;
              })
              .map((item, idx) => {
                const fullIndex = DRINKS_CATALOG.findIndex((d) => d.id === item.id);
                const imageUrl = sidePathFor(item.name);
                const isInLog = logs.some((logItem) => logItem.name === item.name);

                return (
                  <article
                    className="drink-card"
                    key={item.id}
                    onClick={() => {
                      setDrink(fullIndex >= 0 ? fullIndex : idx);
                      setDetailDrink(item);
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="drink-image">
                      {imageUrl ? (
                        <img src={imageUrl} alt={`${item.name} can artwork`} loading="lazy" decoding="async" />
                      ) : (
                        <span className="missing-art">Add a matching image in textures</span>
                      )}
                      <span className="drink-volume">{item.volumeMl} ML · {item.priceRub} ₽</span>
                    </div>
                    <div className="drink-info">
                      <small>{item.brand.toUpperCase()} · {String(fullIndex + 1).padStart(2, '0')}</small>
                      <h3>{item.name}</h3>
                      <p>{item.caffeineMg} mg caffeine · {item.sugarG} g sugar</p>
                      <button
                        className={isInLog ? 'lime' : undefined}
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleMyLog(item.name);
                        }}
                      >
                        {isInLog ? '✓ In My Log' : '＋ Add tasting'}
                      </button>
                    </div>
                  </article>
                );
              })}
          </div>

        )}
      </main>


      <TastingModal
        item={editingItem}
        imageUrl={editingItem ? sidePathFor(editingItem.name) : undefined}
        onClose={() => setEditingLogId(null)}
        onSave={handleSaveLog}
        onDelete={handleDeleteLog}
      />
      <DrinkDetailModal
        drink={detailDrink}
        imageUrl={detailDrink ? sidePathFor(detailDrink.name) : undefined}
        isInLog={detailDrink ? logs.some((item) => item.name === detailDrink.name) : false}
        onClose={() => setDetailDrink(null)}
        onToggleLog={toggleMyLog}
      />

      <GoogleAuthModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onSuccess={handleGoogleLogin}
      />
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);