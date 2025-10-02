"use client";

import { useMemo, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  LineElement,
  LineController,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";
import { Chart } from "react-chartjs-2";
import { getManifests } from "@/utils/getManifests";
import { ManifestoConsolidado } from "../app/manifesto";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  LineElement,
  LineController,
  PointElement,
  Tooltip,
  Legend,
  ChartDataLabels
);

type PrazoFiltro = "Todos" | "D+1" | "D+2" | "D+3" | "D+4";

export default function MonthlyAnalysis() {
  const manifests: ManifestoConsolidado[] = getManifests();
  const [prazoFiltro, setPrazoFiltro] = useState<PrazoFiltro>("Todos");

  const parseExcelDate = (value: string) => {
    if (!value) return "sem data";
    if (isNaN(Number(value))) return value;
    try {
      const excelEpoch = new Date(1900, 0, Number(value) - 1);
      return excelEpoch.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short",
      });
    } catch (error) {
      console.error("Error parsing date:", value, error);
      return "sem data";
    }
  };

  const analysis = useMemo(() => {
    if (!manifests.length) return null;

    const filtrados =
      prazoFiltro === "Todos"
        ? manifests
        : manifests.filter(
            (m) => (m.prazo || "").toUpperCase() === prazoFiltro.toUpperCase()
          );

    if (!filtrados.length) return null;

    const byDay: Record<string, ManifestoConsolidado[]> = {};
    filtrados.forEach((m) => {
      const day = parseExcelDate(m.emissao || "");
      if (!byDay[day]) byDay[day] = [];
      byDay[day].push(m);
    });

    const days = Object.keys(byDay).sort((a, b) => {
      const parse = (d: string) => {
        const [dia, mes] = d.replace(".", "").split("/");
        const meses: Record<string, number> = {
          jan: 0,
          fev: 1,
          mar: 2,
          abr: 3,
          mai: 4,
          jun: 5,
          jul: 6,
          ago: 7,
          set: 8,
          out: 9,
          nov: 10,
          dez: 11,
        };
        return new Date(2025, meses[mes], Number(dia));
      };
      return parse(a).getTime() - parse(b).getTime();
    });

    const taxaEntrega = days.map((d) => {
      const list = byDay[d];
      const total = list.length;
      const entregues = list.filter((m) => m.statusFinal === "entregue").length;
      return total > 0 ? (entregues / total) * 100 : 0;
    });

    const n = taxaEntrega.length;
    const xMean = (n - 1) / 2;
    const yMean = taxaEntrega.reduce((a, b) => a + b, 0) / n;
    let num = 0,
      den = 0;
    taxaEntrega.forEach((y, i) => {
      num += (i - xMean) * (y - yMean);
      den += (i - xMean) ** 2;
    });
    const slope = den ? num / den : 0;
    const intercept = yMean - slope * xMean;
    const tendencia = taxaEntrega.map((_, i) => slope * i + intercept);

    const mediaPeriodo =
      taxaEntrega.reduce((a, b) => a + b, 0) / (taxaEntrega.length || 1);

    const diasAcimaMeta = taxaEntrega.filter((v) => v >= 82).length;
    const taxaSucesso = (diasAcimaMeta / taxaEntrega.length) * 100;

    let melhorDia = "-";
    let piorDia = "-";
    let melhorPct = -1;
    let piorPct = 101;
    days.forEach((d, i) => {
      const pct = taxaEntrega[i];
      if (pct > melhorPct) {
        melhorPct = pct;
        melhorDia = d;
      }
      if (pct < piorPct) {
        piorPct = pct;
        piorDia = d;
      }
    });

    return {
      days,
      taxaEntrega,
      tendencia,
      mediaPeriodo,
      taxaSucesso,
      melhorDia,
      melhorPct,
      piorDia,
      piorPct,
    };
  }, [manifests, prazoFiltro]);

  if (!analysis) {
    return (
      <div className="bg-slate-800 p-6 rounded-lg">
        <h2 className="text-xl font-semibold mb-4">Análise do Mês</h2>
        <p className="text-gray-400">
          {manifests.length === 0 
            ? "Nenhum dado disponível. Faça upload de um arquivo Excel primeiro no Dashboard."
            : `Sem dados disponíveis para o filtro selecionado (${prazoFiltro}).`
          }
        </p>
      </div>
    );
  }

  const data = {
    labels: analysis.days,
    datasets: [
      {
        type: "bar" as const,
        label: "% Entregas por dia",
        data: analysis.taxaEntrega,
        backgroundColor: analysis.taxaEntrega.map((v) =>
          v >= 82 ? "#22c55e" : "#ef4444"
        ),
        order: 1,
        datalabels: {
          color: "#ffffff",
          anchor: "end" as const,
          align: "top" as const,
          offset: 4,
          formatter: (val: number) => `${val.toFixed(1)}%`,
        },
      },
      {
        type: "line" as const,
        label: "Meta (82%)",
        data: Array(analysis.days.length).fill(82),
        borderColor: "#facc15",
        borderDash: [6, 6],
        borderWidth: 2,
        pointRadius: 0,
        yAxisID: "y",
        order: 2,
        datalabels: {
          color: "#fcfcfcff",
          anchor: "end" as const,
          align: "bottom" as const,
          offset: 2,
          formatter: () => "82%",
        },
      },
      {
        type: "line" as const,
        label: "Tendência",
        data: analysis.tendencia,
        borderColor: "#3b82f6",
        borderWidth: 2,
        tension: 0.3,
        fill: false,
        pointRadius: 0,
        yAxisID: "y",
        order: 3,
        datalabels: {
          display: false,
        },
      },
    ],
  };

  const prazos: PrazoFiltro[] = ["Todos", "D+1", "D+2", "D+3", "D+4"];

  return (
    <div className="bg-slate-800 p-6 rounded-lg">
      <h2 className="text-xl font-semibold mb-6">Análise do Mês</h2>

      <div className="flex space-x-2 mb-6">
        {prazos.map((p) => (
          <button
            key={p}
            onClick={() => setPrazoFiltro(p)}
            className={`px-3 py-1 text-sm rounded ${
              prazoFiltro === p
                ? "bg-blue-600"
                : "bg-slate-700 hover:bg-slate-600"
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-4 gap-4 mb-8 text-center">
        <div className="bg-slate-700/60 p-4 rounded">
          <p className="text-gray-400 text-sm">Média do Período</p>
          <p className="text-2xl font-bold">
            {analysis.mediaPeriodo.toFixed(1)}%
          </p>
        </div>
        <div className="bg-slate-700/60 p-4 rounded">
          <p className="text-gray-400 text-sm">Taxa de Sucesso</p>
          <p className="text-2xl font-bold">
            {analysis.taxaSucesso.toFixed(1)}%
          </p>
        </div>
        <div className="bg-slate-700/60 p-4 rounded">
          <p className="text-gray-400 text-sm">Melhor Dia</p>
          <p className="text-xl font-bold">
            {analysis.melhorPct.toFixed(1)}% ({analysis.melhorDia})
          </p>
        </div>
        <div className="bg-slate-700/60 p-4 rounded">
          <p className="text-gray-400 text-sm">Pior Dia</p>
          <p className="text-xl font-bold">
            {analysis.piorPct.toFixed(1)}% ({analysis.piorDia})
          </p>
        </div>
      </div>

      <div className="h-96">
        <Chart
          type="bar"
          data={data}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { position: "bottom" },
            },
            scales: {
              y: {
                beginAtZero: true,
                max: 100,
                ticks: { callback: (v) => `${v}%` },
                grid: { color: "rgba(148,163,184,0.15)" },
              },
              x: { grid: { display: false } },
            },
          }}
        />
      </div>
    </div>
  );
}