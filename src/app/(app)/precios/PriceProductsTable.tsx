"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ArrowDown, ArrowUp, ArrowUpDown, ExternalLink } from "lucide-react";
import Card from "@/components/ds/Card";
import Badge from "@/components/ds/Badge";
import { formatCurrency } from "@/lib/currency";
import type { PriceAnalysisProduct } from "@/lib/types";
import {
  ACTION_TAG_BADGE_TONE,
  CLASSIFICATION_BADGE_TONE,
  EQUIPAMIENTOS_MH_ID,
  HIGH_MARGIN_THRESHOLD_PCT,
  MATCH_TYPE_BADGE_TONE,
  businessUnitLabel,
  compareNullableNumeric,
  diffBadgeTone,
  formatCountOrDash,
  formatDiffPct,
  formatMarginPct,
} from "./priceHelpers";

type SortKey = "product_name" | "our_price" | "cost_price" | "margin_pct" | "median_competitor_price" | "diff_vs_median_pct" | "stock";

const COLUMN_LABELS: Record<SortKey, string> = {
  product_name: "Producto / SKU",
  our_price: "Nuestro precio",
  cost_price: "P. costo",
  margin_pct: "Margen %",
  median_competitor_price: "Mediana",
  diff_vs_median_pct: "Dif vs mediana %",
  stock: "Stock",
};

function sortValue(row: PriceAnalysisProduct, key: SortKey): number | string | null {
  if (key === "product_name") return row.product_name;
  return row[key];
}

function SortIcon({ active, dir }: { active: boolean; dir: "asc" | "desc" }) {
  if (!active) return <ArrowUpDown size={12} className="opacity-50" />;
  return dir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />;
}

function SortableHeader({
  column,
  sortKey,
  sortDir,
  onToggle,
}: {
  column: SortKey;
  sortKey: SortKey | null;
  sortDir: "asc" | "desc";
  onToggle: (column: SortKey) => void;
}) {
  return (
    <th className="px-3 py-3 font-semibold whitespace-nowrap">
      <button onClick={() => onToggle(column)} className="flex items-center gap-1 uppercase hover:text-mh-ink">
        {COLUMN_LABELS[column]}
        <SortIcon active={sortKey === column} dir={sortDir} />
      </button>
    </th>
  );
}

function ProductHeaderCell({ row, showBusinessBadge, showClassificationBadge }: {
  row: PriceAnalysisProduct;
  showBusinessBadge: boolean;
  showClassificationBadge: boolean;
}) {
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-1.5">
        <p className="font-bold text-mh-ink">{row.product_name}</p>
        {showBusinessBadge && (
          <Badge tone={row.business_unit_id === EQUIPAMIENTOS_MH_ID ? "blue" : "pink"}>
            {businessUnitLabel(row.business_unit_id)}
          </Badge>
        )}
        {showClassificationBadge && <Badge tone={CLASSIFICATION_BADGE_TONE[row.classification]}>{row.classification}</Badge>}
      </div>
      <p className="text-xs text-mh-ink-muted">
        {[row.brand, row.category].filter(Boolean).join(" · ")} {row.brand || row.category ? "· " : ""}
        {row.sku}
      </p>
    </div>
  );
}

function BestCompetitorCell({ row }: { row: PriceAnalysisProduct }) {
  return (
    <div className="min-w-0">
      <p className="tabular-nums-mh font-semibold text-mh-ink">{formatCurrency(row.best_competitor_price)}</p>
      <p className="truncate text-xs text-mh-ink-muted">{row.best_competitor_name}</p>
      {row.best_competitor_url && (
        <a
          href={row.best_competitor_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-mh-pink hover:underline"
        >
          Ver <ExternalLink size={11} />
        </a>
      )}
    </div>
  );
}

function ActionNoteCell({ row }: { row: PriceAnalysisProduct }) {
  return (
    <div className="max-w-[220px] space-y-1">
      {row.action_tag && <Badge tone={ACTION_TAG_BADGE_TONE[row.action_tag]}>{row.action_tag}</Badge>}
      {row.note && (
        <p className="flex items-start gap-1 text-xs text-mh-ink-muted">
          <AlertTriangle size={12} className="mt-0.5 shrink-0 text-amber-600" />
          {row.note}
        </p>
      )}
      {!row.action_tag && !row.note && <span className="text-mh-ink-muted">—</span>}
    </div>
  );
}

export default function PriceProductsTable({
  rows,
  showBusinessBadge,
  showClassificationBadge = false,
  defaultSortKey,
  defaultSortDir = "asc",
}: {
  rows: PriceAnalysisProduct[];
  showBusinessBadge: boolean;
  showClassificationBadge?: boolean;
  defaultSortKey: SortKey;
  defaultSortDir?: "asc" | "desc";
}) {
  const [sortKey, setSortKey] = useState<SortKey>(defaultSortKey);
  const [sortDir, setSortDir] = useState<"asc" | "desc">(defaultSortDir);

  function toggleSort(key: SortKey) {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir(key === "product_name" ? "asc" : "desc");
      return;
    }
    setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
  }

  const sortedRows = useMemo(() => {
    return [...rows].sort((a, b) => {
      const av = sortValue(a, sortKey);
      const bv = sortValue(b, sortKey);
      if (typeof av === "string" || typeof bv === "string") {
        const cmp = String(av ?? "").localeCompare(String(bv ?? ""));
        return sortDir === "asc" ? cmp : -cmp;
      }
      return compareNullableNumeric(av, bv, sortDir);
    });
  }, [rows, sortKey, sortDir]);

  return (
    <>
      {/* Escritorio: tabla. Mobile: tarjetas (misma data, mismo orden). */}
      <Card padding="none" className="font-inter hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1400px] text-sm">
            <thead>
              <tr className="border-b border-mh-border bg-mh-bg text-left text-xs font-semibold text-mh-ink-muted uppercase">
                <SortableHeader column="product_name" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
                <SortableHeader column="our_price" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
                <SortableHeader column="cost_price" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
                <SortableHeader column="margin_pct" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
                <th className="px-3 py-3 font-semibold whitespace-nowrap uppercase">Mejor competencia</th>
                <SortableHeader column="median_competitor_price" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
                <SortableHeader column="diff_vs_median_pct" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
                <th className="px-3 py-3 font-semibold whitespace-nowrap uppercase">Coincidencia</th>
                <SortableHeader column="stock" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
                <th className="px-3 py-3 font-semibold whitespace-nowrap uppercase">Acción / Nota</th>
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((row) => (
                <tr key={row.id} className="border-b border-mh-border/70 last:border-0 hover:bg-mh-pink-light/40">
                  <td className="px-3 py-3">
                    <ProductHeaderCell row={row} showBusinessBadge={showBusinessBadge} showClassificationBadge={showClassificationBadge} />
                  </td>
                  <td className="tabular-nums-mh px-3 py-3 font-semibold text-mh-ink">{formatCurrency(row.our_price)}</td>
                  <td className="tabular-nums-mh px-3 py-3 text-mh-ink-muted">
                    {row.cost_price === null ? "—" : formatCurrency(row.cost_price)}
                  </td>
                  <td
                    className={`tabular-nums-mh px-3 py-3 font-semibold ${
                      (row.margin_pct ?? 0) >= HIGH_MARGIN_THRESHOLD_PCT ? "text-mh-blue" : "text-mh-ink"
                    }`}
                  >
                    {formatMarginPct(row.margin_pct)}
                  </td>
                  <td className="px-3 py-3">
                    <BestCompetitorCell row={row} />
                  </td>
                  <td className="px-3 py-3">
                    <p className="tabular-nums-mh font-semibold text-mh-ink">{formatCurrency(row.median_competitor_price)}</p>
                    <p className="text-xs text-mh-ink-muted">({formatCountOrDash(row.competitors_count)} comp.)</p>
                  </td>
                  <td className="px-3 py-3">
                    <Badge tone={diffBadgeTone(row.diff_vs_median_pct)}>{formatDiffPct(row.diff_vs_median_pct)}</Badge>
                  </td>
                  <td className="px-3 py-3">
                    {row.match_type ? (
                      <span title={row.match_type === "equivalente" ? "Coincidencia aproximada: revisar antes de decidir." : undefined}>
                        <Badge tone={MATCH_TYPE_BADGE_TONE[row.match_type]}>{row.match_type}</Badge>
                      </span>
                    ) : (
                      <span className="text-mh-ink-muted">—</span>
                    )}
                  </td>
                  <td className="tabular-nums-mh px-3 py-3 text-mh-ink-muted">{formatCountOrDash(row.stock)}</td>
                  <td className="px-3 py-3">
                    <ActionNoteCell row={row} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Mobile */}
      <div className="space-y-3 md:hidden">
        {sortedRows.map((row) => (
          <Card key={row.id} padding="sm" className="font-inter">
            <ProductHeaderCell row={row} showBusinessBadge={showBusinessBadge} showClassificationBadge={showClassificationBadge} />

            <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
              <div>
                <p className="text-xs text-mh-ink-muted">Nuestro precio</p>
                <p className="tabular-nums-mh font-semibold text-mh-ink">{formatCurrency(row.our_price)}</p>
              </div>
              <div>
                <p className="text-xs text-mh-ink-muted">P. costo</p>
                <p className="tabular-nums-mh font-semibold text-mh-ink">
                  {row.cost_price === null ? "—" : formatCurrency(row.cost_price)}
                </p>
              </div>
              <div>
                <p className="text-xs text-mh-ink-muted">Margen %</p>
                <p
                  className={`tabular-nums-mh font-semibold ${
                    (row.margin_pct ?? 0) >= HIGH_MARGIN_THRESHOLD_PCT ? "text-mh-blue" : "text-mh-ink"
                  }`}
                >
                  {formatMarginPct(row.margin_pct)}
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-mh-border p-3">
              <p className="text-xs font-semibold tracking-wide text-mh-ink-muted uppercase">Mejor competencia</p>
              <BestCompetitorCell row={row} />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs text-mh-ink-muted">Mediana ({formatCountOrDash(row.competitors_count)} comp.)</p>
                <p className="tabular-nums-mh font-semibold text-mh-ink">{formatCurrency(row.median_competitor_price)}</p>
              </div>
              <Badge tone={diffBadgeTone(row.diff_vs_median_pct)}>{formatDiffPct(row.diff_vs_median_pct)}</Badge>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              {row.match_type && <Badge tone={MATCH_TYPE_BADGE_TONE[row.match_type]}>{row.match_type}</Badge>}
              <span className="text-mh-ink-muted">Stock: {formatCountOrDash(row.stock)}</span>
            </div>

            <div className="mt-3">
              <ActionNoteCell row={row} />
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
