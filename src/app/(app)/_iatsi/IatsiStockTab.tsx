"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Info, Package, Search, X } from "lucide-react";
import KpiCard from "@/components/ds/KpiCard";
import Input from "@/components/ds/Input";
import Select from "@/components/ds/Select";
import Button from "@/components/ds/Button";
import EmptyState from "@/components/ds/EmptyState";
import type { IatsiStockItem } from "@/lib/types";
import IatsiHeader from "./IatsiHeader";
import IatsiStockTable from "./IatsiStockTable";
import { formatArsCompact, formatInt } from "./iatsiHelpers";

type QuickFilter = "con_stock" | "sin_stock" | "negativo" | "reponer" | "sin_mov_60" | "sin_mov_90";

const QUICK_FILTER_LABELS: Record<QuickFilter, string> = {
  con_stock: "Con stock",
  sin_stock: "Sin stock",
  negativo: "Stock negativo",
  reponer: "A reponer",
  sin_mov_60: "Sin movimiento 60 días",
  sin_mov_90: "Sin movimiento 90 días",
};

function daysSince(dateISO: string | null): number | null {
  if (!dateISO) return null;
  const d = new Date(`${dateISO}T00:00:00`);
  return Math.round((Date.now() - d.getTime()) / 86_400_000);
}

export default function IatsiStockTab({ lastRunFinishedAt, stock }: { lastRunFinishedAt: string | null; stock: IatsiStockItem[] }) {
  const [quickFilter, setQuickFilter] = useState<QuickFilter>("con_stock");
  const [search, setSearch] = useState("");
  const [categoria, setCategoria] = useState("");
  const [marca, setMarca] = useState("");
  const [showAclaraciones, setShowAclaraciones] = useState(false);

  const categorias = useMemo(() => {
    const set = new Set<string>();
    for (const s of stock) if (s.categoria_nombre) set.add(s.categoria_nombre);
    return [...set].sort();
  }, [stock]);

  const marcas = useMemo(() => {
    const set = new Set<string>();
    for (const s of stock) if (s.marca_nombre) set.add(s.marca_nombre);
    return [...set].sort();
  }, [stock]);

  const conStock = stock.filter((s) => s.stock_real > 0);
  const valorizacion = conStock.reduce((sum, s) => sum + s.valor_stock_costo, 0);
  const aReponer = stock.filter((s) => s.estado_stock === "reponer" || s.estado_stock === "critico").length;
  const sinMovimiento90 = conStock.filter((s) => {
    const dias = daysSince(s.fecha_ult_venta);
    return dias === null || dias > 90;
  }).length;

  function clearFilters() {
    setSearch("");
    setCategoria("");
    setMarca("");
  }

  const hasFilters = search !== "" || categoria !== "" || marca !== "";

  const visibleRows = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return stock.filter((s) => {
      if (quickFilter === "con_stock" && !(s.stock_real > 0)) return false;
      if (quickFilter === "sin_stock" && !(s.stock_real <= 0)) return false;
      if (quickFilter === "negativo" && !(s.stock_real < 0)) return false;
      if (quickFilter === "reponer" && !(s.estado_stock === "reponer" || s.estado_stock === "critico")) return false;
      if (quickFilter === "sin_mov_60") {
        const dias = daysSince(s.fecha_ult_venta);
        if (!(s.stock_real > 0 && (dias === null || dias > 60))) return false;
      }
      if (quickFilter === "sin_mov_90") {
        const dias = daysSince(s.fecha_ult_venta);
        if (!(s.stock_real > 0 && (dias === null || dias > 90))) return false;
      }
      if (categoria && s.categoria_nombre !== categoria) return false;
      if (marca && s.marca_nombre !== marca) return false;
      if (needle) {
        const haystack = `${s.descripcion ?? ""} ${s.codigo_articulo} ${s.adicional ?? ""}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
  }, [stock, quickFilter, search, categoria, marca]);

  return (
    <div className="space-y-6">
      <IatsiHeader
        lastRunFinishedAt={lastRunFinishedAt}
        businessUnitDisabledNote="El stock es compartido entre los dos negocios."
      />

      {stock.length === 0 ? (
        <EmptyState icon={Package} title="Todavía no hay stock cargado" />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard icon={Package} tone="blue-light" label="Artículos con stock" value={formatInt(conStock.length)} />
            <KpiCard icon={Package} tone="blue" label="Valorización a costo" value={formatArsCompact(valorizacion)} />
            <KpiCard icon={Package} tone="amber" label="A reponer" value={formatInt(aReponer)} />
            <KpiCard icon={Package} tone="gray" label="Sin movimiento hace 90 días" value={formatInt(sinMovimiento90)} />
          </div>

          <div className="font-inter flex flex-wrap gap-1 rounded-2xl border border-mh-border bg-mh-surface p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            {(Object.keys(QUICK_FILTER_LABELS) as QuickFilter[]).map((key) => (
              <button
                key={key}
                onClick={() => setQuickFilter(key)}
                className={`rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  quickFilter === key ? "bg-mh-pink text-white" : "text-mh-ink-muted hover:bg-slate-50 hover:text-mh-ink"
                }`}
              >
                {QUICK_FILTER_LABELS[key]}
              </button>
            ))}
          </div>

          <div className="font-inter flex flex-wrap items-center gap-3 rounded-2xl border border-mh-border bg-mh-surface p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="min-w-[200px] flex-1">
              <Input
                icon={<Search size={16} />}
                type="text"
                placeholder="Buscar por descripción, código o adicional..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="w-44">
              <Select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
                <option value="">Categoría: todas</option>
                {categorias.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div className="w-44">
              <Select value={marca} onChange={(e) => setMarca(e.target.value)}>
                <option value="">Marca: todas</option>
                {marcas.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </Select>
            </div>
            {hasFilters && (
              <Button variant="ghost" icon={<X size={14} />} onClick={clearFilters}>
                Limpiar filtros
              </Button>
            )}
          </div>

          <div>
            <button
              onClick={() => setShowAclaraciones((v) => !v)}
              className="flex items-center gap-1.5 text-sm font-semibold text-mh-ink-muted hover:text-mh-ink"
            >
              <Info size={14} />
              Aclaraciones
              {showAclaraciones ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {showAclaraciones && (
              <ul className="mt-2 list-disc space-y-1.5 rounded-xl border border-mh-border bg-mh-bg p-4 pl-8 text-sm text-mh-ink-muted">
                <li>El punto de pedido está cargado en muy pocos artículos, así que &quot;A reponer&quot; muestra pocos casos.</li>
                <li>Hay artículos con stock pero sin costo cargado: su valorización queda en $0.</li>
                <li>Hay artículos con stock negativo.</li>
              </ul>
            )}
          </div>

          <p className="text-sm text-mh-ink-muted">
            Mostrando {visibleRows.length} de {stock.length} artículos
          </p>

          {visibleRows.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No hay artículos que coincidan con los filtros"
              description="Probá con otra búsqueda o limpiá los filtros."
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  Limpiar filtros
                </Button>
              }
            />
          ) : (
            <IatsiStockTable rows={visibleRows} />
          )}
        </>
      )}
    </div>
  );
}
