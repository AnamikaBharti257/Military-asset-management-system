export default function MetricCard({ label, value, hint, onClick }) {
  const clickable = Boolean(onClick);

  return (
    <div
      onClick={onClick}
      className={`rounded bg-white p-5 shadow ${
        clickable ? "cursor-pointer border-2 border-transparent hover:border-slate-400" : ""
      }`}
    >
      <div className="text-sm font-medium text-gray-500">{label}</div>
      <div className="mt-2 text-3xl font-bold">{value.toLocaleString()}</div>
      {hint && <div className="mt-1 text-xs text-gray-400">{hint}</div>}
    </div>
  );
}