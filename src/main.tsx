import { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, TextureLoader } from 'three';
import './style.css';
/// <reference path="./virtual-texture-manifest.d.ts" />
import { textures } from 'virtual:texture-manifest';

interface LogItem {
  name: string;
  score: number;
  date: string;
  note: string;
}

const names = [
  'Monster Ultra Paradise',
  'Monster Mango Loco',
  'Monster Energy Original',
  'Red Bull Classic',
  'Red Bull Purple Edition',
  'Neon Voltage',
];

const sideTextures = textures.filter((texture) => !/cap|lid|top|bottom|base|dno|krysh/i.test(texture.name));
const topTextureFile = textures.find((texture) => /cap|lid|top|krysh/i.test(texture.name));
const bottomTextureFile = textures.find((texture) => /bottom|base|dno/i.test(texture.name));
const greenTexture = sideTextures.find((texture) => /monster.?green|green.?monster/i.test(texture.name));
const sidePathFor = (index: number) => {
  if (!sideTextures.length) return '';
  if (index === 0 && greenTexture) return greenTexture.url;
  return sideTextures[index % sideTextures.length].url;
};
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

function Can({ index = 0 }: { index?: number }) {
  const sidePath = sidePathFor(index);
  const sideTexture = useLoader(TextureLoader, sidePath);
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

      {/* Simple embossed pull tab */}
      <mesh position={[0, 1.23, 0.09]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.115, 0.018, 10, 40]} />
        <meshStandardMaterial color="#687476" metalness={0.96} roughness={0.22} />
      </mesh>
      <mesh position={[0, 1.232, 0.09]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.085, 0.008, 8, 40]} />
        <meshStandardMaterial color="#d0d6d4" metalness={0.96} roughness={0.2} />
      </mesh>
      <mesh position={[0, 1.234, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
        <boxGeometry args={[0.04, 0.14, 0.012]} />
        <meshStandardMaterial color="#c3cbca" metalness={0.96} roughness={0.2} />
      </mesh>

      <OrbitControls autoRotate autoRotateSpeed={0.8} enableZoom={false} enableDamping dampingFactor={0.08} />
    </>
  );
}

function App() {
  const [page, setPage] = useState('Discover');
  const [query, setQuery] = useState('');
  const [drink, setDrink] = useState(0);
  const [logs, setLogs] = useState<LogItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('logs') || '[]') as LogItem[];
    } catch {
      return [];
    }
  });

  function add(name: string) {
    const updated = [
      { name, score: 9, date: new Date().toLocaleDateString(), note: 'Bright, crisp finish.' },
      ...logs,
    ];
    setLogs(updated);
    localStorage.setItem('logs', JSON.stringify(updated));
  }

  return (
    <>
      <header>
        <b>⚡ VOLT / LAB</b>
        <nav>
          {['Discover', 'Catalog', 'My log'].map((item) => (
            <button key={item} onClick={() => setPage(item)}>{item}</button>
          ))}
        </nav>
        <button className="lime">DEMO LOGIN ↗</button>
      </header>
      <main>
        <section className="hero">
          <div>
            <small>THE DAILY CHARGE · CURATED</small>
            <h1>Find your<br /><em>frequency.</em></h1>
            <p>Energy, by design. Explore the can, compare the chemistry, keep your own tasting log.</p>
            <button className="lime" onClick={() => setPage('Catalog')}>Explore the lineup ↗</button>
            <div className="stats">
              <span>06 <small>CURATED CANS</small></span>
              <span>360° <small>TURN THE CAN</small></span>
            </div>
          </div>
          <div className="can">
            {sideTextures.length > 0 && topTextureFile && bottomTextureFile ? (
              <Canvas camera={{ position: [0, 0, 4], fov: 36 }} fallback={<p className="canvas-error">WebGL недоступен в этом браузере</p>}>
                <Can index={drink} />
              </Canvas>
            ) : <p>Place JPEG label textures in public/textures.</p>}
            <label>0{drink + 1} / 06 — {names[drink]}</label>
          </div>
        </section>
        <div className="bar">
          <h2>{page === 'My log' ? 'Your tasting log' : 'The lineup'}</h2>
          <input placeholder="Search the lineup…" value={query} onChange={(event) => setQuery(event.target.value)} />
          <button>FILTERS +</button>
        </div>
        <div className="grid">
          {names.filter((name) => name.toLowerCase().includes(query.toLowerCase())).map((name) => {
            const index = names.indexOf(name);
            return (
              <article className="drink-card" key={name} onClick={() => { setDrink(index); setPage('Detail'); }}>
                <div className="drink-image">
                  <img src={sidePathFor(index)} alt={`${name} can artwork`} loading="lazy" decoding="async" />
                  <span className="drink-volume">500 ML</span>
                </div>
                <div className="drink-info">
                  <small>ENERGY · {String(index + 1).padStart(2, '0')}</small>
                  <h3>{name}</h3>
                  <p>160 mg caffeine · 0 g sugar</p>
                  <button onClick={(event) => { event.stopPropagation(); add(name); }}>＋ Add tasting</button>
                </div>
              </article>
            );
          })}
        </div>
        {page === 'My log' && logs.map((item, index) => (
          <p key={`${item.date}-${item.name}-${index}`}>{item.date} · {item.name} · {item.score}/10 — {item.note}</p>
        ))}
      </main>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);





