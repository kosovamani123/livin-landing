"use client";

interface Props {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  fill?: boolean;
  labels?: (string | number)[];
  showDots?: boolean;
}

export default function Sparkline({ data, width = 200, height = 52, color = "#2E86AB", fill = true, labels, showDots = false }: Props) {
  if (!data.length) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pad = 4;
  const w = width - pad * 2;
  const h = height - pad * 2;

  const pts = data.map((v, i) => ({
    x: pad + (i / (data.length - 1)) * w,
    y: pad + h - ((v - min) / range) * h,
  }));

  const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const fillD = `${pathD} L${pts[pts.length - 1].x.toFixed(1)},${(pad + h).toFixed(1)} L${pts[0].x.toFixed(1)},${(pad + h).toFixed(1)} Z`;

  const pct = ((data[data.length - 1] - data[0]) / data[0] * 100);
  const trending = pct >= 0;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ height }}>
        {fill && (
          <path d={fillD} fill={color} fillOpacity={0.12} />
        )}
        <path d={pathD} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        {showDots && pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={2.5} fill={color} />
        ))}
        {/* End dot */}
        <circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r={3.5} fill={color} />
      </svg>
      {labels && (
        <div className="flex justify-between text-[10px] text-white/25 mt-1 px-1">
          <span>{labels[0]}</span>
          <span className={`font-medium ${trending ? "text-emerald-400" : "text-red-400"}`}>
            {trending ? "+" : ""}{pct.toFixed(1)}%
          </span>
          <span>{labels[labels.length - 1]}</span>
        </div>
      )}
    </div>
  );
}
