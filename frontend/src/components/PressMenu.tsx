import * as React from 'react';
import { createPortal } from 'react-dom';

export interface PressMenuItem {
  label: string;
  icon?: React.ReactNode;
  onSelect: () => void;
  danger?: boolean;
}

export interface PressMenuProps {
  /** What people press. It is lifted above the page while the menu is open. */
  children: React.ReactNode;
  items: PressMenuItem[];
  /** Quick answers in a row above it, usually emoji. */
  reactions?: string[];
  /** The one already chosen. */
  reaction?: string;
  onReact?: (reaction: string) => void;
  /** Names the menu, for example "Message from Mira". */
  label: string;
  /** The side it lines up with. */
  align?: 'start' | 'end';
  /** Where to open. The whole page if you leave it out. */
  container?: React.RefObject<HTMLElement | null>;
  className?: string;
}

const HOLD = 360;

const cn = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(' ');

const tick = (ms = 8) => {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(ms);
    }
  } catch {
    // ignore on unsupported platforms
  }
};

/** Hold something and it lifts off the page with its actions. Keep holding, slide to one and let go. */
export function PressMenu({
  children,
  items,
  reactions = [],
  reaction,
  onReact,
  label,
  align = 'start',
  container,
  className,
}: PressMenuProps) {
  const anchor = React.useRef<HTMLDivElement>(null);
  const layer = React.useRef<HTMLDivElement>(null);
  const lifted = React.useRef<HTMLDivElement>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [place, setPlace] = React.useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    shift: number;
    fixed: boolean;
  } | null>(null);
  const [pressed, setPressed] = React.useState(false);
  const [leaving, setLeaving] = React.useState(false);
  const open = place !== null;
  const live = React.useRef(open);
  live.current = open;

  function show() {
    clearTimeout(timer.current);
    if (live.current) return;
    const el = anchor.current;
    if (!el) return;
    const host = container?.current;
    const a = el.getBoundingClientRect();
    const b = host?.getBoundingClientRect() ?? { left: 0, top: 0, height: window.innerHeight };
    const top = a.top - b.top;
    const above = reactions.length ? 68 : 12;
    const below = items.length * 44 + 24;
    const lowest = b.height - 24 - below - a.height;
    tick(14);
    setPressed(false);
    setLeaving(false);
    setPlace({
      left: a.left - b.left,
      top,
      width: a.width,
      height: a.height,
      shift: Math.max(56 + above, Math.min(top, lowest)) - top,
      fixed: !host,
    });
  }

  function hide(then?: () => void) {
    if (!live.current) return;
    setLeaving(true);
    setTimeout(
      () => {
        setPlace(null);
        anchor.current?.focus({ preventScroll: true });
        then?.();
      },
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 190
    );
  }

  function follow(down: React.PointerEvent) {
    if (down.button !== 0) return;
    let hot: HTMLElement | null = null;
    setPressed(true);
    timer.current = setTimeout(show, HOLD);
    const move = (e: PointerEvent) => {
      if (!live.current) {
        if (Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 8) stop();
        return;
      }
      const next = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-choice]') ?? null;
      if (next === hot) return;
      hot?.removeAttribute('data-hot');
      next?.setAttribute('data-hot', '');
      hot = next;
      if (hot) tick(5);
    };
    const stop = () => {
      clearTimeout(timer.current);
      setPressed(false);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', stop);
    };
    const up = () => {
      stop();
      hot?.click();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', stop);
  }

  React.useEffect(() => {
    const el = anchor.current;
    if (!el) return;
    const hold = (e: TouchEvent) => live.current && e.cancelable && e.preventDefault();
    el.addEventListener('touchmove', hold, { passive: false });
    return () => {
      clearTimeout(timer.current);
      el.removeEventListener('touchmove', hold);
    };
  }, []);

  React.useLayoutEffect(() => {
    if (!place) return;
    layer.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus({ preventScroll: true });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const spring = getComputedStyle(layer.current!).getPropertyValue('--ease-bounce') || 'cubic-bezier(0.22, 1, 0.36, 1)';
    lifted.current?.animate(
      [{ transform: `translateY(${-place.shift}px) scale(0.96)` }, { transform: 'none' }],
      { duration: 420, easing: spring }
    );
  }, [place]);

  const fromSide = align === 'end' ? 'right-0 origin-top-right' : 'left-0 origin-top-left';

  return (
    <>
      <div
        ref={anchor}
        data-slot="press-menu"
        role="button"
        tabIndex={0}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        onPointerDown={follow}
        onContextMenu={(e) => {
          e.preventDefault();
          show();
        }}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          show();
        }}
        className={cn(
          'w-fit cursor-pointer select-none rounded-2xl outline-none transition-transform duration-300 ease-out [-webkit-touch-callout:none] focus-visible:ring-2 focus-visible:ring-[var(--viridian)] motion-reduce:transition-none',
          pressed && 'scale-[0.96]',
          open && 'invisible',
          className
        )}
      >
        {children}
      </div>

      {place
        ? createPortal(
            <div
              ref={layer}
              onKeyDown={(e) => {
                const all = [...(layer.current?.querySelectorAll<HTMLElement>('[data-choice]') ?? [])];
                if (!all.length) return;
                const at = all.indexOf(document.activeElement as HTMLElement);
                const by =
                  ['ArrowDown', 'ArrowRight'].includes(e.key) || (e.key === 'Tab' && !e.shiftKey)
                    ? 1
                    : ['ArrowUp', 'ArrowLeft'].includes(e.key) || e.key === 'Tab'
                      ? -1
                      : 0;
                if (e.key === 'Escape') hide();
                else if (by) all[(at + by + all.length) % all.length].focus();
                else return;
                e.preventDefault();
                e.stopPropagation();
              }}
              className={cn(
                'inset-0 z-50 select-none transition-opacity duration-200',
                place.fixed ? 'fixed' : 'absolute',
                leaving && 'opacity-0'
              )}
            >
              <div
                aria-hidden="true"
                onClick={() => hide()}
                onContextMenu={(e) => e.preventDefault()}
                className="absolute inset-0 animate-[ui-fade_200ms_ease-out] bg-black/25 backdrop-blur-sm motion-reduce:animate-none dark:bg-black/50"
              />
              <div ref={lifted} className="absolute" style={{ left: place.left, top: place.top + place.shift, width: place.width }}>
                {reactions.length ? (
                  <div
                    role="group"
                    aria-label="React"
                    style={{ background: 'var(--surface)', borderColor: 'var(--hairline)' }}
                    className={cn(
                      'absolute bottom-full mb-2 flex rounded-full border p-1 shadow-[0_16px_40px_-12px_rgb(0_0_0/0.35)] ui-pop',
                      align === 'end' ? 'right-0 origin-bottom-right' : 'left-0 origin-bottom-left'
                    )}
                  >
                    {reactions.map((r, i) => (
                      <button
                        key={r}
                        type="button"
                        data-choice
                        aria-pressed={r === reaction}
                        aria-label={`React with ${r}`}
                        onClick={() => {
                          tick();
                          hide(() => onReact?.(r));
                        }}
                        style={{ animationDelay: `${40 + i * 30}ms` }}
                        className="group/r grid size-10 place-items-center rounded-full text-xl outline-none ui-pop hover:bg-[var(--porcelain-deep)] focus-visible:ring-2 focus-visible:ring-[var(--viridian)]"
                      >
                        <span className="transition-transform duration-200 group-hover/r:-translate-y-0.5 group-hover/r:scale-125 motion-reduce:transition-none">
                          {r}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : null}

                <div className="drop-shadow-[0_14px_24px_rgb(0_0_0/0.25)]">{children}</div>

                <div
                  role="menu"
                  aria-label={label}
                  style={{ background: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--hairline)' }}
                  className={cn(
                    'absolute top-full mt-2 w-56 rounded-2xl border p-1.5 shadow-[0_24px_60px_-18px_rgb(0_0_0/0.45)] ui-pop',
                    fromSide
                  )}
                >
                  {items.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      role="menuitem"
                      tabIndex={-1}
                      data-choice
                      onClick={() => hide(item.onSelect)}
                      style={item.danger ? { color: 'var(--signal-stop)' } : undefined}
                      className="flex h-10 w-full items-center justify-between rounded-xl px-3 text-left text-[13.5px] font-medium outline-none transition-colors hover:bg-[var(--porcelain-deep)] focus-visible:bg-[var(--porcelain-deep)] [&_svg]:size-4"
                    >
                      {item.label}
                      {item.icon}
                    </button>
                  ))}
                </div>
              </div>
            </div>,
            container?.current ?? document.body
          )
        : null}
    </>
  );
}

export default PressMenu;
