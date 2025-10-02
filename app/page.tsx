"use client";
import { useState } from "react";
import * as XLSX from "xlsx";
import { KPI } from "@/components/KPI";
import { KPIProgress } from "@/components/KPIProgress";
import { BarChartGeneric, DoughnutChart } from "@/components/Charts";
import ManifestTable from "@/components/ManifestTable";
import FileUploader from "@/components/FileUploader";
import MonthlyAnalysis from "@/components/MonthlyAnalysis";
import { Manifesto, ManifestoConsolidado } from "../app/manifesto";
import Image from "next/image";
// Tipo auxiliar para os dados brutos do Excel
type ExcelRow = Record<string, string | number>;
export default function Home() {
 const [data, setData] = useState<Manifesto[]>([]);
 const [tab, setTab] = useState<"dashboard" | "monthly">("dashboard");
 const [selectedPrazo, setSelectedPrazo] = useState<string | null>(null);
 const [manifests, setManifests] = useState<ManifestoConsolidado[]>([]);
 const [stats, setStats] = useState<{
   total: number;
   entregues: number;
   nao: number;
   topCidades: { key: string; count: number }[];
   topRotas: { key: string; count: number }[];
   topTransp: { key: string; count: number }[];
   emRota: number;
   abortada: number;
 } | null>(null);
 // normalizador de strings (sem acento/minúsc.)
 const norm = (s: string) =>
   String(s ?? "")
     .normalize("NFD")
     .replace(/\p{Diacritic}/gu, "")
     .toLowerCase()
     .trim();
 // deixa o Manifesto só com dígitos
 const canonicalManifest = (raw: string | number) =>
   String(raw ?? "").replace(/\D/g, "");
 const canonicalStatus = (raw: string) => {
   const s = norm(raw);
   if (s === "entregue") return "entregue";
   if (s === "nao entregue") return "não entregue";
   if (s.includes("abort")) return "abortada";
   if (s.includes("rota")) return "em rota";
   return "outro";
 };
 const pickFinalStatus = (
   flags: Set<string>
 ): ManifestoConsolidado["statusFinal"] => {
   if (flags.has("não entregue")) return "não entregue";
   if (flags.has("abortada")) return "abortada";
   if (flags.has("em rota")) return "em rota";
   if (flags.has("entregue")) return "entregue";
   return "outro";
 };
 function handleFile(file: File) {
   const reader = new FileReader();
   reader.onload = (e) => {
     const buf = e.target?.result;
     const wb = XLSX.read(buf, { type: "array" });
     const ws = wb.Sheets[wb.SheetNames[0]];
     const raw = XLSX.utils.sheet_to_json<ExcelRow>(ws, { defval: "" });
     setData(raw as unknown as Manifesto[]);
     const byManifest = new Map<
       string,
       ManifestoConsolidado & { statusFlags: Set<string> }
>();
     for (const r of raw) {
       const idRaw = r["Manifesto"];
       const id = canonicalManifest(idRaw as string | number);
       if (!id) continue;
       if (!byManifest.has(id)) {
         const rotaPrim = String(r["Rota"] ?? "").trim();
         const rotaFallback = String(r["Rota/Roteiro"] ?? "").trim();
         const prazoValue = r["Prazo"] ?? r["prazo"] ?? "";
         byManifest.set(id, {
           id,
           displayId: String(r["Manifesto"] ?? "").toString().trim(),
           statusFlags: new Set(),
           statusFinal: "outro",
           rota: rotaPrim || rotaFallback || undefined,
           cidade:
             String(r["Cidade Destino"] ?? "")
               .toString()
               .trim()
               .toLowerCase() || undefined,
           emissao:
             String(r["Data de emissão"] ?? "")
               .toString()
               .trim() || undefined,
           transportadora:
             String(r["Transportadora"] ?? "")
               .toString()
               .trim()
               .toLowerCase() || undefined,
           prazo: String(prazoValue).trim().toUpperCase() || undefined,
         });
       }
       const entry = byManifest.get(id)!;
       entry.statusFlags.add(canonicalStatus(String(r["Status"] ?? "")));
     }
     const manifestsProcessed: ManifestoConsolidado[] = Array.from(
       byManifest.values()
     ).map((m) => ({
       ...m,
       statusFinal: pickFinalStatus(m.statusFlags),
     }));
     setManifests(manifestsProcessed);
     // Fonte global para MonthlyAnalysis
     (window as { manifestsUnique?: ManifestoConsolidado[] }).manifestsUnique =
       manifestsProcessed;
     calculateStats(manifestsProcessed, null);
   };
   reader.readAsArrayBuffer(file);
 }
 function calculateStats(
   manifestsAll: ManifestoConsolidado[],
   prazo: string | null
 ) {
   const manifestsFiltered = prazo
     ? manifestsAll.filter(
         (m) => (m.prazo || "").toUpperCase() === prazo.toUpperCase()
       )
     : manifestsAll;
   const total = manifestsFiltered.length;
   const entreguesCnt = manifestsFiltered.filter(
     (m) => m.statusFinal === "entregue"
   ).length;
   const naoCnt = manifestsFiltered.filter(
     (m) => m.statusFinal === "não entregue"
   ).length;
   const emRotaCnt = manifestsFiltered.filter(
     (m) => m.statusFinal === "em rota"
   ).length;
   const abortadaCnt = manifestsFiltered.filter(
     (m) => m.statusFinal === "abortada"
   ).length;
   const cidadesCount: Record<string, number> = {};
   const rotasCount: Record<string, number> = {};
   manifestsFiltered.forEach((m) => {
     if (m.cidade)
       cidadesCount[m.cidade] = (cidadesCount[m.cidade] || 0) + 1;
     if (m.rota) rotasCount[m.rota] = (rotasCount[m.rota] || 0) + 1;
   });
   const topCidades = Object.entries(cidadesCount)
     .map(([key, count]) => ({ key, count }))
     .sort((a, b) => b.count - a.count)
     .slice(0, 6);
   const topRotas = Object.entries(rotasCount)
     .map(([key, count]) => ({ key, count }))
     .sort((a, b) => b.count - a.count)
     .slice(0, 3);
   const transpCount: Record<string, number> = {};
   manifestsFiltered.forEach((m) => {
     if (m.statusFinal === "entregue" && m.transportadora) {
       transpCount[m.transportadora] =
         (transpCount[m.transportadora] || 0) + 1;
     }
   });
   const topTransp = Object.entries(transpCount).map(([key, count]) => ({
     key,
     count,
   }));
   setStats({
     total,
     entregues: entreguesCnt,
     nao: naoCnt,
     topCidades,
     topRotas,
     topTransp,
     emRota: emRotaCnt,
     abortada: abortadaCnt,
   });
   (window as { manifestsUnique?: ManifestoConsolidado[] }).manifestsUnique =
     manifestsFiltered;
 }
 // Dados da tabela respeitando filtro D+
 const tableRows =
   selectedPrazo == null
     ? data
     : (data as unknown as ExcelRow[]).filter((r) => {
         const prazoValue = r["Prazo"] ?? r["prazo"];
         return String(prazoValue).trim().toUpperCase() === selectedPrazo;
       }) as unknown as Manifesto[];
 return (
<main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6">
<header className="flex items-center justify-between mb-8">
<Image
         src="/logo.png"
         alt="Logo"
         width={900}
         height={750}
         className="h-14 w-auto"
       />
<h1 className="text-2xl font-bold bg-gradient-to-r from-orange-400 via-blue-500 to-red-500 bg-clip-text text-transparent">
         Gerenciador de Entregas
</h1>
<div className="flex space-x-2">
<FileUploader onFile={handleFile} />
         {tab === "dashboard" ? (
<button
             onClick={() => setTab("monthly")}
             className="px-3 py-2 text-sm rounded bg-slate-700 hover:bg-slate-600"
>
             Análise do Mês
</button>
         ) : (
<button
             onClick={() => setTab("dashboard")}
             className="px-3 py-2 text-sm rounded bg-slate-700 hover:bg-slate-600"
>
             Voltar ao Dashboard
</button>
         )}
</div>
</header>
     {stats ? (
       tab === "dashboard" ? (
<>
           {/* Filtros D+ */}
<div className="flex space-x-2 mb-6">
<button
               onClick={() => {
                 setSelectedPrazo(null);
                 calculateStats(manifests, null);
               }}
               className={`px-3 py-1 text-sm rounded ${
                 !selectedPrazo
                   ? "bg-blue-600"
                   : "bg-slate-700 hover:bg-slate-600"
               }`}
>
               Todos
</button>
             {["D+1", "D+2", "D+3", "D+4"].map((prazo) => (
<button
                 key={prazo}
                 onClick={() => {
                   setSelectedPrazo(prazo);
                   calculateStats(manifests, prazo);
                 }}
                 className={`px-3 py-1 text-sm rounded ${
                   selectedPrazo === prazo
                     ? "bg-blue-600"
                     : "bg-slate-700 hover:bg-slate-600"
                 }`}
>
                 {prazo}
</button>
             ))}
</div>
           {/* KPIs */}
<div className="grid md:grid-cols-5 gap-4 mb-8">
<KPI title="Total Manifestos" value={stats.total} />
<KPI title="Entregues" value={stats.entregues} color="text-green-400" />
             {/* KPI customizado */}
<div className="bg-slate-800 rounded-xl p-4 shadow text-center border border-gray-700">
<h3 className="text-gray-400 text-sm mb-1">Não Entregues / Em Rota</h3>
<p className="text-lg font-bold">
<span className="text-red-400">{stats.nao}</span>
                 {" / "}
<span className="text-blue-400">{stats.emRota}</span>
</p>
</div>
              <KPI
               title="Maior Destino"
               value={stats.topCidades[0]?.key?.toUpperCase() || "-"}
               sub={
                 stats.topCidades[0]
                   ? `${stats.topCidades[0].count} manifestos`
                   : "sem dados"
               }
             />
              <KPIProgress
               title="Percentual de Entregas"
               value={stats.total > 0 ? (stats.entregues / stats.total) * 100 : 0}
               sub={
                 stats.total > 0
                   ? `${((stats.nao / stats.total) * 100).toFixed(1)}% não entregues | ${((stats.emRota / stats.total) * 100).toFixed(1)}% em rota`
                   : "0% não entregues | 0% em rota"
               }
             />
</div>
           {/* Charts principais */}
<div className="grid md:grid-cols-2 gap-6 mb-8">
<BarChartGeneric
               title="Top 6 Destinos"
               labels={stats.topCidades.map((x) => x.key.toUpperCase())}
               data={stats.topCidades.map((x) => x.count)}
             />
<BarChartGeneric
               title="Top 3 Rotas"
               labels={stats.topRotas.map((x) => x.key)}
               data={stats.topRotas.map((x) => x.count)}
             />
</div>
<div className="grid md:grid-cols-3 gap-6 mb-8">
<DoughnutChart
               title="Entregue vs Não entregue"
               labels={["Entregue", "Não entregue"]}
               data={[stats.entregues, stats.nao]}
               colors={["#39d98a", "#ff4d4d"]}
             />
<DoughnutChart title="Em Rota" labels={["Em rota"]} data={[stats.emRota]} colors={["#6aa6ff"]} />
<DoughnutChart title="Abortada" labels={["Abortada"]} data={[stats.abortada]} colors={["#ffba52"]} />
</div>
<div className="grid md:grid-cols-1 gap-6 mb-8">
<BarChartGeneric
               title="Entregas por Transportadora"
               labels={stats.topTransp.map((x) => x.key.toUpperCase())}
               data={stats.topTransp.map((x) => x.count)}
             />
</div>
           {/* Tabela com busca */}
<ManifestTable rows={tableRows} />
</>
       ) : (
<MonthlyAnalysis />
       )
     ) : (
<p className="text-gray-400">Faça upload de um arquivo Excel para ver os dados.</p>
     )}
</main>
 );
}