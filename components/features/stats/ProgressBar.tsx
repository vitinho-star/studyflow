export function ProgressBar({
  label,
  current,
  total,
  colorClass = "bg-indigo-600",
}: {
  label: string;
  current: number;
  total: number;
  colorClass?: string;
}) {
  const percentage = total === 0 ? 0 : Math.round((current / total) * 100);

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-slate-700 font-medium">{label}</span>
        <span className="text-slate-500">
          {current}/{total} ({percentage}%)
        </span>
      </div>
      <div className="w-full bg-slate-100 rounded-full h-2.5">
        <div
          className={`h-2.5 rounded-full ${colorClass}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}