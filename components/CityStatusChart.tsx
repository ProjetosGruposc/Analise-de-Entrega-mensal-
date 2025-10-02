"use client";

import { Bar } from "react-chartjs-2";
import { getManifests } from "@/utils/getManifests";
import { ManifestoConsolidado } from "../app/manifesto";

export default function CityStatusChart() {
  const manifests: ManifestoConsolidado[] = getManifests();

  const uniqueCities = Array.from(
    new Set(manifests.map((m) => m.cidade).filter((c): c is string => Boolean(c)))
  );

  return (
    <div className="bg-slate-800 p-4 rounded-lg mb-6">
      <h2 className="text-lg font-semibold mb-4">Status por Cidade</h2>
      {uniqueCities.length > 0 ? (
        <Bar
          data={{
            labels: uniqueCities.map((c) => c.toUpperCase()),
            datasets: [
              {
                label: "Entregues",
                data: uniqueCities.map(
                  (c) => manifests.filter((m) => m.cidade === c && m.statusFinal === "entregue").length
                ),
                backgroundColor: "#22c55e",
              },
              {
                label: "Não Entregues",
                data: uniqueCities.map(
                  (c) =>
                    manifests.filter((m) => m.cidade === c && m.statusFinal === "não entregue").length
                ),
                backgroundColor: "#ef4444",
              },
              {
                label: "Em Rota",
                data: uniqueCities.map(
                  (c) => manifests.filter((m) => m.cidade === c && m.statusFinal === "em rota").length
                ),
                backgroundColor: "#3b82f6",
              },
              {
                label: "Abortada",
                data: uniqueCities.map(
                  (c) => manifests.filter((m) => m.cidade === c && m.statusFinal === "abortada").length
                ),
                backgroundColor: "#f59e0b",
              },
            ],
          }}
        />
      ) : (
        <p className="text-gray-400 text-sm">Sem dados de cidades disponíveis.</p>
      )}
    </div>
  );
}