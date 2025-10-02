"use client";

import { useState } from "react";
import Select from "react-select";
import { Bar } from "react-chartjs-2";
import { getManifests } from "@/utils/getManifests";
import { ManifestoConsolidado } from "../app/manifesto";

export default function RouteFilterChart() {
  const [selectedRoutes, setSelectedRoutes] = useState<string[]>([]);

  const manifests: ManifestoConsolidado[] = getManifests();

  const uniqueRoutes = Array.from(new Set(manifests.map((m) => m.rota).filter(Boolean)));
  const options = uniqueRoutes.map((r) => ({ value: r!, label: r! }));

  const filtered = selectedRoutes.length
    ? manifests.filter((m) => selectedRoutes.includes(m.rota || ""))
    : [];

  return (
    <div className="bg-slate-800 p-4 rounded-lg mb-6">
      <h2 className="text-lg font-semibold mb-4">Filtrar por Rota</h2>
      <Select
        isMulti
        options={options}
        onChange={(val) =>
          setSelectedRoutes(
            val ? val.map((x) => x.value).filter((v): v is string => v !== undefined) : []
          )
        }
        placeholder="Selecione rotas..."
        className="text-black mb-4"
      />
      {filtered.length > 0 ? (
        <Bar
          data={{
            labels: selectedRoutes,
            datasets: [
              {
                label: "Qtd Manifestos",
                data: selectedRoutes.map(
                  (r) => filtered.filter((m) => m.rota === r).length
                ),
                backgroundColor: "#4ade80",
              },
            ],
          }}
        />
      ) : (
        <p className="text-gray-400 text-sm">Selecione rotas para visualizar.</p>
      )}
    </div>
  );
}
