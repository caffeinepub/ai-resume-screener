interface ScoreBarProps {
  label: string;
  score: number;
}

function getBarColor(score: number): string {
  if (score >= 70) return "bg-score-high";
  if (score >= 40) return "bg-score-mid";
  return "bg-score-low";
}

function getTextColor(score: number): string {
  if (score >= 70) return "score-high";
  if (score >= 40) return "score-mid";
  return "score-low";
}

export default function ScoreBar({ label, score }: ScoreBarProps) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-xs text-muted-foreground font-medium">
          {label}
        </span>
        <span className={`text-xs font-bold ${getTextColor(score)}`}>
          {score}%
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${getBarColor(score)}`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}
