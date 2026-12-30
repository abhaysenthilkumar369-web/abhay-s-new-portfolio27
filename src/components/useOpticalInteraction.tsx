import { useCallback, useRef, useState } from 'react';

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

/**
 * Provides optical pointer physics for any liquid-glass surface:
 * - Zero-re-render pointer-following specular highlight via --px / --py CSS vars
 * - Exact touch/click-point optical ripple spawned on pointerdown
 * - Press state flag so glass blur subtly deepens while pressed
 */
export function useOpticalInteraction<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [pressed, setPressed] = useState(false);
  const idRef = useRef(0);

  const onPointerMove = useCallback((event: React.PointerEvent<T>) => {
    if (event.pointerType !== 'mouse') return;
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    el.style.setProperty('--px', `${x}px`);
    el.style.setProperty('--py', `${y}px`);
  }, []);

  const onPointerDown = useCallback((event: React.PointerEvent<T>) => {
    setPressed(true);
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const size = Math.max(rect.width, rect.height) * 1.15;
    const id = ++idRef.current;

    setRipples((prev) => [...prev.slice(-2), { id, x, y, size }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id));
    }, 580);
  }, []);

  const release = useCallback(() => {
    setPressed(false);
  }, []);

  const rippleNodes = ripples.map((r) => (
    <span
      key={r.id}
      aria-hidden="true"
      className="optical-ripple"
      style={{
        left: `${r.x}px`,
        top: `${r.y}px`,
        width: `${r.size}px`,
        height: `${r.size}px`,
      }}
    />
  ));

  return {
    ref,
    pressed,
    rippleNodes,
    handlers: {
      onPointerMove,
      onPointerDown,
      onPointerUp: release,
      onPointerLeave: release,
      onPointerCancel: release,
    },
  };
}
