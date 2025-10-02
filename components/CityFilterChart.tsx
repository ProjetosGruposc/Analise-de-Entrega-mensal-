"use client";

import { useState } from "react";
import Select from "react-select";
import { Bar } from "react-chartjs-2";
import { getManifests } from "@/utils/getManifests";
import { ManifestoConsolidado } from "../app/manifesto";

export default function CityFilterChart() {
  const [selectedCities, setSelectedCities] = useState<string[]>([]);

  const manifests: ManifestoConsolidado[] = getManifests();

  const uniqueCities = Array.from(new Set(manifests.map((m) => m.cidade).filter(Boolean)));
  const options = uniqueCities.map((c) => ({ value: c!, label: c!.toUpperCase() }));

  const filtered = selectedCities.length
    ? manifests.filter((m) => selectedCities.includes(m.cidade || ""))
    : [];

  return (
    <div className="bg-slate-800 p-4 rounded-lg mb-6">
      <h2 className="text-lg font-semibold mb-4">Filtrar por Cidade</h2>
      <Select
        isMulti
        options={options}
        onChange={(val) =>
          setSelectedCities(
            val ? val.map((x) => x.value).filter((v): v is string => v !== undefined) : []
          )
        }
        placeholder="Selecione cidades..."
        className="text-black mb-4"
      />
      {filtered.length > 0 ? (
        <Bar
          data={{
            labels: selectedCities.map((c) => c.toUpperCase()),
            datasets: [
              {
                label: "Qtd Manifestos",
                data: selectedCities.map(
                  (c) => filtered.filter((m) => m.cidade === c).length
                ),
                backgroundColor: "#60a5fa",
              },
            ],
          }}
        />
      ) : (
        <p className="text-gray-400 text-sm">Selecione cidades para visualizar.</p>
      )}
    </div>
  );
}
