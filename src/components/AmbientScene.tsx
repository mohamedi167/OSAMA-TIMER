import { useEffect, useRef, useState } from 'react';

type Scene = 'off' | 'rain' | 'fire' | 'snow';
const OPTIONS: [Scene, string][] = [['off', 'بدون'], ['rain', '🌧️ مطر'], ['fire', '🔥 نار'], ['snow', '❄️ تلج']];

// Sounds are generated in the browser, so no audio files are needed
function startSound(ctx: AudioContext, out: AudioNode, scene: Scene) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = scene === 'rain' ? white * 0.5 : last * 3.5;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buf;
  noise.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = scene === 'snow' ? 'bandpass' : 'lowpass';
  filter.frequency.value = scene === 'rain' ? 3500 : scene === 'fire' ? 500 : 400;
  const gain = ctx.createGain();
  gain.gain.value = scene === 'rain' ? 0.35 : 0.6;
  noise.connect(filter).connect(gain).connect(out);
  noise.start();

  const timer = window.setInterval(() => {
    if (ctx.state !== 'running') return;
    const t = ctx.currentTime;
    if (scene === 'snow') {
      // slow wind gusts
      filter.frequency.setTargetAtTime(250 + Math.random() * 400, t, 1.5);
    } else if (Math.random() < (scene === 'rain' ? 0.7 : 0.45)) {
      // rain drops or wood crackles
      const src = ctx.createBufferSource();
      const click = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.02), ctx.sampleRate);
      const c = click.getChannelData(0);
      for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length) ** 4;
      const g = ctx.createGain();
      g.gain.value = scene === 'fire' ? 0.2 + Math.random() * 0.6 : 0.05 + Math.random() * 0.15;
      src.buffer = click;
      src.connect(g).connect(out);
      src.start(t + Math.random() * 0.1);
    }
  }, scene === 'snow' ? 2000 : 110);

  return () => {
    window.clearInterval(timer);
    noise.stop();
    gain.disconnect();
  };
}

export function AmbientScene({ muted }: { muted: boolean }) {
  const [scene, setScene] = useState<Scene>('off');
  const [volume, setVolume] = useState(0.5);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audio = useRef<{ ctx: AudioContext; master: GainNode } | null>(null);

  // Must run inside a tap, otherwise mobile browsers block the sound
  const choose = (next: Scene) => {
    if (!audio.current) {
      const ctx = new AudioContext();
      const master = ctx.createGain();
      master.connect(ctx.destination);
      audio.current = { ctx, master };
    }
    void audio.current.ctx.resume();
    setScene(next);
  };

  useEffect(() => {
    if (scene === 'off' || !audio.current) return;
    return startSound(audio.current.ctx, audio.current.master, scene);
  }, [scene]);

  // Silence while the adhan is playing
  useEffect(() => {
    if (audio.current) audio.current.master.gain.value = muted ? 0 : volume;
  }, [muted, volume, scene]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const g = canvas?.getContext('2d');
    if (!canvas || !g || scene === 'off') return;
    let w = 0;
    let h = 0;
    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    const parts = Array.from({ length: scene === 'fire' ? 90 : 140 }, () => ({
      x: Math.random(),
      y: Math.random(),
      s: Math.random(),
    }));
    let frame = 0;
    const draw = (time: number) => {
      g.clearRect(0, 0, w, h);
      if (scene === 'fire') {
        const cx = w / 2;
        const base = h - 40;
        g.globalCompositeOperation = 'lighter';
        for (const p of parts) {
          p.y += 0.008 + p.s * 0.012;
          if (p.y > 1) Object.assign(p, { y: 0, x: Math.random(), s: Math.random() });
          const x = cx + (p.x - 0.5) * 180 * (1 - p.y) + Math.sin(time / 200 + p.s * 9) * 8;
          g.fillStyle = `rgba(255, ${Math.floor(180 - p.y * 140)}, 20, ${0.3 * (1 - p.y)})`;
          g.beginPath();
          g.arc(x, base - p.y * 220, (1 - p.y) * (8 + p.s * 18), 0, Math.PI * 2);
          g.fill();
        }
        g.globalCompositeOperation = 'source-over';
        g.lineCap = 'round';
        g.lineWidth = 22;
        for (const [a, color] of [[-1, '#4a2a14'], [1, '#5c351a']] as const) {
          g.strokeStyle = color;
          g.beginPath();
          g.moveTo(cx - 95, base + a * 16);
          g.lineTo(cx + 95, base - a * 16);
          g.stroke();
        }
      } else {
        for (const p of parts) {
          const rain = scene === 'rain';
          p.y = (p.y + (rain ? 0.015 + p.s * 0.012 : 0.001 + p.s * 0.002)) % 1;
          const x = p.x * w + (rain ? 0 : Math.sin(time / 1200 + p.s * 20) * 25);
          const y = p.y * h;
          g.beginPath();
          if (rain) {
            g.strokeStyle = 'rgba(160, 200, 255, 0.35)';
            g.moveTo(x, y);
            g.lineTo(x - 2, y + 14 + p.s * 10);
            g.stroke();
          } else {
            g.fillStyle = 'rgba(255, 255, 255, 0.7)';
            g.arc(x, y, 1 + p.s * 2.5, 0, Math.PI * 2);
            g.fill();
          }
        }
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      g.clearRect(0, 0, w, h);
    };
  }, [scene]);

  return (
    <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 px-4 pb-4">
      <canvas ref={canvasRef} aria-hidden className="fixed inset-0 -z-10 pointer-events-none" />
      {OPTIONS.map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => choose(id)}
          aria-pressed={scene === id}
          className={`px-3 py-1.5 rounded-full text-xs border cursor-pointer ${
            scene === id ? 'bg-white/15 border-white/30 text-white' : 'border-white/10 text-neutral-400'
          }`}
        >
          {label}
        </button>
      ))}
      {scene !== 'off' && (
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          aria-label="مستوى الصوت"
          className="w-24"
        />
      )}
    </div>
  );
}
