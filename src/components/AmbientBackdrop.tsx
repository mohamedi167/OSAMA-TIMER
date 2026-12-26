import { useEffect, useRef, useState } from 'react';
import type { AmbienceTheme, AmbientSoundId } from '../types';

const FIREWOOD_PHOTO_URL = '/src/assets/images/realistic_firewood_hearth_1798325874780.jpg';
const OCEAN_PHOTO_URL = '/src/assets/images/realistic_ocean_waves_1798325977818.jpg';

interface AmbientBackdropProps {
  sound: AmbientSoundId;
  ambience: AmbienceTheme;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
  width: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface SnowFlake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
}

interface EmberSpark {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  hue: number;
  swaySeed: number;
  swaySpeed: number;
}

interface SmokeWisp {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  alpha: number;
}

interface FlameTongue {
  xOffset: number;
  yOffset: number;
  width: number;
  height: number;
  speed: number;
  phase: number;
  warmth: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  r: number;
}

export function AmbientBackdrop({ sound, ambience }: AmbientBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [firePhotoError, setFirePhotoError] = useState(false);
  const [oceanPhotoError, setOceanPhotoError] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || sound === 'none') return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drops: RainDrop[] = [];
    const ripples: Ripple[] = [];
    const flakes: SnowFlake[] = [];
    const sparks: EmberSpark[] = [];
    const smokes: SmokeWisp[] = [];
    const stars: Star[] = [];
    const fireflies: Firefly[] = [];

    const flameTongues: FlameTongue[] = [
      { xOffset: -0.055, yOffset: 0.13, width: 22, height: 68, speed: 5.4, phase: 0.2, warmth: 0.85 },
      { xOffset: -0.025, yOffset: 0.12, width: 32, height: 96, speed: 4.3, phase: 1.5, warmth: 1 },
      { xOffset: 0.0, yOffset: 0.115, width: 38, height: 118, speed: 3.9, phase: 2.8, warmth: 1 },
      { xOffset: 0.03, yOffset: 0.125, width: 28, height: 84, speed: 4.8, phase: 4.1, warmth: 0.9 },
      { xOffset: 0.058, yOffset: 0.14, width: 20, height: 62, speed: 5.9, phase: 5.3, warmth: 0.8 },
    ];

    if (sound === 'rain') {
      const count = Math.min(180, Math.max(90, Math.floor(width / 8)));
      for (let i = 0; i < count; i++) {
        const layer = Math.random();
        drops.push({
          x: Math.random() * (width + 200) - 100,
          y: Math.random() * height,
          len: 12 + layer * 24,
          speed: 7 + layer * 9.5,
          alpha: 0.1 + layer * 0.24,
          width: 0.7 + layer * 1.1,
        });
      }
    }

    if (sound === 'snow') {
      const count = Math.min(130, Math.max(55, Math.floor(width / 11)));
      for (let i = 0; i < count; i++) {
        const depth = Math.random();
        flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.2 + depth * 3.8,
          speedY: 0.45 + depth * 1.25,
          swayAmp: 0.4 + Math.random() * 1.3,
          swayFreq: 0.008 + Math.random() * 0.018,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.22 + depth * 0.62,
        });
      }
    }

    if (sound === 'fire') {
      const sparkCount = 46;
      for (let i = 0; i < sparkCount; i++) {
        const sx = width * 0.5 + (Math.random() - 0.5) * Math.min(260, width * 0.28);
        const sy = height - Math.random() * height * 0.62;
        sparks.push({
          x: sx,
          y: sy,
          prevX: sx,
          prevY: sy,
          vx: (Math.random() - 0.5) * 0.65,
          vy: -(0.9 + Math.random() * 2.2),
          size: 0.9 + Math.random() * 1.8,
          life: Math.random() * 160,
          maxLife: 100 + Math.random() * 170,
          hue: 20 + Math.random() * 28,
          swaySeed: Math.random() * Math.PI * 2,
          swaySpeed: 0.025 + Math.random() * 0.035,
        });
      }

      for (let i = 0; i < 16; i++) {
        smokes.push({
          x: width * 0.5 + (Math.random() - 0.5) * 140,
          y: height * 0.72 - Math.random() * height * 0.36,
          vx: (Math.random() - 0.5) * 0.35,
          vy: -(0.35 + Math.random() * 0.55),
          r: 28 + Math.random() * 48,
          life: Math.random() * 240,
          maxLife: 220 + Math.random() * 180,
          alpha: 0.022 + Math.random() * 0.028,
        });
      }
    }

    if (sound === 'night') {
      const starCount = Math.min(110, Math.max(55, Math.floor(width / 14)));
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.8,
          r: 0.6 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.8,
        });
      }
      for (let i = 0; i < 20; i++) {
        fireflies.push({
          x: Math.random() * width,
          y: height * 0.2 + Math.random() * height * 0.72,
          vx: (Math.random() - 0.5) * 0.32,
          vy: (Math.random() - 0.5) * 0.24,
          phase: Math.random() * Math.PI * 2,
          r: 1.5 + Math.random() * 2.2,
        });
      }
    }

    let rafId = 0;
    let frame = 0;

    const render = () => {
      const t = frame * 0.016;
      ctx.clearRect(0, 0, width, height);

      if (sound === 'rain') {
        const mist = ctx.createLinearGradient(0, height * 0.75, 0, height);
        mist.addColorStop(0, 'rgba(30, 58, 92, 0)');
        mist.addColorStop(1, 'rgba(72, 114, 158, 0.14)');
        ctx.fillStyle = mist;
        ctx.fillRect(0, height * 0.75, width, height * 0.25);

        ctx.lineCap = 'round';
        for (const d of drops) {
          ctx.strokeStyle = `rgba(186, 214, 245, ${d.alpha})`;
          ctx.lineWidth = d.width;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - d.len * 0.16, d.y + d.len);
          ctx.stroke();

          if (!prefersReduced) {
            d.y += d.speed;
            d.x -= d.speed * 0.16;
            if (d.y > height + 20) {
              if (Math.random() > 0.65 && ripples.length < 28) {
                ripples.push({
                  x: d.x,
                  y: height - 8 - Math.random() * 34,
                  r: 2,
                  maxR: 12 + Math.random() * 14,
                  alpha: 0.28,
                });
              }
              d.y = -30 - Math.random() * 120;
              d.x = Math.random() * (width + 200) - 40;
            }
          }
        }

        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          ctx.strokeStyle = `rgba(190, 220, 250, ${rp.alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.28, 0, 0, Math.PI * 2);
          ctx.stroke();

          rp.r += 0.55;
          rp.alpha -= 0.011;
          if (rp.alpha <= 0 || rp.r >= rp.maxR) {
            ripples.splice(i, 1);
          }
        }
      }

      if (sound === 'snow') {
        const drift = ctx.createLinearGradient(0, height * 0.82, 0, height);
        drift.addColorStop(0, 'rgba(200, 225, 255, 0)');
        drift.addColorStop(1, 'rgba(215, 232, 255, 0.13)');
        ctx.fillStyle = drift;
        ctx.fillRect(0, height * 0.82, width, height * 0.18);

        ctx.fillStyle = 'rgba(220, 234, 252, 0.08)';
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 24) {
          const mound =
            Math.sin(x * 0.0045) * 10 +
            Math.cos(x * 0.011 + 1.2) * 5 +
            14;
          ctx.lineTo(x, height - mound);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();

        for (const f of flakes) {
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.9);
          grad.addColorStop(0, `rgba(244, 249, 255, ${f.alpha})`);
          grad.addColorStop(0.55, `rgba(218, 234, 252, ${f.alpha * 0.45})`);
          grad.addColorStop(1, 'rgba(218, 234, 252, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.9, 0, Math.PI * 2);
          ctx.fill();

          if (!prefersReduced) {
            f.y += f.speedY;
            f.phase += f.swayFreq;
            f.x += Math.sin(f.phase) * f.swayAmp * 0.6;
            if (f.y > height + 12) {
              f.y = -12;
              f.x = Math.random() * width;
            }
            if (f.x < -12) f.x = width + 12;
            if (f.x > width + 12) f.x = -12;
          }
        }
      }

      if (sound === 'fire') {
        const cx = width * 0.5;
        const scale = Math.max(0.75, Math.min(1.32, width / 980));
        const flameAnchorY = height - Math.min(108, height * 0.13) * scale;

        // 1. Subtle soft drifting smoke wisps above the real wood fire
        for (const sm of smokes) {
          const progress = sm.life / sm.maxLife;
          const fade = Math.sin(progress * Math.PI);
          const sg = ctx.createRadialGradient(sm.x, sm.y, 2, sm.x, sm.y, sm.r);
          sg.addColorStop(0, `rgba(180, 128, 86, ${sm.alpha * fade})`);
          sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
          ctx.fill();

          if (!prefersReduced) {
            sm.x += sm.vx + Math.sin(t * 0.9 + sm.life * 0.02) * 0.35;
            sm.y += sm.vy;
            sm.r += 0.12;
            sm.life += 1;
            if (sm.life >= sm.maxLife) {
              sm.x = cx + (Math.random() - 0.5) * 120 * scale;
              sm.y = flameAnchorY - 40 * scale;
              sm.r = 22 + Math.random() * 24;
              sm.life = 0;
              sm.maxLife = 220 + Math.random() * 170;
            }
          }
        }

        // 2. Additive live flickering flame wisps blended gently over the real wood photo
        ctx.save();
        ctx.globalCompositeOperation = 'screen';

        for (const ft of flameTongues) {
          const fx = cx + ft.xOffset * Math.min(width, 960);
          const fy = height - ft.yOffset * Math.min(height * 0.9, 640);
          const sway1 = Math.sin(t * ft.speed + ft.phase) * 14 * scale;
          const sway2 = Math.cos(t * (ft.speed * 1.43) + ft.phase) * 9 * scale;
          const dynH =
            ft.height *
            scale *
            (0.8 + 0.24 * Math.sin(t * (ft.speed * 1.15) + ft.phase) + 0.12 * Math.cos(t * 8.2 + ft.phase));
          const dynW =
            ft.width *
            scale *
            (0.88 + 0.14 * Math.sin(t * (ft.speed * 0.9) + ft.phase * 1.3));

          const fg = ctx.createLinearGradient(fx, fy + 16 * scale, fx + sway1, fy - dynH);
          fg.addColorStop(0, `rgba(255, 224, 145, ${0.26 * ft.warmth})`);
          fg.addColorStop(0.32, `rgba(255, 142, 34, ${0.28 * ft.warmth})`);
          fg.addColorStop(0.7, `rgba(220, 62, 12, ${0.14 * ft.warmth})`);
          fg.addColorStop(1, 'rgba(120, 15, 0, 0)');

          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.moveTo(fx - dynW * 0.55, fy + 18 * scale);
          ctx.bezierCurveTo(
            fx - dynW * 0.6 + sway2 * 0.35,
            fy - dynH * 0.35,
            fx - dynW * 0.12 + sway1 * 0.7,
            fy - dynH * 0.78,
            fx + sway1,
            fy - dynH
          );
          ctx.bezierCurveTo(
            fx + dynW * 0.24 + sway2 * 0.65,
            fy - dynH * 0.68,
            fx + dynW * 0.58 + sway1 * 0.2,
            fy - dynH * 0.32,
            fx + dynW * 0.55,
            fy + 18 * scale
          );
          ctx.closePath();
          ctx.fill();
        }

        // 3. Soft pulsing hot ember bed bloom directly over the glowing coals
        const coalPulse = 0.8 + 0.2 * Math.sin(t * 3.4) + 0.08 * Math.sin(t * 7.1);
        const coalGrad = ctx.createRadialGradient(
          cx,
          height - 46 * scale,
          12 * scale,
          cx,
          height - 46 * scale,
          210 * scale
        );
        coalGrad.addColorStop(0, `rgba(255, 148, 38, ${0.22 * coalPulse})`);
        coalGrad.addColorStop(0.5, `rgba(210, 60, 10, ${0.1 * coalPulse})`);
        coalGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = coalGrad;
        ctx.fillRect(cx - 260 * scale, height - 240 * scale, 520 * scale, 240 * scale);

        // 4. Realistic elongated glowing spark streaks rising with wind curl
        ctx.lineCap = 'round';
        for (const s of sparks) {
          const progress = s.life / s.maxLife;
          const fade = Math.sin(progress * Math.PI);
          const alpha = Math.min(1, fade * 1.15);

          // Tiny trailing glowing streak (authentic long-exposure spark look)
          ctx.strokeStyle = `hsla(${s.hue}, 100%, 72%, ${alpha * 0.85})`;
          ctx.lineWidth = s.size;
          ctx.beginPath();
          ctx.moveTo(s.prevX, s.prevY);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();

          // Bright hot tip
          ctx.fillStyle = `hsla(${s.hue + 14}, 100%, 88%, ${alpha})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 0.65, 0, Math.PI * 2);
          ctx.fill();

          if (!prefersReduced) {
            s.prevX = s.x;
            s.prevY = s.y;
            s.x += s.vx + Math.sin(t * 2.2 + s.swaySeed) * 0.72;
            s.y += s.vy;
            s.vy *= 0.999;
            s.life += 1;

            if (s.life >= s.maxLife || s.y < -15) {
              const nx = cx + (Math.random() - 0.5) * 200 * scale;
              const ny = flameAnchorY + (Math.random() - 0.5) * 44 * scale;
              s.x = nx;
              s.y = ny;
              s.prevX = nx;
              s.prevY = ny;
              s.vx = (Math.random() - 0.5) * 0.75;
              s.vy = -(1.1 + Math.random() * 2.4);
              s.life = 0;
              s.maxLife = 90 + Math.random() * 175;
              s.hue = 18 + Math.random() * 28;
            }
          }
        }

        ctx.restore();
      }

      if (sound === 'ocean') {
        // 1. Live shimmering moonlight reflection glints dancing on the dark water surface
        const pathCenterX = width * 0.5;
        const glintRows = 26;
        ctx.lineCap = 'round';
        for (let i = 0; i < glintRows; i++) {
          const depth = i / (glintRows - 1); // 0 = far horizon, 1 = close shore
          const y = height * (0.43 + depth * 0.48);
          const spread = (40 + depth * 220) * (width / 1280 + 0.35);
          const twinkle =
            0.5 + 0.5 * Math.sin(t * (1.8 + (i % 5) * 0.55) + i * 2.17);
          const xShift = Math.sin(t * 0.9 + i * 1.3) * (10 + depth * 24);
          const gx = pathCenterX + xShift + Math.sin(i * 4.7) * spread * 0.32;
          const segLen = (8 + depth * 26) * (0.55 + twinkle * 0.6);

          ctx.strokeStyle = `rgba(218, 236, 252, ${(0.04 + depth * 0.14) * twinkle})`;
          ctx.lineWidth = 0.8 + depth * 1.4;
          ctx.beginPath();
          ctx.moveTo(gx - segLen * 0.5, y);
          ctx.lineTo(gx + segLen * 0.5, y);
          ctx.stroke();
        }

        // 2. Soft receding translucent shore foam sheen sliding gently in sync with wave cadence
        const waveCycle = (Math.sin(t * 0.68) + 1) * 0.5; // 0..1 gentle ~9.2s swell
        const washY = height * (0.94 - waveCycle * 0.085);
        const washGrad = ctx.createLinearGradient(0, washY - 26, 0, washY + 34);
        washGrad.addColorStop(0, 'rgba(200, 228, 248, 0)');
        washGrad.addColorStop(0.5, `rgba(210, 232, 248, ${0.06 + waveCycle * 0.08})`);
        washGrad.addColorStop(1, 'rgba(120, 170, 205, 0)');
        ctx.fillStyle = washGrad;
        ctx.beginPath();
        ctx.moveTo(0, washY - 24);
        for (let x = 0; x <= width; x += 28) {
          const curve =
            Math.sin(x * 0.0055 + t * 0.7) * 8 +
            Math.cos(x * 0.011 - t * 0.45) * 4;
          ctx.lineTo(x, washY + curve);
        }
        ctx.lineTo(width, washY + 42);
        ctx.lineTo(0, washY + 42);
        ctx.closePath();
        ctx.fill();

        // 3. Delicate sea-mist veil hugging the horizon line
        const mistY = height * 0.44;
        const mistGrad = ctx.createLinearGradient(0, mistY - 50, 0, mistY + 60);
        mistGrad.addColorStop(0, 'rgba(25, 45, 70, 0)');
        mistGrad.addColorStop(0.5, 'rgba(115, 155, 190, 0.065)');
        mistGrad.addColorStop(1, 'rgba(12, 28, 46, 0)');
        ctx.fillStyle = mistGrad;
        ctx.fillRect(0, mistY - 50, width, 110);
      }

      if (sound === 'night') {
        for (const s of stars) {
          const twinkle = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
          ctx.fillStyle = `rgba(232, 238, 255, ${twinkle * 0.72})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        for (const ff of fireflies) {
          const glow = 0.15 + 0.85 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.4 + ff.phase), 2);
          const g = ctx.createRadialGradient(ff.x, ff.y, 0, ff.x, ff.y, ff.r * 5);
          g.addColorStop(0, `rgba(255, 224, 130, ${glow * 0.85})`);
          g.addColorStop(0.35, `rgba(235, 175, 65, ${glow * 0.35})`);
          g.addColorStop(1, 'rgba(235, 175, 65, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(ff.x, ff.y, ff.r * 5, 0, Math.PI * 2);
          ctx.fill();

          if (!prefersReduced) {
            ff.x += ff.vx + Math.sin(t * 0.7 + ff.phase) * 0.2;
            ff.y += ff.vy + Math.cos(t * 0.55 + ff.phase) * 0.15;
            if (ff.x < -20) ff.x = width + 20;
            if (ff.x > width + 20) ff.x = -20;
            if (ff.y < height * 0.15) ff.y = height * 0.9;
            if (ff.y > height * 0.95) ff.y = height * 0.2;
          }
        }
      }

      frame += 1;
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [sound]);

  const bgGradientClass =
    sound === 'rain'
      ? 'bg-[radial-gradient(ellipse_90%_70%_at_50%_18%,rgba(34,54,82,0.72),rgba(8,13,22,0.98)_76%)]'
      : sound === 'fire'
      ? 'bg-black'
      : sound === 'snow'
      ? 'bg-[radial-gradient(ellipse_95%_70%_at_50%_15%,rgba(44,68,102,0.68),rgba(10,16,28,0.98)_78%)]'
      : sound === 'ocean'
      ? 'bg-[#02050a]'
      : sound === 'night'
      ? 'bg-[radial-gradient(ellipse_80%_60%_at_50%_10%,rgba(28,36,68,0.62),rgba(4,6,14,0.99)_78%)]'
      : ambience === 'amber'
      ? 'ambience-amber'
      : 'ambience-classic';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-700 ${bgGradientClass}`}
    >
      {/* Photorealistic burning firewood logs & ember bed with living ambient room glow */}
      {sound === 'fire' && (
        <>
          {/* Warm flickering campfire light radiating behind the flip clock */}
          <div className="absolute inset-0 animate-fire-glow bg-[radial-gradient(ellipse_75%_58%_at_50%_90%,rgba(230,96,16,0.34),rgba(130,38,6,0.14)_44%,rgba(0,0,0,0)_76%)]" />

          {/* Real photographic charred oak firewood & glowing ash bed */}
          {!firePhotoError && (
            <div className="absolute inset-x-0 bottom-[-2%] sm:bottom-[-4%] flex justify-center items-end pointer-events-none">
              <img
                src={FIREWOOD_PHOTO_URL}
                alt="حطب مشتعل وجمر متوهج"
                referrerPolicy="no-referrer"
                onError={() => setFirePhotoError(true)}
                className="w-[125%] max-w-[960px] sm:w-[82vw] md:w-[68vw] lg:w-[62vw] max-h-[62vh] object-contain object-bottom mix-blend-lighten hearth-edge-mask animate-hearth-photo select-none"
              />
            </div>
          )}
        </>
      )}

      {/* Photorealistic moonlit night ocean waves with gentle living swell */}
      {sound === 'ocean' && (
        <>
          {!oceanPhotoError && (
            <div className="absolute inset-0 overflow-hidden pointer-events-none ocean-top-mask">
              <img
                src={OCEAN_PHOTO_URL}
                alt="أمواج البحر ليلاً تحت ضوء القمر"
                referrerPolicy="no-referrer"
                onError={() => setOceanPhotoError(true)}
                className="w-full h-full object-cover object-bottom animate-ocean-swell select-none opacity-92"
              />
            </div>
          )}

          {/* Soft ambient sea-mist glow drifting gently over the water */}
          <div className="absolute inset-x-0 bottom-0 h-[42vh] animate-ocean-mist bg-[radial-gradient(ellipse_75%_60%_at_50%_40%,rgba(90,145,190,0.14),transparent_72%)]" />

          {/* Measured dark scrim near the bottom so prayer times remain crisp over bright foam */}
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/75 via-black/35 to-transparent" />
        </>
      )}

      {/* Live 60fps atmospheric canvas layer (flames, elongated sparks, smoke, rain, snow, ocean, night) */}
      {sound !== 'none' && (
        <canvas
          ref={canvasRef}
          className="relative z-10 block w-full h-full"
        />
      )}
    </div>
  );
}
