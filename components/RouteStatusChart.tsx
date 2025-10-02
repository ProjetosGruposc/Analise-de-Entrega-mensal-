"use client";

import { Bar } from "react-chartjs-2";
import { getManifests } from "@/utils/getManifests";
import { ManifestoConsolidado } from "../app/manifesto";

export default function RouteStatusChart() {
  const manifests: ManifestoConsolidado[] = getManifests();

  const uniqueRoutes = Array.from(new Set(manifests.map((m) => m.rota).filter(Boolean)));

  return (
    <div className="bg-slate-800 p-4 rounded-lg mb-6">
      <h2 className="text-lg font-semibold mb-4">Status por Rota</h2>
      {uniqueRoutes.length > 0 ? (
        <Bar
          data={{
            labels: uniqueRoutes,
            datasets: [
              {
                label: "Entregues",
                data: uniqueRoutes.map(
                  (r) => manifests.filter((m) => m.rota === r && m.statusFinal === "entregue").length
                ),
                backgroundColor: "#22c55e",
              },
              {
                label: "Não Entregues",
                data: uniqueRoutes.map(
                  (r) =>
                    manifests.filter((m) => m.rota === r && m.statusFinal === "não entregue").length
                ),
                backgroundColor: "#ef4444",
              },
              {
                label: "Em Rota",
                data: uniqueRoutes.map(
                  (r) => manifests.filter((m) => m.rota === r && m.statusFinal === "em rota").length
                ),
                backgroundColor: "#3b82f6",
              },
              {
                label: "Abortada",
                data: uniqueRoutes.map(
                  (r) => manifests.filter((m) => m.rota === r && m.statusFinal === "abortada").length
                ),
                backgroundColor: "#f59e0b",
              },
            ],
          }}
        />
      ) : (
        <p className="text-gray-400 text-sm">Sem dados de rotas disponíveis.</p>
      )}
    </div>
  );
}
