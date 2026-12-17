"use client";

export interface RadarAxis {
  label: string;
  valueA: number; // 0-100
  valueB?: number; // optional comparison 0-100
}

interface RadarChartProps {
  axes: RadarAxis[];
  colorA: string;
  colorB?: string;
  labelA: string;
  labelB?: string;
  size?: number;
}

export function RadarChart({
  axes,
  colorA,
  colorB = "#38BDF8",
  labelA,
  labelB,
  size = 250,
}: RadarChartProps) {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.33;
  const rings = [25, 50, 75, 100];
  const angleStep = (Math.PI * 2) / axes.length;

  const getPoint = (index: number, value: number) => {
    const angle = -Math.PI / 2 + index * angleStep;
    const r = (Math.max(0, Math.min(100, value)) / 100) * radius;
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    };
  };

  const toPolygonPoints = (values: number[]) =>
    values
      .map((v, idx) => {
        const pt = getPoint(idx, v);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(" ");

  const polyA = toPolygonPoints(axes.map((a) => a.valueA));
  const hasB = axes.some((a) => typeof a.valueB === "number");
  const polyB = hasB
    ? toPolygonPoints(axes.map((a) => a.valueB ?? 0))
    : null;

  return (
    <div className="flex flex-col items-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
        role="img"
        aria-label={`Radar chart comparing ${labelA}${labelB ? ` and ${labelB}` : ""}`}
      >
        {/* Concentric rings */}
        {rings.map((ring) => (
          <polygon
            key={ring}
            points={toPolygonPoints(axes.map(() => ring))}
            fill="none"
            stroke="rgba(148, 163, 184, 0.16)"
            strokeWidth={ring === 100 ? 1.25 : 0.9}
            strokeDasharray={ring === 50 ? "3 3" : undefined}
          />
        ))}

        {/* Radial spokes */}
        {axes.map((axis, idx) => {
          const outer = getPoint(idx, 100);
          const labelPt = getPoint(idx, 121);
          return (
            <g key={axis.label}>
              <line
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="rgba(148, 163, 184, 0.16)"
                strokeWidth={1}
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-slate-400 text-[10px] font-medium"
              >
                {axis.label}
              </text>
            </g>
          );
        })}

        {/* Polygon B (away / benchmark) */}
        {polyB && (
          <polygon
            points={polyB}
            fill={`${colorB}28`}
            stroke={colorB}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        )}

        {/* Polygon A (home / primary) */}
        <polygon
          points={polyA}
          fill={`${colorA}30`}
          stroke={colorA}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />

        {/* Data points */}
        {axes.map((axis, idx) => {
          const pA = getPoint(idx, axis.valueA);
          const pB =
            typeof axis.valueB === "number"
              ? getPoint(idx, axis.valueB)
              : null;
          return (
            <g key={`${axis.label}-pts`}>
              {pB && (
                <circle
                  cx={pB.x}
                  cy={pB.y}
                  r={3}
                  fill={colorB}
                  stroke="#090D16"
                  strokeWidth={1.2}
                />
              )}
              <circle
                cx={pA.x}
                cy={pA.y}
                r={3.5}
                fill={colorA}
                stroke="#090D16"
                strokeWidth={1.2}
              />
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="mt-1 flex items-center gap-4 text-xs text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: colorA }}
          />
          {labelA}
        </span>
        {labelB && hasB && (
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: colorB }}
            />
            {labelB}
          </span>
        )}
      </div>
    </div>
  );
}
