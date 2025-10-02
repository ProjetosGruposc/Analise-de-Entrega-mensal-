import { useMemo, useState } from "react";
import DataTable, { TableColumn } from "react-data-table-component";
import { Manifesto } from "../app/manifesto";

interface Props {
  rows: Manifesto[];
}

export default function ManifestTable({ rows }: Props) {
  const [query, setQuery] = useState("");

  // Colunas dinâmicas tomando a primeira linha como referência
  const columns: TableColumn<Manifesto>[] = useMemo(() => {
    if (!rows.length) return [];
    return Object.keys(rows[0]).map((key) => ({
      name: key,
      selector: (row) => String((row as unknown as Record<string, unknown>)[key] ?? ""),
      sortable: true,
    }));
  }, [rows]);

  // Filtro de busca (full-text em todas as colunas)
  const filtered = useMemo(() => {
    if (!query) return rows;
    const q = query.toLowerCase();
    return rows.filter((row) =>
      Object.values(row as unknown as Record<string, unknown>).some((v) =>
        String(v ?? "").toLowerCase().includes(q)
      )
    );
  }, [rows, query]);

  if (rows.length === 0) {
    return <p className="text-gray-400">Nenhum manifesto encontrado.</p>;
  }

  return (
    <div className="bg-slate-800 p-4 rounded">
      <div className="mb-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Pesquisar nos manifestos…"
          className="w-full md:w-80 px-3 py-2 rounded bg-slate-700 text-white placeholder:text-slate-400 outline-none ring-1 ring-slate-600 focus:ring-blue-500"
        />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        pagination
        dense
        highlightOnHover
        striped
        responsive
      />
    </div>
  );
}