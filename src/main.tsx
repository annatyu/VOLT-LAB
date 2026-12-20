import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { TextureLoader } from 'three';
import './style.css';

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

const pics = Object.keys(import.meta.glob('/public/textures/*.jpeg')).map((x) =>
  x.replace('/public', '')
);

function Can({ i = 0 }: { i?: number }) {
  const t = useLoader(TextureLoader, pics[i % pics.length]);

  return (
    <Canvas camera={{ position:[0, 0, 4], fov: 36 }}>
      <ambientLight intensity={0.7} />
      <Environment preset="studio" />
      <mesh>
        <cylinderGeometry args={[0.68, 0.68, 2.4, 64, 1, true]} />
        <meshStandardMaterial map={t} metalness={0.3} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.21, 0]}>
        <cylinderGeometry args={[0.63, 0.63, 0.08, 64]} />
        <meshStandardMaterial color="#aeb8bb" metalness={0.9} roughness={0.25} />
      </mesh>
      <OrbitControls autoRotate autoRotateSpeed={1} enableZoom={false} />
    </Canvas>
  );
}

function App() {
  const [page, setPage] = useState('Discover');
  const [query, setQuery] = useState('');
  const [drink, setDrink] = useState(0);
  const [logs, setLogs] = useState<LogItem[]>(JSON.parse(localStorage.logs || '[]'));

  function add() {
    const updated: LogItem[] = [
      {
        name: names[drink],
        score: 9,
        date: new Date().toLocaleDateString(),
        note: 'Bright, crisp finish.',
      },
      ...logs,
    ];
    setLogs(updated);
    localStorage.logs = JSON.stringify(updated);
  }

  return (
    <>
      <header>
        <b>⚡ VOLT / LAB</b>
        <nav>
          {['Discover', 'Catalog', 'My log'].map((x) => (
            <button key={x} onClick={() => setPage(x)}>
              {x}
            </button>
          ))}
        </nav>
        <button className="lime">DEMO LOGIN ↗</button>
      </header>

      <main>
        <section className="hero">
          <div>
            <small>THE DAILY CHARGE · CURATED</small>
            <h1>
              Find your
              <br />
              <em>frequency.</em>
            </h1>
            <p>
              Energy, by design. Explore the can, compare the chemistry, keep your own tasting log.
            </p>
            <button className="lime" onClick={() => setPage('Catalog')}>
              Explore the lineup ↗
            </button>
            <div className="stats">
              <span>
                06 <small>CURATED CANS</small>
              </span>
              <span>
                360° <small>TURN THE CAN</small>
              </span>
            </div>
          </div>

          <div className="can">
            <Can i={drink} />
            <label>
              0{drink + 1} / 06 — {names[drink]}
            </label>
          </div>
        </section>

        <div className="bar">
          <h2>{page === 'My log' ? 'Your tasting log' : 'The lineup'}</h2>
          <input
            placeholder="Search the lineup…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button>FILTERS +</button>
        </div>

        <div className="grid">
          {names
            .filter((n) => n.toLowerCase().includes(query.toLowerCase()))
            .map((n, i) => (
              <article
                key={n}
                onClick={() => {
                  setDrink(i);
                  setPage('Detail');
                }}
              >
                <div className="thumb">
                  <img src={pics[i % pics.length]} alt={n} />
                </div>
                <small>ENERGY · 500 ML</small>
                <h3>{n}</h3>
                <p>160 mg caffeine · 0 g sugar</p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDrink(i);
                    add();
                  }}
                >
                  ＋ Add tasting
                </button>
              </article>
            ))}
        </div>

        {page === 'My log' &&
          logs.map((x, idx) => (
            <p key={idx}>
              {x.date} · {x.name} · {x.score}/10 — {x.note}
            </p>
          ))}
      </main>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
