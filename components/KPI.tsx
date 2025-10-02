interface KPIProps {
  title: string;
  value: string | number;
  sub?: string;
  color?: string;
}

export function KPI({ title, value, sub, color }: KPIProps) {
  return (
    <div className="bg-slate-800 rounded-xl p-4 shadow border border-slate-700">
      <h4 className="text-sm text-gray-400 mb-1">{title}</h4>
      <div className={`text-2xl font-bold ${color || ""}`}>{value}</div>
      {sub && <div className="text-xs text-gray-400">{sub}</div>}
    </div>
  );
}
