import { useEffect, useRef } from "react";

interface ScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
}

function getScoreColor(score: number): string {
  if (score >= 70) return "oklch(0.62 0.18 145)";
  if (score >= 40) return "oklch(0.72 0.16 75)";
  return "oklch(0.58 0.22 25)";
}

function getScoreLabel(score: number): string {
  if (score >= 70) return "Strong";
  if (score >= 40) return "Fair";
  return "Weak";
}

export default function ScoreRing({
  score,
  size = 80,
  strokeWidth = 7,
}: ScoreRingProps) {
  const circleRef = useRef<SVGCircleElement>(null);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const color = getScoreColor(score);
  const label = getScoreLabel(score);

  useEffect(() => {
    const el = circleRef.current;
    if (!el) return;
    const offset = circumference - (score / 100) * circumference;
    el.style.strokeDashoffset = String(circumference);
    requestAnimationFrame(() => {
      el.style.transition =
        "stroke-dashoffset 0.9s cubic-bezier(0.4, 0, 0.2, 1)";
      el.style.strokeDashoffset = String(offset);
    });
  }, [score, circumference]);

  return (
    <div className="flex flex-col items-center gap-1">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        role="img"
        aria-label={`Score: ${score} out of 100 — ${label}`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="oklch(0.92 0.01 255)"
          strokeWidth={strokeWidth}
        />
        <circle
          ref={circleRef}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          strokeLinecap="round"
        />
        <text
          x={size / 2}
          y={size / 2 + 1}
          textAnchor="middle"
          dominantBaseline="middle"
          className="rotate-90"
          style={{
            transform: "rotate(90deg) translate(0, 0)",
            transformOrigin: `${size / 2}px ${size / 2}px`,
            fill: color,
            fontSize: size * 0.26,
            fontWeight: 700,
            fontFamily: "Cabinet Grotesk, sans-serif",
          }}
        >
          {score}
        </text>
      </svg>
      <span className="text-xs font-medium" style={{ color }}>
        {label}
      </span>
    </div>
  );
}
