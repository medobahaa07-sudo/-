import { useEffect, useRef } from 'react';

export interface ConfettiTrigger {
  id: number;
  kind: 'soft' | 'win' | 'grand';
}

interface ConfettiCanvasProps {
  ambient: boolean;
  trigger: ConfettiTrigger | null;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  widthRatio: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  life: number;
  maxLife: number;
  shape: 'rect' | 'circle' | 'ribbon' | 'heart';
  ambient: boolean;
}

const PALETTE = ['#e65f90', '#f4a5c1', '#ecc06b', '#d93d72', '#fff7fa', '#f2b880', '#c73a6d'];

function drawHeart(ctx: CanvasRenderingContext2D, size: number) {
  const s = size * 0.65;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s, -s * 0.45, -s * 1.15, s * 0.55, 0, s * 1.15);
  ctx.bezierCurveTo(s * 1.15, s * 0.55, s, -s * 0.45, 0, s * 0.35);
  ctx.fill();
}

export function ConfettiCanvas({ ambient, trigger }: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const ambientRef = useRef<boolean>(ambient);

  useEffect(() => {
    ambientRef.current = ambient;
  }, [ambient]);

  useEffect(() => {
    if (!trigger) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const count = trigger.kind === 'grand' ? 160 : trigger.kind === 'win' ? 90 : 56;

    const pickShape = (): Particle['shape'] => {
      const r = Math.random();
      if (r > 0.78) return 'heart';
      if (r > 0.56) return 'circle';
      if (r > 0.3) return 'ribbon';
      return 'rect';
    };

    const addBurst = (originX: number, originY: number, angleBase: number, spread: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const angle = angleBase + (Math.random() - 0.5) * spread;
        const speed = 5.5 + Math.random() * (trigger.kind === 'grand' ? 12.5 : 8.8);
        particlesRef.current.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.6,
          size: 5.5 + Math.random() * 6.5,
          widthRatio: 0.42 + Math.random() * 0.48,
          color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.22,
          opacity: 1,
          life: 0,
          maxLife: 120 + Math.random() * 95,
          shape: pickShape(),
          ambient: false,
        });
      }
    };

    if (trigger.kind === 'grand') {
      addBurst(width * 0.14, height * 0.72, -Math.PI * 0.32, 0.92, Math.floor(count * 0.42));
      addBurst(width * 0.86, height * 0.72, -Math.PI * 0.68, 0.92, Math.floor(count * 0.42));
      addBurst(width * 0.5, height * 0.26, Math.PI * 0.5, Math.PI * 1.4, Math.floor(count * 0.28));
    } else if (trigger.kind === 'win') {
      addBurst(width * 0.5, height * 0.44, -Math.PI * 0.5, Math.PI * 1.25, count);
    } else {
      addBurst(width * 0.18, height * 0.58, -Math.PI * 0.35, 0.85, Math.floor(count * 0.5));
      addBurst(width * 0.82, height * 0.58, -Math.PI * 0.65, 0.85, Math.floor(count * 0.5));
    }
  }, [trigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const spawnAmbient = () => {
      const w = window.innerWidth;
      const r = Math.random();
      particlesRef.current.push({
        x: Math.random() * w,
        y: -18,
        vx: (Math.random() - 0.5) * 0.75,
        vy: 0.95 + Math.random() * 1.45,
        size: 4.5 + Math.random() * 5.5,
        widthRatio: 0.44 + Math.random() * 0.45,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.055,
        opacity: 0.68 + Math.random() * 0.28,
        life: 0,
        maxLife: 920,
        shape: r > 0.72 ? 'heart' : r > 0.45 ? 'circle' : 'rect',
        ambient: true,
      });
    };

    if (ambientRef.current) {
      for (let i = 0; i < 36; i++) {
        spawnAmbient();
        const p = particlesRef.current[particlesRef.current.length - 1];
        if (p) p.y = Math.random() * window.innerHeight;
      }
    }

    let frameCount = 0;

    const tick = () => {
      frameCount++;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      if (ambientRef.current && frameCount % 13 === 0 && particlesRef.current.filter((p) => p.ambient).length < 48) {
        spawnAmbient();
      }

      const next: Particle[] = [];
      for (let i = 0; i < particlesRef.current.length; i++) {
        const p = particlesRef.current[i];
        p.life++;

        if (p.ambient) {
          p.x += p.vx + Math.sin(frameCount * 0.02 + p.rotation) * 0.42;
          p.y += p.vy;
          p.rotation += p.rotationSpeed;
          if (p.y > h + 22) continue;
        } else {
          p.vy += 0.17;
          p.vx *= 0.992;
          p.x += p.vx;
          p.y += p.vy;
          p.rotation += p.rotationSpeed;
          const progress = p.life / p.maxLife;
          p.opacity = progress > 0.7 ? Math.max(0, 1 - (progress - 0.7) / 0.3) : 1;
          if (p.life >= p.maxLife || p.y > h + 40) continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;

        if (p.shape === 'heart') {
          drawHeart(ctx, p.size);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'ribbon') {
          ctx.fillRect(-p.size * 0.75, -p.size * 0.22, p.size * 1.5, p.size * 0.44);
        } else {
          ctx.fillRect(-p.size * 0.5, -p.size * p.widthRatio * 0.5, p.size, p.size * p.widthRatio);
        }
        ctx.restore();
        next.push(p);
      }

      particlesRef.current = next;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30"
    />
  );
}
