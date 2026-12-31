"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import Card from "@/components/ds/Card";
import Select from "@/components/ds/Select";
import { formatArs, formatInt, formatPctPlain } from "./iatsiHelpers";

export type IatsiRankingRow = {
  key: string;
  label: string;
  sublabel?: string;
  unidades_netas: number;
  venta_sin_iva: number;
  margen_pct: number | null;
};

type SortKey = "unidades_netas" | "venta_sin_iva" | "margen_pct";

const COLUMN_LABELS: Record<SortKey, string> = {
  unidades_netas: "Unidades netas",
  venta_sin_iva: "Venta neta (sin IVA)",
  margen_pct: "Margen %",
};

function compareNullableNumeric(a: number | null, b: number | null, direction: "asc" | "desc"): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return direction === "asc" ? a - b : b - a;
}

function SortIcon({ active, dir }: { active: boolean; dir: "asc" | "desc" }) {
  if (!active) return <ArrowUpDown size={12} className="opacity-50" />;
  return dir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />;
}

// Tabla de ranking reutilizada por Top productos / Top rubros / Top
// marcas: mismas columnas numéricas ordenables y un selector de
// "mostrar Top N" arriba. showMargin=false (pantalla principal de
// Ventas, abierta a todo el equipo) oculta directamente la columna de
// margen en vez de mostrarla siempre vacía.
export default function IatsiRankingTable({
  title,
  rows,
  showMargin = true,
}: {
  title: string;
  rows: IatsiRankingRow[];
  showMargin?: boolean;
}) {
  const columnKeys = (Object.keys(COLUMN_LABELS) as SortKey[]).filter((k) => showMargin || k !== "margen_pct");
  const [sortKey, setSortKey] = useState<SortKey>("venta_sin_iva");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [topN, setTopN] = useState(10);

  function toggleSort(key: SortKey) {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir("desc");
      return;
    }
    setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
  }

  const sortedRows = useMemo(() => {
    return [...rows]
      .sort((a, b) => compareNullableNumeric(a[sortKey], b[sortKey], sortDir))
      .slice(0, topN);
  }, [rows, sortKey, sortDir, topN]);

  return (
    <Card padding="none" className="font-inter overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-mh-border p-4">
        <p className="text-sm font-bold text-mh-ink">{title}</p>
        <div className="w-32">
          <Select value={String(topN)} onChange={(e) => setTopN(Number(e.target.value))}>
            <option value="10">Top 10</option>
            <option value="20">Top 20</option>
            <option value="50">Top 50</option>
          </Select>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="p-6 text-center text-sm text-mh-ink-muted">Sin ventas en este período.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-mh-border bg-mh-bg text-left text-xs font-semibold text-mh-ink-muted uppercase">
                <th className="px-4 py-3">Nombre</th>
                {columnKeys.map((key) => (
                  <th key={key} className="px-3 py-3 font-semibold whitespace-nowrap">
                    <button onClick={() => toggleSort(key)} className="flex items-center gap-1 uppercase hover:text-mh-ink">
                      {COLUMN_LABELS[key]}
                      <SortIcon active={sortKey === key} dir={sortDir} />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((row) => (
                <tr key={row.key} className="border-b border-mh-border/70 last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-mh-ink">{row.label}</p>
                    {row.sublabel && <p className="text-xs text-mh-ink-muted">{row.sublabel}</p>}
                  </td>
                  <td className="tabular-nums-mh px-3 py-3 text-mh-ink">{formatInt(row.unidades_netas)}</td>
                  <td className="tabular-nums-mh px-3 py-3 font-semibold text-mh-ink">{formatArs(row.venta_sin_iva)}</td>
                  {showMargin && (
                    <td className="tabular-nums-mh px-3 py-3 text-mh-ink-muted">
                      {row.margen_pct === null ? "—" : formatPctPlain(row.margen_pct)}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
