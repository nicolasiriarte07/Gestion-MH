"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import Card from "@/components/ds/Card";
import Badge from "@/components/ds/Badge";
import type { IatsiStockItem } from "@/lib/types";
import { formatArs, formatDateDMY, formatInt, formatPctPlain } from "./iatsiHelpers";

type SortKey =
  | "stock_real"
  | "punto_pedido"
  | "precio_costo_actual"
  | "precio_venta_actual"
  | "margen_sobre_venta_pct"
  | "valor_stock_costo"
  | "fecha_ult_venta";

const COLUMN_LABELS: Record<SortKey, string> = {
  stock_real: "Stock",
  punto_pedido: "Punto de pedido",
  precio_costo_actual: "Costo",
  precio_venta_actual: "Precio de venta",
  margen_sobre_venta_pct: "Margen %",
  valor_stock_costo: "Valor a costo",
  fecha_ult_venta: "Última venta",
};

const ESTADO_BADGE_TONE: Record<IatsiStockItem["estado_stock"], "gray" | "amber" | "red" | "green"> = {
  ok: "green",
  reponer: "amber",
  critico: "red",
  sin_stock: "gray",
};

const ESTADO_LABELS: Record<IatsiStockItem["estado_stock"], string> = {
  ok: "OK",
  reponer: "A reponer",
  critico: "Crítico",
  sin_stock: "Sin stock",
};

function compareNullableNumeric(a: number | string | null, b: number | string | null, direction: "asc" | "desc"): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  if (typeof a === "string" || typeof b === "string") {
    const cmp = String(a ?? "").localeCompare(String(b ?? ""));
    return direction === "asc" ? cmp : -cmp;
  }
  return direction === "asc" ? a - b : b - a;
}

const PAGE_SIZE_OPTIONS = [25, 50, 100];

function Pagination({ currentPage, totalPages, onChange }: { currentPage: number; totalPages: number; onChange: (p: number) => void }) {
  const pages = new Set<number>([1, totalPages, currentPage, currentPage - 1, currentPage + 1]);
  const list = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const items: (number | "ellipsis")[] = [];
  list.forEach((p, i) => {
    if (i > 0 && p - list[i - 1] > 1) items.push("ellipsis");
    items.push(p);
  });

  return (
    <div className="flex items-center gap-1">
      <button onClick={() => onChange(Math.max(1, currentPage - 1))} disabled={currentPage <= 1} className="rounded-lg p-1.5 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30">
        <ChevronLeft size={16} />
      </button>
      {items.map((item, i) =>
        item === "ellipsis" ? (
          <span key={`e-${i}`} className="px-1.5">
            …
          </span>
        ) : (
          <button
            key={item}
            onClick={() => onChange(item)}
            className={`h-8 min-w-8 rounded-lg px-2 text-sm font-semibold ${item === currentPage ? "bg-mh-pink text-white" : "text-mh-ink hover:bg-slate-100"}`}
          >
            {item}
          </button>
        )
      )}
      <button onClick={() => onChange(Math.min(totalPages, currentPage + 1))} disabled={currentPage >= totalPages} className="rounded-lg p-1.5 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30">
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

function SortIcon({ active, dir }: { active: boolean; dir: "asc" | "desc" }) {
  if (!active) return <ArrowUpDown size={12} className="opacity-50" />;
  return dir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />;
}

export default function IatsiStockTable({ rows }: { rows: IatsiStockItem[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("valor_stock_costo");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  function toggleSort(key: SortKey) {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir("desc");
    } else {
      setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
    }
    setPage(1);
  }

  const sortedRows = useMemo(
    () => [...rows].sort((a, b) => compareNullableNumeric(a[sortKey], b[sortKey], sortDir)),
    [rows, sortKey, sortDir]
  );

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedRows = sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <Card padding="none" className="font-inter overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] text-sm">
          <thead>
            <tr className="border-b border-mh-border bg-mh-bg text-left text-xs font-semibold text-mh-ink-muted uppercase">
              <th className="px-4 py-3">Código</th>
              <th className="px-3 py-3">Artículo</th>
              <th className="px-3 py-3">Marca</th>
              <th className="px-3 py-3">Categoría</th>
              {(Object.keys(COLUMN_LABELS) as SortKey[]).map((key) => (
                <th key={key} className="px-3 py-3 font-semibold whitespace-nowrap">
                  <button onClick={() => toggleSort(key)} className="flex items-center gap-1 uppercase hover:text-mh-ink">
                    {COLUMN_LABELS[key]}
                    <SortIcon active={sortKey === key} dir={sortDir} />
                  </button>
                </th>
              ))}
              <th className="px-3 py-3">Estado</th>
            </tr>
          </thead>
          <tbody>
            {pagedRows.map((r) => {
              const ofertaVigente =
                r.precio_oferta !== null &&
                (!r.precio_oferta_desde || r.precio_oferta_desde <= new Date().toISOString().slice(0, 10)) &&
                (!r.precio_oferta_hasta || r.precio_oferta_hasta >= new Date().toISOString().slice(0, 10));
              return (
                <tr key={r.codigo_articulo} className="border-b border-mh-border/70 last:border-0">
                  <td className="px-4 py-3 text-xs text-mh-ink-muted">{r.codigo_articulo}</td>
                  <td className="max-w-[220px] px-3 py-3">
                    <p className="truncate font-semibold text-mh-ink">{r.descripcion ?? "—"}</p>
                    {r.adicional && <p className="truncate text-xs text-mh-ink-muted">{r.adicional}</p>}
                  </td>
                  <td className="px-3 py-3 text-mh-ink-muted">{r.marca_nombre ?? "—"}</td>
                  <td className="px-3 py-3 text-mh-ink-muted">{r.categoria_nombre ?? "—"}</td>
                  <td className={`tabular-nums-mh px-3 py-3 font-semibold ${r.stock_real < 0 ? "text-red-600" : "text-mh-ink"}`}>
                    {formatInt(r.stock_real)}
                  </td>
                  <td className="tabular-nums-mh px-3 py-3 text-mh-ink-muted">{r.punto_pedido === null ? "—" : formatInt(r.punto_pedido)}</td>
                  <td className="tabular-nums-mh px-3 py-3 text-mh-ink-muted">{r.precio_costo_actual === null ? "—" : formatArs(r.precio_costo_actual)}</td>
                  <td className="px-3 py-3">
                    <p className="tabular-nums-mh font-semibold text-mh-ink">{r.precio_venta_actual === null ? "—" : formatArs(r.precio_venta_actual)}</p>
                    {ofertaVigente && r.precio_oferta !== null && (
                      <p className="tabular-nums-mh text-xs font-semibold text-emerald-600">Oferta {formatArs(r.precio_oferta)}</p>
                    )}
                  </td>
                  <td className="tabular-nums-mh px-3 py-3 text-mh-ink-muted">
                    {r.margen_sobre_venta_pct === null ? "—" : formatPctPlain(r.margen_sobre_venta_pct)}
                  </td>
                  <td className="tabular-nums-mh px-3 py-3 font-semibold text-mh-ink">{formatArs(r.valor_stock_costo)}</td>
                  <td className="px-3 py-3 text-mh-ink-muted">{formatDateDMY(r.fecha_ult_venta)}</td>
                  <td className="px-3 py-3">
                    <Badge tone={ESTADO_BADGE_TONE[r.estado_stock]}>{ESTADO_LABELS[r.estado_stock]}</Badge>
                  </td>
                </tr>
              );
            })}
            {pagedRows.length === 0 && (
              <tr>
                <td colSpan={11} className="px-6 py-16 text-center text-mh-ink-muted">
                  No hay artículos que coincidan con los filtros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {sortedRows.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-mh-border px-4 py-4 text-sm text-mh-ink-muted">
          <span>
            Mostrando {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, sortedRows.length)} de {sortedRows.length} artículo(s)
          </span>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2">
              Por página
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="rounded-lg border border-mh-border px-2 py-1 text-sm focus:border-mh-pink focus:outline-none"
              >
                {PAGE_SIZE_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <Pagination currentPage={currentPage} totalPages={totalPages} onChange={setPage} />
          </div>
        </div>
      )}
    </Card>
  );
}
