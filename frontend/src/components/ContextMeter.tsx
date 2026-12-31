import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export type MeterStyle = 'Field' | 'Bar';

interface ContextMeterProps {
  used: number;
  limit: number;
  label?: string;
  initialStyle?: MeterStyle;
}

const COLS = 20;
const ROWS = 6;
const TOTAL_DOTS = COLS * ROWS;

function Roll({ text, up }: { text: string; up: boolean }) {
  const chars = text.split('');
  return (
    <span className="ctx-roll" aria-hidden="true">
      {chars.map((c, i) => {
        const place = chars.length - 1 - i;
        if (!/[0-9]/.test(c)) {
          return (
            <span key={`s${place}`} className="ctx-sym">
              {c}
            </span>
          );
        }
        return (
          <span key={`p${place}`} className="ctx-wheel">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={c}
                className="ctx-digit"
                initial={{ y: up ? '0.18em' : '-0.18em', opacity: 0, filter: 'blur(2px)' }}
                animate={{ y: '0em', opacity: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, filter: 'blur(2px)', transition: { duration: 0.14 } }}
                transition={{ duration: 0.42, ease: [0.34, 1.45, 0.64, 1], delay: i * 0.04 }}
              >
                {c}
              </motion.span>
            </AnimatePresence>
          </span>
        );
      })}
    </span>
  );
}

export const ContextMeter: React.FC<ContextMeterProps> = ({
  used,
  limit,
  label = 'AI usage this month',
  initialStyle = 'Bar',
}) => {
  const [style, setStyle] = useState<MeterStyle>(initialStyle);
  const [hot, setHot] = useState<'used' | 'remaining' | null>(null);

  const safeLimit = Math.max(1, limit);
  const safeUsed = Math.min(Math.max(0, used), safeLimit);
  const remaining = Math.max(0, safeLimit - safeUsed);
  const pct = Math.round((safeUsed / safeLimit) * 100);
  const filledDots = Math.round((safeUsed / safeLimit) * TOTAL_DOTS);

  const target = hot === 'remaining' ? remaining : safeUsed;
  const formattedTarget = target.toLocaleString();

  const last = useRef(target);
  const up = useRef(true);
  if (target !== last.current) {
    up.current = target > last.current;
    last.current = target;
  }

  return (
    <div className="ctx" onPointerLeave={() => setHot(null)}>
      <div className="ctx-head">
        <span className="ctx-title">{label}</span>
        <button
          type="button"
          className="ctx-act"
          onClick={() => setStyle((s) => (s === 'Bar' ? 'Field' : 'Bar'))}
        >
          {style === 'Bar' ? 'Dots' : 'Bar'}
        </button>
      </div>

      <div className="ctx-figure" aria-live="polite">
        <span className="ctx-num">
          <span className="ctx-sr">{formattedTarget}</span>
          <Roll text={formattedTarget} up={up.current} />
        </span>
        <span className="ctx-of">
          {hot === 'remaining'
            ? `remaining of ${safeLimit.toLocaleString()}`
            : `of ${safeLimit.toLocaleString()} (${pct}%)`}
        </span>
      </div>

      {style === 'Bar' ? (
        <div
          className="ctx-bar"
          role="progressbar"
          aria-label={label}
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span
            className="ctx-seg ctx-seg-used"
            data-dim={hot === 'remaining' || undefined}
            style={{
              flexGrow: Math.max(safeUsed, safeUsed > 0 ? safeLimit * 0.02 : 0),
              background:
                pct > 90
                  ? 'var(--signal-stop)'
                  : pct > 75
                    ? 'var(--signal-warn)'
                    : 'var(--viridian)',
            }}
            onPointerEnter={() => setHot('used')}
          />
          <span
            className="ctx-seg ctx-seg-room"
            data-dim={hot === 'used' || undefined}
            style={{ flexGrow: Math.max(remaining, remaining > 0 ? safeLimit * 0.02 : 0) }}
            onPointerEnter={() => setHot('remaining')}
          />
        </div>
      ) : (
        <div
          className="ctx-grid"
          style={{
            gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
          }}
          aria-hidden="true"
        >
          {Array.from({ length: TOTAL_DOTS }, (_, i) => {
            const isUsed = i < filledDots;
            return (
              <i
                key={i}
                className="ctx-dot"
                data-used={isUsed || undefined}
                data-dim={
                  (hot === 'used' && !isUsed) || (hot === 'remaining' && isUsed) || undefined
                }
                onPointerEnter={() => setHot(isUsed ? 'used' : 'remaining')}
              />
            );
          })}
        </div>
      )}

      <div className="ctx-chips" onPointerLeave={() => setHot(null)}>
        <button
          type="button"
          className="ctx-chip"
          data-on={hot === 'used' || undefined}
          onPointerEnter={() => setHot('used')}
          onFocus={() => setHot('used')}
          onBlur={() => setHot(null)}
        >
          <i className="ctx-swatch is-used" />
          Used ({safeUsed.toLocaleString()})
        </button>
        <button
          type="button"
          className="ctx-chip"
          data-on={hot === 'remaining' || undefined}
          onPointerEnter={() => setHot('remaining')}
          onFocus={() => setHot('remaining')}
          onBlur={() => setHot(null)}
        >
          <i className="ctx-swatch is-room" />
          Remaining ({remaining.toLocaleString()})
        </button>
      </div>
    </div>
  );
};

export default ContextMeter;
