"use client";

import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";
import { Bar, Doughnut } from "react-chartjs-2";

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend, ChartDataLabels);

const palette = [
  "#6aa6ff", "#39d98a", "#ffba52", "#ff4d4d", "#b066ff", "#ff66cc", "#4dd9ff",
];
function getColors(n: number) {
  return Array.from({ length: n }, (_, i) => palette[i % palette.length]);
}

interface ChartProps {
  title: string;
  labels: string[];
  data: number[];
}

interface DoughnutProps extends ChartProps {
  colors?: string[];
}

export function BarChartGeneric({ title, labels, data }: ChartProps) {
  return (
    <div className="bg-slate-800 rounded-xl p-4 shadow border border-slate-700">
      <h3 className="text-sm text-gray-400 mb-2">{title}</h3>
      <div className="h-64">
        <Bar
          data={{
            labels,
            datasets: [
              { data, backgroundColor: getColors(data.length) }
            ],
          }}
          options={{
            maintainAspectRatio: false,
            responsive: true,
            plugins: {
              datalabels: {
                color: "#000",
                backgroundColor: "rgba(255,255,255,0.8)",
                borderRadius: 4,
                font: { weight: "bold" as const, size: 10 },
              },
              legend: { display: false },
            },
          }}
        />
      </div>
    </div>
  );
}

export function DoughnutChart({ title, labels, data, colors }: DoughnutProps) {
  return (
    <div className="bg-slate-800 rounded-xl p-4 shadow border border-slate-700">
      <h3 className="text-sm text-gray-400 mb-2">{title}</h3>
      <div className="h-64">
        <Doughnut
          data={{
            labels,
            datasets: [{ data, backgroundColor: colors || getColors(data.length) }],
          }}
          options={{
            maintainAspectRatio: false,
            responsive: true,
            plugins: {
              datalabels: {
                color: "#000",
                backgroundColor: "rgba(255,255,255,0.8)",
                borderRadius: 4,
                font: { weight: "bold" as const, size: 10 },
              },
              legend: { position: "bottom" as const },
            },
          }}
        />
      </div>
    </div>
  );
}
