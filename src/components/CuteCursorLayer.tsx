import { CSSProperties, useEffect, useRef, useState } from 'react';
import { MoodTheme } from '../types/lovesff';

interface TrailDot {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  rot: number;
  dx: number;
  kind: 'heart' | 'star' | 'dot';
}

interface CuteCursorLayerProps {
  enabled: boolean;
  theme: MoodTheme;
}

export function CuteCursorLayer({ enabled, theme }: CuteCursorLayerProps) {
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [visible, setVisible] = useState(false);
  const [hoveringInteractive, setHoveringInteractive] = useState(false);
  const [clicking, setClicking] = useState(false);
  const [trail, setTrail] = useState<TrailDot[]>([]);

  const idRef = useRef(0);
  const lastSpawnRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => setIsFinePointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!enabled || !isFinePointer) {
      document.documentElement.classList.remove('has-cute-cursor');
      return;
    }

    document.documentElement.classList.add('has-cute-cursor');
    const palette = [...theme.particleColors, '#F5B742', '#FFFFFF'];

    const spawnTrail = (x: number, y: number, burst = false) => {
      const count = burst ? 7 : 1;
      const newDots: TrailDot[] = [];
      for (let i = 0; i < count; i++) {
        idRef.current += 1;
        const kindRand = (idRef.current + i) % 3;
        newDots.push({
          id: idRef.current,
          x: x + (burst ? (Math.random() - 0.5) * 18 : (Math.random() - 0.5) * 8),
          y: y + (burst ? (Math.random() - 0.5) * 18 : (Math.random() - 0.5) * 8),
          color: palette[idRef.current % palette.length],
          size: burst ? 12 + Math.random() * 10 : 9 + Math.random() * 9,
          rot: (Math.random() - 0.5) * 44,
          dx: burst ? (Math.random() - 0.5) * 58 : (Math.random() - 0.5) * 26,
          kind: kindRand === 0 ? 'star' : kindRand === 1 ? 'heart' : 'dot',
        });
      }
      setTrail((prev) => [...prev.slice(-26), ...newDots]);
      const createdIds = new Set(newDots.map((d) => d.id));
      window.setTimeout(() => {
        setTrail((prev) => prev.filter((item) => !createdIds.has(item.id)));
      }, 820);
    };

    const onMove = (e: PointerEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest('button, a, input, textarea, select, [role="button"], label'),
      );
      setHoveringInteractive(interactive);

      const now = performance.now();
      if (now - lastSpawnRef.current > 46) {
        lastSpawnRef.current = now;
        spawnTrail(e.clientX, e.clientY, false);
      }
    };

    const onDown = (e: PointerEvent) => {
      setClicking(true);
      spawnTrail(e.clientX, e.clientY, true);
    };
    const onUp = () => setClicking(false);
    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      document.documentElement.classList.remove('has-cute-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled, isFinePointer, theme.particleColors]);

  if (!enabled || !isFinePointer) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[90] overflow-hidden" aria-hidden="true">
      {/* Sparkling heart trail */}
      {trail.map((dot) => {
        const style: CSSProperties = {
          left: `${dot.x}px`,
          top: `${dot.y}px`,
          width: `${dot.size}px`,
          height: `${dot.size}px`,
          color: dot.color,
          ['--trail-rot' as string]: `${dot.rot}deg`,
          ['--trail-dx' as string]: `${dot.dx}px`,
        };
        if (dot.kind === 'dot') {
          return (
            <span
              key={dot.id}
              className="cursor-trail-item absolute rounded-full shadow-xs"
              style={{ ...style, backgroundColor: dot.color }}
            />
          );
        }
        return (
          <svg
            key={dot.id}
            viewBox="0 0 24 24"
            fill="currentColor"
            className="cursor-trail-item absolute drop-shadow-xs"
            style={style}
          >
            {dot.kind === 'star' ? (
              <path d="M12 1l2.7 7.6L22 11.5l-7.3 2.9L12 22l-2.7-7.6L2 11.5l7.3-2.9L12 1z" />
            ) : (
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            )}
          </svg>
        );
      })}

      {/* Cute glossy heart cursor with tiny sparkle wand */}
      {visible && (
        <div
          className="fixed left-0 top-0 transition-transform duration-100 ease-out"
          style={{
            transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${
              clicking ? 0.8 : hoveringInteractive ? 1.28 : 1
            })`,
          }}
        >
          {/* Soft pastel glow ring */}
          <div
            className="w-10 h-10 -ml-5 -mt-5 rounded-full opacity-50 blur-sm transition-all duration-200"
            style={{
              background: hoveringInteractive ? theme.swatches[0] : theme.swatches[2],
              transform: hoveringInteractive ? 'scale(1.25)' : 'scale(0.85)',
            }}
          />
          {/* Heart pointer SVG */}
          <svg
            viewBox="0 0 36 36"
            className="w-8 h-8 -ml-2 -mt-2 absolute top-0 left-0 drop-shadow-[0_3px_8px_rgba(225,29,100,0.42)]"
            style={{
              transform: hoveringInteractive ? 'rotate(-16deg)' : 'rotate(-10deg)',
              transition: 'transform 160ms cubic-bezier(0.34,1.56,0.64,1)',
            }}
          >
            <path
              d="M18 30 C18 30 5 21 5 12 C5 7.5 8.5 4.5 12.8 4.5 C15.2 4.5 17 5.8 18 7.6 C19 5.8 20.8 4.5 23.2 4.5 C27.5 4.5 31 7.5 31 12 C31 21 18 30 18 30 Z"
              fill={theme.primary}
              stroke="#FFFFFF"
              strokeWidth="2.6"
            />
            <ellipse
              cx="12.5"
              cy="11"
              rx="3"
              ry="1.7"
              transform="rotate(-25 12.5 11)"
              fill="#FFFFFF"
              opacity="0.88"
            />
            {/* Tiny golden sparkle star perched on top right */}
            <path
              d="M28 2l1 2.8 2.8 1-2.8 1-1 2.8-1-2.8-2.8-1 2.8-1z"
              fill="#F5B742"
            />
          </svg>
        </div>
      )}
    </div>
  );
}
