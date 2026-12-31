import React, { useMemo } from 'react';

const DEFAULT_COLUMNS = 56;
const DEFAULT_ROWS = 18;
const DEFAULT_GRAIN = 0.2;
const DEFAULT_ORIGIN_X = 0.52;
const DEFAULT_ORIGIN_Y = 0.42;
const RADIAL_STRETCH_X = 1.35;
const RADIAL_STRETCH_Y = 1.15;
const RADIAL_SCALE = 0.92;
const RADIAL_BIAS = 0.06;

const DEFAULT_COLORS = [
  '#EAF4FF',
  '#C9E4FF',
  '#9DCEFF',
  '#6BB3F7',
  '#3D94E8',
  '#2B78D4',
  '#1F63B8',
] as const;

type PixelBackgroundProps = React.ComponentProps<'div'> & {
  colors?: readonly string[];
  columns?: number;
  grain?: number;
  originX?: number;
  originY?: number;
  rows?: number;
};

function buildPixelCells({
  colors,
  columns,
  grain,
  originX,
  originY,
  rows,
}: {
  colors: readonly string[];
  columns: number;
  grain: number;
  originX: number;
  originY: number;
  rows: number;
}) {
  const lastCol = Math.max(columns - 1, 1);
  const lastRow = Math.max(rows - 1, 1);
  const lastStop = colors.length - 1;

  return Array.from({ length: rows }, (_, y) =>
    Array.from({ length: columns }, (_, x) => {
      const nx = x / lastCol - originX;
      const ny = y / lastRow - originY;
      const radial = Math.hypot(nx * RADIAL_STRETCH_X, ny * RADIAL_STRETCH_Y);
      const grainValue = ((x * 17 + y * 31) % 7) / 7;
      const t = Math.min(
        1,
        Math.max(0, radial * RADIAL_SCALE + grainValue * grain - RADIAL_BIAS)
      );
      const stopIndex = Math.min(lastStop, Math.floor(t * colors.length));

      return {
        fill: colors[stopIndex] ?? colors[0],
        x,
        y,
      };
    })
  ).flat();
}

export function PixelBackground({
  className = '',
  colors = DEFAULT_COLORS,
  columns = DEFAULT_COLUMNS,
  grain = DEFAULT_GRAIN,
  originX = DEFAULT_ORIGIN_X,
  originY = DEFAULT_ORIGIN_Y,
  rows = DEFAULT_ROWS,
  ...props
}: PixelBackgroundProps) {
  const safeColumns = Math.max(1, Math.round(columns));
  const safeRows = Math.max(1, Math.round(rows));
  const palette = colors.length > 0 ? colors : DEFAULT_COLORS;
  const colorKey = palette.join(',');

  const cells = useMemo(
    () =>
      buildPixelCells({
        colors: colorKey.split(','),
        columns: safeColumns,
        grain,
        originX,
        originY,
        rows: safeRows,
      }),
    [colorKey, grain, originX, originY, safeColumns, safeRows]
  );

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{
        backgroundColor: palette[Math.floor(palette.length / 2)],
      }}
      {...props}
    >
      <svg
        className="size-full"
        preserveAspectRatio="none"
        viewBox={`0 0 ${safeColumns} ${safeRows}`}
      >
        <title>Pixel background</title>
        {cells.map((cell) => (
          <rect
            fill={cell.fill}
            height={1}
            key={`${cell.x}-${cell.y}`}
            width={1}
            x={cell.x}
            y={cell.y}
          />
        ))}
      </svg>
    </div>
  );
}

export { DEFAULT_COLORS };
export type { PixelBackgroundProps };
export default PixelBackground;
