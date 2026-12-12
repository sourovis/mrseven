
interface ProgressBarProps {
  value: number;
  max?: number;
  className?: string;
  label?: string;
}

export function ProgressBar({
  value,
  max = 100,
  className = "",
  label = "Progress",
}: ProgressBarProps) {
  const safeMax = Math.max(1, max);

  const percentage = Math.min(
    100,
    Math.max(0, (value / safeMax) * 100)
  );

  return (
    <div
      className={`progress ${className}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={Math.min(safeMax, Math.max(0, value))}
    >
      <span
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
