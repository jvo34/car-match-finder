interface MatchScoreBadgeProps {
  percentage: number;
}

function toneForMatch(percentage: number): 'high' | 'mid' | 'low' {
  if (percentage >= 80) {
    return 'high';
  }

  if (percentage >= 65) {
    return 'mid';
  }

  return 'low';
}

export function MatchScoreBadge({ percentage }: MatchScoreBadgeProps) {
  const tone = toneForMatch(percentage);

  return (
    <span className={`match-badge match-badge--${tone}`}>
      <strong>{percentage}%</strong>
      Match
    </span>
  );
}
