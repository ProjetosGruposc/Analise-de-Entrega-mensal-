"use client";

import DataTable, { TableColumn } from "react-data-table-component";
import { Manifesto } from "../app/manifesto";
import { useState } from "react";

export default function ManifestTable({ rows }: { rows: Manifesto[] }) {
  const [filter, setFilter] = useState("");

  if (!rows.length) return null;

  // 🔧 Lista de colunas que devem ser tratadas como data
  const dateColumns = ["data", "dataEmissao", "dataEntrega", "dhEmissao"];

  // 📅 Função para converter data serial do Excel para Date
  const excelSerialToDate = (serial: number): Date => {
    // Excel conta dias desde 01/01/1900 (com bug do ano 1900)
    const excelEpoch = new Date(1899, 11, 30);
    return new Date(excelEpoch.getTime() + serial * 86400000);
  };

  // 📅 Função para formatar data
  const formatDate = (value: string | number | Date | null | undefined): string => {
    if (!value) return "";
    
    let date: Date;

    // Se for número (formato serial do Excel)
    if (typeof value === "number") {
      date = excelSerialToDate(value);
    } 
    // Se for string, tenta parsear
    else if (typeof value === "string") {
      // Tenta detectar formato DD/MM/YYYY ou DD-MM-YYYY
      const brDateMatch = value.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
      if (brDateMatch) {
        const [, day, month, year] = brDateMatch;
        date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      } else {
        date = new Date(value);
      }
    } 
    // Se já for Date
    else if (value instanceof Date) {
      date = value;
    } 
    else {
      return String(value);
    }
    
    // Verifica se é uma data válida
    if (isNaN(date.getTime())) return String(value);
    
    // Formata para DD/MM/YYYY (sem hora)
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  };

  // 🔧 Cria colunas com formatação especial para datas
  const columns: TableColumn<Manifesto>[] = Object.keys(rows[0]).map((key) => {
    const isDateColumn = dateColumns.some(col => 
      key.toLowerCase().includes(col.toLowerCase())
    );

    return {
      name: key,
      selector: (row) => {
        const value = (row as unknown as Record<string, string | number | Date | null | undefined>)[key];
        // Para ordenação, retorna timestamp se for data
        if (isDateColumn && value) {
          if (typeof value === "number") {
            return excelSerialToDate(value).getTime();
          }
          const date = new Date(value);
          return isNaN(date.getTime()) ? String(value ?? "") : date.getTime();
        }
        return String(value ?? "");
      },
      // 📅 Formata a exibição se for coluna de data
      format: isDateColumn
        ? (row) => formatDate((row as unknown as Record<string, string | number | Date | null | undefined>)[key])
        : undefined,
      sortable: true,
      wrap: true,
    };
  });

  // 🔧 Filtra com suporte a múltiplos termos (/ ou ;)
  const filteredData = rows.filter((r) => {
    // Divide o filtro por / ou ; e remove espaços
    const filterTerms = filter.split(/[\/;]/).map(term => term.trim()).filter(term => term);
    
    // Se não houver filtro, retorna todos
    if (filterTerms.length === 0) return true;
    
    // Verifica se ALGUM termo corresponde a ALGUMA coluna (OR global)
    return filterTerms.some(term => 
      Object.entries(r).some(([key, val]) => {
        const isDateColumn = dateColumns.some(col => 
          key.toLowerCase().includes(col.toLowerCase())
        );
        
        // Se for data, busca pela data formatada
        const searchValue = isDateColumn 
          ? formatDate(val as string | number | Date | null | undefined) 
          : String(val ?? "");
        
        return searchValue.toLowerCase().includes(term.toLowerCase());
      })
    );
  });

  return (
    <div className="bg-slate-800 rounded-xl p-4 shadow border border-slate-700 mt-8">
      <h3 className="text-sm text-gray-400 mb-2">📋 Todos os Manifestos</h3>
      <p className="text-xs text-gray-500 mb-3">
        💡 Dica: Use <code className="bg-slate-700 px-1 rounded">/</code> ou <code className="bg-slate-700 px-1 rounded">;</code> para múltiplos filtros. Ex: <code className="bg-slate-700 px-1 rounded">Em rota / Não entregue</code>
      </p>
      
      <input
        type="text"
        placeholder="Pesquisar em todas as colunas..."
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="mb-4 w-full p-2 rounded bg-slate-700 border border-slate-600 text-sm"
      />
      
      <DataTable
        columns={columns}
        data={filteredData}
        pagination
        highlightOnHover
        dense
        theme="dark"
      />
    </div>
  );
}