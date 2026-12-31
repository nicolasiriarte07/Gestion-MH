"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Receipt, ShoppingCart, TrendingUp, Percent } from "lucide-react";
import KpiCard from "@/components/ds/KpiCard";
import Card from "@/components/ds/Card";
import type { IatsiTopCategoria, IatsiTopMarca, IatsiTopProducto } from "@/lib/types";
import IatsiHeader from "./IatsiHeader";
import IatsiPeriodPicker from "./IatsiPeriodPicker";
import IatsiSalesChart, { type SalesChartBar } from "./IatsiSalesChart";
import IatsiRankingTable, { type IatsiRankingRow } from "./IatsiRankingTable";
import {
  type DateRangeShortcutKey,
  formatArs,
  formatArsCompact,
  formatInt,
  formatPctPlain,
  rangeForShortcut,
} from "./iatsiHelpers";

export type VentasKpis = {
  facturacionNeta: number;
  facturacionNetaDeltaPct: number | null;
  cantFacturas: number;
  cantNotasCredito: number;
  ticketPromedio: number;
  margenArs: number | null;
  margenPct: number | null;
  pctVentaConCosto: number | null;
};

function updateParams(
  current: URLSearchParams,
  updates: Record<string, string | null>
): URLSearchParams {
  const next = new URLSearchParams(current.toString());
  for (const [key, value] of Object.entries(updates)) {
    if (value === null) next.delete(key);
    else next.set(key, value);
  }
  return next;
}

export default function IatsiVentasTab({
  lastRunFinishedAt,
  shortcut,
  from,
  to,
  businessUnitFilter,
  bucket,
  kpis,
  chartBars,
  topProductos,
  topCategorias,
  topMarcas,
}: {
  lastRunFinishedAt: string | null;
  shortcut: DateRangeShortcutKey;
  from: string;
  to: string;
  businessUnitFilter: string;
  bucket: "dia" | "mes";
  kpis: VentasKpis;
  chartBars: SalesChartBar[];
  topProductos: IatsiTopProducto[];
  topCategorias: IatsiTopCategoria[];
  topMarcas: IatsiTopMarca[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [rankingTab, setRankingTab] = useState<"productos" | "categorias" | "marcas">("productos");

  function navigate(updates: Record<string, string | null>) {
    const next = updateParams(searchParams, updates);
    router.push(`${pathname}?${next.toString()}`);
  }

  function handleShortcutChange(key: DateRangeShortcutKey) {
    if (key === "personalizado") {
      navigate({ ishortcut: "personalizado" });
      return;
    }
    const range = rangeForShortcut(key);
    navigate({ ishortcut: key, ifrom: range.from, ito: range.to });
  }

  function handleCustomRangeChange(range: { from: string; to: string }) {
    navigate({ ishortcut: "personalizado", ifrom: range.from, ito: range.to });
  }

  const rankingRows: IatsiRankingRow[] = useMemo(() => {
    if (rankingTab === "productos") {
      return topProductos.map((p) => ({
        key: p.codigo_articulo,
        label: p.descripcion ?? p.codigo_articulo,
        sublabel: [p.marca_nombre, p.codigo_articulo].filter(Boolean).join(" · "),
        unidades_netas: p.unidades_netas,
        venta_sin_iva: p.venta_sin_iva,
        margen_pct: p.margen_pct,
      }));
    }
    if (rankingTab === "categorias") {
      return topCategorias.map((c) => ({
        key: c.categoria_nombre,
        label: c.categoria_nombre,
        unidades_netas: c.unidades_netas,
        venta_sin_iva: c.venta_sin_iva,
        margen_pct: c.margen_pct,
      }));
    }
    return topMarcas.map((m) => ({
      key: m.marca_nombre,
      label: m.marca_nombre,
      unidades_netas: m.unidades_netas,
      venta_sin_iva: m.venta_sin_iva,
      margen_pct: m.margen_pct,
    }));
  }, [rankingTab, topProductos, topCategorias, topMarcas]);

  return (
    <div className="space-y-6">
      <IatsiHeader
        lastRunFinishedAt={lastRunFinishedAt}
        businessUnitFilter={businessUnitFilter}
        onBusinessUnitChange={(v) => navigate({ iunidad: v || null })}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <IatsiPeriodPicker
          shortcut={shortcut}
          from={from}
          to={to}
          onShortcutChange={handleShortcutChange}
          onCustomRangeChange={handleCustomRangeChange}
        />
        <div className="font-inter inline-flex gap-1 rounded-2xl border border-mh-border bg-mh-surface p-1 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          {(["dia", "mes"] as const).map((b) => (
            <button
              key={b}
              onClick={() => navigate({ ibucket: b })}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                bucket === b ? "bg-mh-pink text-white" : "text-mh-ink-muted hover:bg-slate-50 hover:text-mh-ink"
              }`}
            >
              {b === "dia" ? "Día" : "Mes"}
            </button>
          ))}
        </div>
      </div>

      {chartBars.length === 0 && bucket === "dia" && from === to && (
        <p className="text-sm text-mh-ink-muted">Todavía no hay ventas cargadas para hoy.</p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <KpiCard icon={TrendingUp} tone="pink" label="Facturación neta" value={formatArs(kpis.facturacionNeta)} />
        <KpiCard
          icon={Receipt}
          tone="blue-light"
          label="Comprobantes"
          value={formatInt(kpis.cantFacturas)}
          sublabel={kpis.cantNotasCredito > 0 ? `${formatInt(kpis.cantNotasCredito)} NC` : undefined}
        />
        <KpiCard icon={ShoppingCart} tone="gray" label="Ticket promedio" value={formatArs(kpis.ticketPromedio)} />
        <KpiCard
          icon={Percent}
          tone="blue"
          label="Margen bruto"
          value={kpis.margenPct === null ? "—" : formatPctPlain(kpis.margenPct)}
          sublabel={
            kpis.margenArs !== null
              ? `${formatArsCompact(kpis.margenArs)}${
                  kpis.pctVentaConCosto !== null ? ` · sobre el ${formatInt(kpis.pctVentaConCosto)}% de la venta` : ""
                }`
              : "Sin costo cargado en el período"
          }
        />
        <KpiCard
          icon={TrendingUp}
          tone={kpis.facturacionNetaDeltaPct !== null && kpis.facturacionNetaDeltaPct < 0 ? "red" : "blue-light"}
          label="Vs. año anterior"
          value={kpis.facturacionNetaDeltaPct === null ? "—" : formatPctPlain(kpis.facturacionNetaDeltaPct)}
          sublabel={kpis.facturacionNetaDeltaPct === null ? "Sin datos del año anterior" : "mismo período"}
        />
      </div>

      <Card>
        <p className="mb-4 text-sm font-bold text-mh-ink">Evolución de facturación neta</p>
        <IatsiSalesChart bars={chartBars} />
      </Card>

      <div className="space-y-3">
        <div className="font-inter inline-flex gap-1 rounded-2xl border border-mh-border bg-mh-surface p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          {(
            [
              { key: "productos", label: "Top productos" },
              { key: "categorias", label: "Top rubros" },
              { key: "marcas", label: "Top marcas" },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              onClick={() => setRankingTab(t.key)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                rankingTab === t.key ? "bg-mh-pink text-white" : "text-mh-ink-muted hover:bg-slate-50 hover:text-mh-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <IatsiRankingTable
          title={rankingTab === "productos" ? "Top productos" : rankingTab === "categorias" ? "Top rubros" : "Top marcas"}
          rows={rankingRows}
        />
      </div>
    </div>
  );
}
