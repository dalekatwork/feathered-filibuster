import { useEffect, useRef, useState } from "react";
import { HEIGHT, WIDTH, makeWorld, spawnBird, step, type Rules } from "./flock";

const START = 300;

export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef(makeWorld(START));
  const [rules, setRules] = useState<Rules>({ cohesion: 1, alignment: 1, separation: 1, fear: 1 });
  const rulesRef = useRef(rules);
  rulesRef.current = rules;
  const [stats, setStats] = useState({ birds: START, caught: 0, fps: 0 });

  useEffect(() => {
    let raf = 0;
    let frames = 0;
    let last = performance.now();
    const loop = (now: number) => {
      step(world.current, rulesRef.current);
      const ctx = canvas.current?.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "rgba(236, 253, 245, 0.35)";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.fillStyle = "#1c1917";
        for (const b of world.current.birds) {
          const a = Math.atan2(b.vy, b.vx);
          ctx.beginPath();
          ctx.moveTo(b.x + Math.cos(a) * 4, b.y + Math.sin(a) * 4);
          ctx.lineTo(b.x + Math.cos(a + 2.5) * 3, b.y + Math.sin(a + 2.5) * 3);
          ctx.lineTo(b.x + Math.cos(a - 2.5) * 3, b.y + Math.sin(a - 2.5) * 3);
          ctx.fill();
        }
        const h = world.current.hawk;
        ctx.fillStyle = "#b91c1c";
        ctx.beginPath();
        ctx.arc(h.x, h.y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      frames++;
      if (now - last > 500) {
        setStats({ birds: world.current.birds.length, caught: world.current.caught, fps: Math.round((frames * 1000) / (now - last)) });
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const slider = (key: keyof Rules, label: string) => (
    <label key={key} className="block text-sm">
      {label} {rules[key].toFixed(1)}
      <input
        type="range"
        min={0}
        max={3}
        step={0.1}
        value={rules[key]}
        onChange={(e) => setRules({ ...rules, [key]: Number(e.target.value) })}
        className="w-full"
      />
    </label>
  );

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="font-serif text-4xl">Feathered Filibuster</h1>
      <p className="mb-4 text-emerald-300">A flock of starlings, one hungry hawk, and four rules.</p>
      <div className="grid gap-6 lg:grid-cols-[1fr_15rem]">
        <canvas ref={canvas} width={WIDTH} height={HEIGHT} className="w-full rounded border border-emerald-800 bg-emerald-50" />
        <aside className="space-y-3">
          <p className="font-mono text-sm">
            Starlings {stats.birds} · Caught {stats.caught} · {stats.fps} fps
          </p>
          {slider("cohesion", "Cohesion")}
          {slider("alignment", "Alignment")}
          {slider("separation", "Separation")}
          {slider("fear", "Fear of hawk")}
          <button
            onClick={() => world.current.birds.push(...Array.from({ length: 50 }, spawnBird))}
            className="w-full rounded border border-emerald-700 px-3 py-1"
          >
            Release 50 starlings
          </button>
          <button
            onClick={() => (world.current = makeWorld(START))}
            className="w-full rounded border border-emerald-700 px-3 py-1"
          >
            Reset
          </button>
        </aside>
      </div>
    </main>
  );
}
