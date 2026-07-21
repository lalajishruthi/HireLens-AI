import { motion } from 'framer-motion';

export function ScoreGauge({
  score,
  label,
  size = 160,
}: {
  score: number;
  label: string;
  size?: number;
}) {
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const color =
    score >= 75
      ? '#22c55e'
      : score >= 50
      ? '#f59e0b'
      : '#ef4444';

  const status =
    score >= 75
      ? 'Excellent'
      : score >= 50
      ? 'Good'
      : 'Needs Work';

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative rounded-full shadow-lg"
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={12}
            fill="none"
            className="text-slate-200 dark:text-slate-800"
          />

          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={12}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{
              duration: 1.5,
              ease: 'easeOut',
            }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-extrabold">
            {score}
          </span>

          <span className="text-xs text-slate-400">
            /100
          </span>

          <span
            className="mt-2 text-xs font-semibold px-2 py-1 rounded-full"
            style={{
              backgroundColor: `${color}20`,
              color,
            }}
          >
            {status}
          </span>
        </div>
      </div>

      <span className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </span>
    </div>
  );
}