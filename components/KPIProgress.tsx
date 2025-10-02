"use client";

interface KPIProgressProps {
  title: string;
  value: number; // percentual entregue
  sub?: string;  // subtexto (percentual não entregue)
}

export function KPIProgress({ title, value, sub }: KPIProgressProps) {
  return (
    <div className="bg-slate-800 rounded-xl p-4 shadow border border-slate-700 flex flex-col justify-between">
      <h3 className="text-sm text-gray-400">{title}</h3>
      <p className="text-xl font-bold text-blue-400">{value.toFixed(1)}%</p>
      {sub && <p className="text-xs text-gray-500">{sub}</p>}
      
      {/* Barra de progresso */}
      <div className="w-full bg-slate-700 rounded-full h-3 mt-2 overflow-hidden">
        <div
          className="bg-green-500 h-3 transition-all duration-500"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
