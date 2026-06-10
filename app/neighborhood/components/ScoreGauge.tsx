"use client";

interface Props {
  score: number;
  size?: number;
  label?: string;
  sub?: string;
}

export default function ScoreGauge({ score, size = 140, label, sub }: Props) {
  const r = (size / 2) - 10;
  const circumference = 2 * Math.PI * r;
  // 270° arc (from 135° to 405°)
  const arcLength = circumference * 0.75;
  const dashOffset = arcLength - (score / 100) * arcLength;

  const color =
    score >= 80 ? "#10b981" :
    score >= 65 ? "#2E86AB" :
    score >= 45 ? "#f59e0b" : "#f97316";

  const cx = size / 2;
  const cy = size / 2;

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Track */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={8}
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeDashoffset={0}
          strokeLinecap="round"
          transform={`rotate(135 ${cx} ${cy})`}
        />
        {/* Fill */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={color}
          strokeWidth={8}
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform={`rotate(135 ${cx} ${cy})`}
          style={{ transition: "stroke-dashoffset 1s ease-out" }}
        />
        <text x={cx} y={cy - 4} textAnchor="middle" fill="white" fontSize={size * 0.22} fontWeight="bold" fontFamily="Arial">
          {score}
        </text>
        {label && (
          <text x={cx} y={cy + size * 0.16} textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize={size * 0.09} fontFamily="Arial">
            {label}
          </text>
        )}
      </svg>
      {sub && <div className="text-white/35 text-[10px] text-center">{sub}</div>}
    </div>
  );
}
