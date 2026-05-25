"use client";

export default function RiskGauge({ score }) {
  const r = 54;
  const c = 2 * Math.PI * r;
  const pct = score / 100;
  const color =
    score >= 75
      ? "#ff1744"
      : score >= 50
        ? "#ff6d00"
        : score >= 25
          ? "#ffc400"
          : "#69f0ae";

  return (
    <div className="relative w-[130px] h-[130px] shrink-0">
      <svg viewBox="0 0 130 130" style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx="65"
          cy="65"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="7"
        />
        <circle
          cx="65"
          cy="65"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-mono text-3xl font-bold leading-none"
          style={{ color }}
        >
          {score}
        </span>
        <span className="font-mono text-[9px] text-white/35 tracking-[2px] mt-1">
          RISK
        </span>
      </div>
    </div>
  );
}
