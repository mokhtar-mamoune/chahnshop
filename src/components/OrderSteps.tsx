export function OrderSteps({
  labels,
  current,
  cancelled,
  cancelledLabel,
}: {
  labels: string[];
  current: number;
  cancelled: boolean;
  cancelledLabel: string;
}) {
  if (cancelled) {
    return (
      <div className="rounded-xl bg-red-50 px-4 py-3 text-center font-bold text-red-600">
        {cancelledLabel}
      </div>
    );
  }
  return (
    <ol className="flex items-start">
      {labels.map((label, i) => {
        const done = i <= current;
        const active = i === current;
        return (
          <li key={label} className="flex-1 relative">
            {i < labels.length - 1 && (
              <div
                className={`absolute top-3 start-5 end-[-50%] h-0.5 ${done && i < current ? "bg-brand-500" : "bg-slate-200"}`}
              />
            )}
            <div className="flex flex-col items-center text-center relative">
              <span
                className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-bold ${
                  done ? "bg-brand-600 text-white" : "bg-slate-200 text-slate-400"
                } ${active ? "ring-4 ring-brand-100" : ""}`}
              >
                {i + 1}
              </span>
              <span className={`mt-1.5 text-[10px] leading-tight px-1 ${done ? "text-slate-700 font-medium" : "text-slate-400"}`}>
                {label}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
