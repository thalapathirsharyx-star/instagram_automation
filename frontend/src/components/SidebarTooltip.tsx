import React, { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';

interface SidebarTooltipProps {
  label: string;
  badge?: string;
  disabled?: boolean;
  side?: 'right' | 'bottom';
  children: React.ReactNode;
}

interface AnchorCoords {
  top: number;
  left: number;
}

/**
 * Lightweight portal tooltip that avoids clipping inside scrollable or
 * overflow-hidden sidebar/navbar containers without altering child flex/grid layout.
 */
const SidebarTooltip: React.FC<SidebarTooltipProps> = ({
  label,
  badge,
  disabled = false,
  side = 'right',
  children,
}) => {
  const [coords, setCoords] = useState<AnchorCoords | null>(null);
  const tooltipId = useId();
  const activeCoords = disabled ? null : coords;

  const updateFromContainer = (container: HTMLSpanElement) => {
    if (disabled) return;
    const target = container.firstElementChild as HTMLElement | null;
    if (!target) return;
    const rect = target.getBoundingClientRect();
    if (side === 'bottom') {
      setCoords({
        top: rect.bottom + 8,
        left: rect.left + rect.width / 2,
      });
    } else {
      setCoords({
        top: rect.top + rect.height / 2,
        left: rect.right + 10,
      });
    }
  };

  useEffect(() => {
    if (!activeCoords) return;
    const hide = () => setCoords(null);
    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
    return () => {
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('resize', hide);
    };
  }, [activeCoords]);

  return (
    <span
      style={{ display: 'contents' }}
      onMouseEnter={(e) => updateFromContainer(e.currentTarget)}
      onMouseLeave={() => setCoords(null)}
      onFocus={(e) => updateFromContainer(e.currentTarget)}
      onBlur={() => setCoords(null)}
      onClick={() => setCoords(null)}
    >
      {children}
      {activeCoords &&
        createPortal(
          <div
            id={tooltipId}
            role="tooltip"
            className={`fz-tooltip ${side === 'bottom' ? 'is-bottom' : 'is-right'}`}
            style={{ top: activeCoords.top, left: activeCoords.left }}
          >
            <span>{label}</span>
            {badge && <span className="fz-tooltip-badge">{badge}</span>}
          </div>,
          document.body
        )}
    </span>
  );
};

export default SidebarTooltip;
