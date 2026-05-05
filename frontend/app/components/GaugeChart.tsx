"use client";

interface Props {
  score: number; // 0–100
}

export default function GaugeChart({ score }: Props) {
  // SVG gauge: half-circle, radius 70, circumference = π * 70 ≈ 220
  const R = 70;
  const cx = 90, cy = 90;
  const circumference = Math.PI * R; // ~219.9
  const offset = circumference * (1 - score / 100);

  const color =
    score >= 65 ? "#ef4444" :
      score >= 35 ? "#eab308" :
        "#22c55e";

  const needle = ((score / 100) * 180) - 90; // -90 = left, 90 = right

  return (
    <div className="flex flex-col items-center">
      <svg width="180" height="110" viewBox="0 0 180 110">
        {/* Background track */}
        <path
          d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`}
          fill="none"
          stroke="#1e293b"
          strokeWidth="14"
          strokeLinecap="round"
        />
        {/* Score arc */}
        <path
          d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${circumference - offset} ${offset}`}
          style={{ filter: `drop-shadow(0 0 6px ${color}88)`, transition: "stroke-dasharray 1s ease" }}
        />
        {/* Tick marks */}
        {[0, 25, 50, 75, 100].map((tick) => {
          const angle = (tick / 100) * 180 - 90;
          const rad = (angle * Math.PI) / 180;
          const x1 = cx + (R - 8) * Math.cos(rad);
          const y1 = cy - (R - 8) * Math.sin(rad);
          const x2 = cx + (R + 2) * Math.cos(rad);
          const y2 = cy - (R + 2) * Math.sin(rad);
          return (
            <line key={tick} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="#334155" strokeWidth="1.5" />
          );
        })}
        {/* Needle */}
        <g transform={`rotate(${needle} ${cx} ${cy})`}>
          <line
            x1={cx} y1={cy}
            x2={cx} y2={cy - R + 10}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 4px ${color})` }}
          />
        </g>
        {/* Center pivot */}
        <circle cx={cx} cy={cy} r="5" fill={color} style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
        {/* Score text */}
        <text x={cx} y={cy - 20} textAnchor="middle" fill={color} fontSize="28" fontWeight="700" fontFamily="monospace">
          {score}
        </text>
        <text x={cx} y={cy - 6} textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="monospace" letterSpacing="2">
          RISK SCORE
        </text>
        {/* Labels */}
        <text x="14" y={cy + 14} fill="#22c55e" fontSize="9" fontFamily="monospace">LOW</text>
        <text x="148" y={cy + 14} fill="#ef4444" fontSize="9" fontFamily="monospace">HIGH</text>
      </svg>
    </div>
  );
}
