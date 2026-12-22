"use client";

import { useMemo, useState } from "react";
import { History, Search, X } from "lucide-react";
import Card from "@/components/ds/Card";
import Input from "@/components/ds/Input";
import Badge from "@/components/ds/Badge";
import EmptyState from "@/components/ds/EmptyState";
import { formatCurrency } from "@/lib/currency";
import type { PriceAnalysisHistoryRow } from "@/lib/types";
import { CLASSIFICATION_BADGE_TONE, formatDateDMY, formatDiffPct, formatMarginPct } from "./priceHelpers";
import PriceTrendChart, { type TrendSeries } from "./PriceTrendChart";

const CLASSIFICATION_COLORS = {
  Oportunidad: "#059669",
  "En línea": "#94a3b8",
  "A rever": "#dc2626",
} as const;

export default function PriceHistoryTab({ history }: { history: PriceAnalysisHistoryRow[] }) {
  const [skuSearch, setSkuSearch] = useState("");
  const [selectedSku, setSelectedSku] = useState<string | null>(null);

  const evolutionSeries: TrendSeries[] = useMemo(() => {
    const byDateAndClassification = new Map<string, Record<string, number>>();
    for (const row of history) {
      const dateCounts = byDateAndClassification.get(row.run_date) ?? {};
      dateCounts[row.classification] = (dateCounts[row.classification] ?? 0) + 1;
      byDateAndClassification.set(row.run_date, dateCounts);
    }
    const dates = [...byDateAndClassification.keys()].sort();
    return (Object.keys(CLASSIFICATION_COLORS) as (keyof typeof CLASSIFICATION_COLORS)[]).map((classification) => ({
      id: classification,
      label: classification,
      color: CLASSIFICATION_COLORS[classification],
      points: dates.map((date) => ({ date, value: byDateAndClassification.get(date)?.[classification] ?? 0 })),
    }));
  }, [history]);

  // Lista de productos distintos (sku + nombre), para buscar y elegir
  // uno y ver su evolución individual a lo largo de las corridas.
  const distinctProducts = useMemo(() => {
    const bySku = new Map<string, { sku: string; product_name: string; brand: string | null }>();
    for (const row of history) {
      if (!bySku.has(row.sku)) bySku.set(row.sku, { sku: row.sku, product_name: row.product_name, brand: row.brand });
    }
    return [...bySku.values()].sort((a, b) => a.product_name.localeCompare(b.product_name));
  }, [history]);

  const matchingProducts = useMemo(() => {
    const needle = skuSearch.trim().toLowerCase();
    if (!needle) return [];
    return distinctProducts
      .filter((p) => p.product_name.toLowerCase().includes(needle) || p.sku.toLowerCase().includes(needle))
      .slice(0, 8);
  }, [distinctProducts, skuSearch]);

  const selectedRows = useMemo(
    () =>
      selectedSku
        ? history.filter((r) => r.sku === selectedSku).sort((a, b) => a.run_date.localeCompare(b.run_date))
        : [],
    [history, selectedSku]
  );

  const selectedProductLabel = selectedRows[0]
    ? `${selectedRows[0].product_name} (${selectedRows[0].sku})`
    : selectedSku;

  const priceComparisonSeries: TrendSeries[] = useMemo(() => {
    if (selectedRows.length === 0) return [];
    return [
      {
        id: "our_price",
        label: "Nuestro precio",
        color: "#f3437e",
        points: selectedRows.map((r) => ({ date: r.run_date, value: r.our_price })),
      },
      {
        id: "median",
        label: "Mediana competencia",
        color: "#00429c",
        points: selectedRows.map((r) => ({ date: r.run_date, value: r.median_competitor_price })),
      },
    ];
  }, [selectedRows]);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-bold text-mh-ink">Historial</h3>
        <p className="text-sm text-mh-ink-muted">Evolución semanal de las corridas de análisis de precios.</p>
      </div>

      {history.length === 0 ? (
        <EmptyState icon={History} title="Todavía no hay historial cargado" />
      ) : (
        <>
          <Card>
            <p className="mb-4 text-sm font-bold text-mh-ink">Evolución semanal por clasificación</p>
            <PriceTrendChart series={evolutionSeries} />
          </Card>

          <Card>
            <p className="mb-1 text-sm font-bold text-mh-ink">Evolución de un producto puntual</p>
            <p className="mb-4 text-sm text-mh-ink-muted">Buscá por nombre de producto o SKU para ver su historial semana a semana.</p>

            <div className="relative max-w-md">
              <Input
                icon={<Search size={16} />}
                type="text"
                placeholder="Buscar producto o SKU..."
                value={skuSearch}
                onChange={(e) => {
                  setSkuSearch(e.target.value);
                  setSelectedSku(null);
                }}
              />
              {skuSearch && !selectedSku && matchingProducts.length > 0 && (
                <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-xl border border-mh-border bg-mh-surface shadow-lg">
                  {matchingProducts.map((p) => (
                    <button
                      key={p.sku}
                      onClick={() => {
                        setSelectedSku(p.sku);
                        setSkuSearch(`${p.product_name} (${p.sku})`);
                      }}
                      className="block w-full px-3 py-2 text-left text-sm hover:bg-mh-bg"
                    >
                      <p className="font-semibold text-mh-ink">{p.product_name}</p>
                      <p className="text-xs text-mh-ink-muted">{[p.brand, p.sku].filter(Boolean).join(" · ")}</p>
                    </button>
                  ))}
                </div>
              )}
              {skuSearch && !selectedSku && matchingProducts.length === 0 && (
                <p className="mt-2 text-sm text-mh-ink-muted">No encontramos productos con ese nombre o SKU.</p>
              )}
            </div>

            {selectedSku && (
              <div className="mt-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-mh-ink">{selectedProductLabel}</p>
                  <button
                    onClick={() => {
                      setSelectedSku(null);
                      setSkuSearch("");
                    }}
                    className="flex items-center gap-1 text-xs font-semibold text-mh-ink-muted hover:text-mh-ink"
                  >
                    <X size={13} /> Quitar
                  </button>
                </div>

                <PriceTrendChart series={priceComparisonSeries} />

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-sm">
                    <thead>
                      <tr className="border-b border-mh-border text-left text-xs font-semibold text-mh-ink-muted uppercase">
                        <th className="px-3 py-2">Fecha</th>
                        <th className="px-3 py-2">Nuestro precio</th>
                        <th className="px-3 py-2">Mediana</th>
                        <th className="px-3 py-2">Dif %</th>
                        <th className="px-3 py-2">Clasificación</th>
                        <th className="px-3 py-2">Margen %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedRows.map((r) => (
                        <tr key={r.id} className="border-b border-mh-border/70 last:border-0">
                          <td className="px-3 py-2 text-mh-ink">{formatDateDMY(r.run_date)}</td>
                          <td className="tabular-nums-mh px-3 py-2 font-semibold text-mh-ink">
                            {formatCurrency(r.our_price)}
                          </td>
                          <td className="tabular-nums-mh px-3 py-2 text-mh-ink-muted">
                            {formatCurrency(r.median_competitor_price)}
                          </td>
                          <td className="px-3 py-2">{formatDiffPct(r.diff_vs_median_pct)}</td>
                          <td className="px-3 py-2">
                            <Badge tone={CLASSIFICATION_BADGE_TONE[r.classification]}>{r.classification}</Badge>
                          </td>
                          <td className="tabular-nums-mh px-3 py-2 text-mh-ink-muted">{formatMarginPct(r.margin_pct)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
