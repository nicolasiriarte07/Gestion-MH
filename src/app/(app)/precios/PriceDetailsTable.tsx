"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ArrowDown, ArrowUp, ArrowUpDown, ExternalLink } from "lucide-react";
import Card from "@/components/ds/Card";
import Badge from "@/components/ds/Badge";
import { formatCurrency } from "@/lib/currency";
import type { PriceAnalysisDetail } from "@/lib/types";
import {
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

type SortKey =
  | "product_name"
  | "competitor_price"
  | "diff_vs_competitor_pct"
  | "median_competitor_price"
  | "diff_vs_median_pct"
  | "cost_price"
  | "margin_pct"
  | "stock";

const COLUMN_LABELS: Record<SortKey, string> = {
  product_name: "Producto / SKU",
  competitor_price: "Precio competidor",
  diff_vs_competitor_pct: "Dif vs competidor %",
  median_competitor_price: "Mediana",
  diff_vs_median_pct: "Dif vs mediana %",
  cost_price: "P. costo",
  margin_pct: "Margen %",
  stock: "Stock",
};

function sortValue(row: PriceAnalysisDetail, key: SortKey): number | string | null {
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

function RowHeaderCell({ row, showBusinessBadge }: { row: PriceAnalysisDetail; showBusinessBadge: boolean }) {
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-1.5">
        <p className="font-bold text-mh-ink">{row.product_name}</p>
        {showBusinessBadge && (
          <Badge tone={row.business_unit_id === EQUIPAMIENTOS_MH_ID ? "blue" : "pink"}>
            {businessUnitLabel(row.business_unit_id)}
          </Badge>
        )}
      </div>
      <p className="text-xs text-mh-ink-muted">
        {[row.brand, row.category].filter(Boolean).join(" · ")} {row.brand || row.category ? "· " : ""}
        {row.sku}
      </p>
    </div>
  );
}

export default function PriceDetailsTable({
  rows,
  showBusinessBadge,
}: {
  rows: PriceAnalysisDetail[];
  showBusinessBadge: boolean;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("diff_vs_competitor_pct");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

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
      <Card padding="none" className="font-inter hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1500px] text-sm">
            <thead>
              <tr className="border-b border-mh-border bg-mh-bg text-left text-xs font-semibold text-mh-ink-muted uppercase">
                <SortableHeader column="product_name" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
                <th className="px-3 py-3 font-semibold whitespace-nowrap uppercase">Nuestro precio</th>
                <th className="px-3 py-3 font-semibold whitespace-nowrap uppercase">Competidor</th>
                <SortableHeader column="competitor_price" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
                <SortableHeader column="diff_vs_competitor_pct" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
                <th className="px-3 py-3 font-semibold whitespace-nowrap uppercase">Tipo de precio</th>
                <th className="px-3 py-3 font-semibold whitespace-nowrap uppercase">Link</th>
                <SortableHeader column="median_competitor_price" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
                <SortableHeader column="diff_vs_median_pct" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
                <th className="px-3 py-3 font-semibold whitespace-nowrap uppercase">Clasificación</th>
                <SortableHeader column="cost_price" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
                <SortableHeader column="margin_pct" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
                <th className="px-3 py-3 font-semibold whitespace-nowrap uppercase">Coincidencia</th>
                <SortableHeader column="stock" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
                <th className="px-3 py-3 font-semibold whitespace-nowrap uppercase">Nota</th>
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((row) => (
                <tr key={row.id} className="border-b border-mh-border/70 last:border-0 hover:bg-mh-pink-light/40">
                  <td className="px-3 py-3">
                    <RowHeaderCell row={row} showBusinessBadge={showBusinessBadge} />
                  </td>
                  <td className="tabular-nums-mh px-3 py-3 font-semibold text-mh-ink">{formatCurrency(row.our_price)}</td>
                  <td className="px-3 py-3 font-medium text-mh-ink">{row.competitor_name}</td>
                  <td className="tabular-nums-mh px-3 py-3 text-mh-ink">{formatCurrency(row.competitor_price)}</td>
                  <td className="px-3 py-3">
                    <Badge tone={diffBadgeTone(row.diff_vs_competitor_pct)}>{formatDiffPct(row.diff_vs_competitor_pct)}</Badge>
                  </td>
                  <td className="max-w-[200px] px-3 py-3 text-xs text-mh-ink-muted">
                    <p className="truncate">{row.price_type ?? "—"}</p>
                  </td>
                  <td className="px-3 py-3">
                    <a
                      href={row.competitor_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-mh-pink hover:underline"
                    >
                      Ver <ExternalLink size={11} />
                    </a>
                  </td>
                  <td className="tabular-nums-mh px-3 py-3 text-mh-ink">{formatCurrency(row.median_competitor_price)}</td>
                  <td className="px-3 py-3">
                    <Badge tone={diffBadgeTone(row.diff_vs_median_pct)}>{formatDiffPct(row.diff_vs_median_pct)}</Badge>
                  </td>
                  <td className="px-3 py-3">
                    <Badge tone={CLASSIFICATION_BADGE_TONE[row.classification]}>{row.classification}</Badge>
                  </td>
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
                    {row.match_type ? (
                      <span title={row.match_type === "equivalente" ? "Coincidencia aproximada: revisar antes de decidir." : undefined}>
                        <Badge tone={MATCH_TYPE_BADGE_TONE[row.match_type]}>{row.match_type}</Badge>
                      </span>
                    ) : (
                      <span className="text-mh-ink-muted">—</span>
                    )}
                  </td>
                  <td className="tabular-nums-mh px-3 py-3 text-mh-ink-muted">{formatCountOrDash(row.stock)}</td>
                  <td className="max-w-[200px] px-3 py-3 text-xs text-mh-ink-muted">
                    {row.note && (
                      <p className="flex items-start gap-1">
                        <AlertTriangle size={12} className="mt-0.5 shrink-0 text-amber-600" />
                        {row.note}
                      </p>
                    )}
                    {!row.note && "—"}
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
            <RowHeaderCell row={row} showBusinessBadge={showBusinessBadge} />

            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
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
            </div>

            <div className="mt-3 rounded-xl border border-mh-border p-3">
              <p className="text-xs font-semibold tracking-wide text-mh-ink-muted uppercase">{row.competitor_name}</p>
              <p className="tabular-nums-mh font-semibold text-mh-ink">{formatCurrency(row.competitor_price)}</p>
              {row.price_type && <p className="text-xs text-mh-ink-muted">{row.price_type}</p>}
              <div className="mt-1 flex items-center gap-2">
                <Badge tone={diffBadgeTone(row.diff_vs_competitor_pct)}>{formatDiffPct(row.diff_vs_competitor_pct)}</Badge>
                <a
                  href={row.competitor_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-mh-pink hover:underline"
                >
                  Ver <ExternalLink size={11} />
                </a>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs text-mh-ink-muted">Mediana</p>
                <p className="tabular-nums-mh font-semibold text-mh-ink">{formatCurrency(row.median_competitor_price)}</p>
              </div>
              <Badge tone={diffBadgeTone(row.diff_vs_median_pct)}>{formatDiffPct(row.diff_vs_median_pct)}</Badge>
              <Badge tone={CLASSIFICATION_BADGE_TONE[row.classification]}>{row.classification}</Badge>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              {row.match_type && <Badge tone={MATCH_TYPE_BADGE_TONE[row.match_type]}>{row.match_type}</Badge>}
              <span className="text-mh-ink-muted">Margen: {formatMarginPct(row.margin_pct)}</span>
              <span className="text-mh-ink-muted">Stock: {formatCountOrDash(row.stock)}</span>
            </div>

            {row.note && (
              <p className="mt-2 flex items-start gap-1 text-xs text-mh-ink-muted">
                <AlertTriangle size={12} className="mt-0.5 shrink-0 text-amber-600" />
                {row.note}
              </p>
            )}
          </Card>
        ))}
      </div>
    </>
  );
}
