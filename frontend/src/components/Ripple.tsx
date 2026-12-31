import React, { useEffect, useRef, useState } from 'react';

interface RippleProps {
  /** Ref or CSS selector of the host button/card that triggers the ripple on pointer enter/leave. */
  parent: React.RefObject<HTMLElement | null> | string;
  className?: string;
}

export const Ripple: React.FC<RippleProps> = ({ parent, className = 'bg-[#1463FF]/10' }) => {
  const spanRef = useRef<HTMLSpanElement>(null);
  const [coords, setCoords] = useState<{ x: number; y: number; size: number; active: boolean }>({
    x: 0,
    y: 0,
    size: 0,
    active: false,
  });

  useEffect(() => {
    const host =
      typeof parent === 'string'
        ? (document.querySelector(parent) as HTMLElement | null)
        : parent.current;
    if (!host) return;

    const update = (e: PointerEvent, active: boolean) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setCoords((prev) => ({ ...prev, active: false }));
        return;
      }
      const rect = host.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const size = Math.hypot(rect.width, rect.height) * 2.1;
      setCoords({ x, y, size, active });
    };

    const onEnter = (e: PointerEvent) => update(e, true);
    const onLeave = (e: PointerEvent) => update(e, false);

    host.addEventListener('pointerenter', onEnter);
    host.addEventListener('pointerleave', onLeave);
    return () => {
      host.removeEventListener('pointerenter', onEnter);
      host.removeEventListener('pointerleave', onLeave);
    };
  }, [parent]);

  return (
    <span
      ref={spanRef}
      aria-hidden="true"
      style={{
        left: coords.x,
        top: coords.y,
        width: coords.size,
        height: coords.size,
        transform: `translate(-50%, -50%) scale(${coords.active ? 1 : 0})`,
      }}
      className={`pointer-events-none absolute rounded-full transition-transform duration-500 ease-out ${className}`}
    />
  );
};

export default Ripple;
