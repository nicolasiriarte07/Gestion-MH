"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import Card from "@/components/ds/Card";
import Badge from "@/components/ds/Badge";
import type { Competitor, CompetitorFinancing } from "@/lib/types";
import {
  EQUIPAMIENTOS_MH_ID,
  businessUnitLabel,
  compareNullableNumeric,
  formatCountOrDash,
  formatPercentOrDash,
} from "./competitorHelpers";

export type FinancingRow = {
  competitor: Competitor;
  financing: CompetitorFinancing | null;
};

type SortKey = "interest_free_installments" | "max_installments" | "cash_discount_pct";

const COLUMN_LABELS: Record<SortKey, string> = {
  interest_free_installments: "Cuotas sin interés",
  max_installments: "Máximo de cuotas",
  cash_discount_pct: "% desc. contado/transf.",
};

function sortValue(row: FinancingRow, key: SortKey): number | null {
  if (!row.financing) return null;
  return row.financing[key];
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
    <th className="px-3 py-3 font-semibold">
      <button onClick={() => onToggle(column)} className="flex items-center gap-1 uppercase hover:text-mh-ink">
        {COLUMN_LABELS[column]}
        <SortIcon active={sortKey === column} dir={sortDir} />
      </button>
    </th>
  );
}

export default function CompetitorFinancingTable({
  rows,
  showBusinessBadge,
  onSelectRow,
}: {
  rows: FinancingRow[];
  showBusinessBadge: boolean;
  onSelectRow: (competitor: Competitor) => void;
}) {
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  function toggleSort(key: SortKey) {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir("desc");
      return;
    }
    setSortDir((prev) => {
      if (prev === "desc") return "asc";
      setSortKey(null);
      return "desc";
    });
  }

  const sortedRows = useMemo(() => {
    if (!sortKey) return rows;
    return [...rows].sort((a, b) => compareNullableNumeric(sortValue(a, sortKey), sortValue(b, sortKey), sortDir));
  }, [rows, sortKey, sortDir]);

  return (
    <>
      {/* Escritorio: tabla. Mobile: tarjetas (misma data, mismo orden). */}
      <Card padding="none" className="font-inter hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-sm">
            <thead>
              <tr className="border-b border-mh-border bg-mh-bg text-left text-xs font-semibold text-mh-ink-muted uppercase">
                <th className="px-4 py-3">Competidor</th>
                <SortableHeader
                  column="interest_free_installments"
                  sortKey={sortKey}
                  sortDir={sortDir}
                  onToggle={toggleSort}
                />
                <SortableHeader column="max_installments" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
                <SortableHeader column="cash_discount_pct" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
                <th className="px-3 py-3">Medios de financiación</th>
                <th className="px-3 py-3">Envío</th>
                <th className="px-3 py-3">Promo destacada</th>
                <th className="px-3 py-3">Posicionamiento</th>
              </tr>
            </thead>
            <tbody>
              {sortedRows.map(({ competitor, financing }) => (
                <tr
                  key={competitor.id}
                  onClick={() => onSelectRow(competitor)}
                  className="cursor-pointer border-b border-mh-border/70 last:border-0 hover:bg-mh-pink-light/40"
                >
                  <td className="px-4 py-3">
                    <p className="font-bold text-mh-ink">{competitor.name}</p>
                    {showBusinessBadge && (
                      <Badge tone={competitor.business_unit_id === EQUIPAMIENTOS_MH_ID ? "blue" : "pink"}>
                        {businessUnitLabel(competitor.business_unit_id)}
                      </Badge>
                    )}
                  </td>
                  <td className="tabular-nums-mh px-3 py-3 font-semibold text-mh-ink">
                    {formatCountOrDash(financing?.interest_free_installments ?? null)}
                  </td>
                  <td className="tabular-nums-mh px-3 py-3 text-mh-ink-muted">
                    {formatCountOrDash(financing?.max_installments ?? null)}
                  </td>
                  <td className="tabular-nums-mh px-3 py-3 text-mh-ink-muted">
                    {formatPercentOrDash(financing?.cash_discount_pct ?? null)}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex max-w-[220px] flex-wrap gap-1">
                      {(financing?.financing_methods ?? []).length > 0 ? (
                        (financing?.financing_methods ?? []).map((m) => (
                          <span
                            key={m}
                            className="rounded-full bg-mh-bg px-2 py-0.5 text-[11px] font-semibold text-mh-ink-muted"
                          >
                            {m}
                          </span>
                        ))
                      ) : (
                        <span className="text-mh-ink-muted">—</span>
                      )}
                    </div>
                  </td>
                  <td className="max-w-[200px] px-3 py-3 text-mh-ink-muted">
                    <p className="truncate">{financing?.shipping_summary ?? "—"}</p>
                  </td>
                  <td className="max-w-[200px] px-3 py-3 text-mh-ink-muted">
                    <p className="truncate">{financing?.promo_highlight ?? "—"}</p>
                  </td>
                  <td className="max-w-[200px] px-3 py-3 text-mh-ink-muted">
                    <p className="truncate">{financing?.price_positioning ?? "—"}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Mobile */}
      <div className="space-y-3 md:hidden">
        {sortedRows.map(({ competitor, financing }) => (
          <Card
            key={competitor.id}
            padding="sm"
            className="font-inter cursor-pointer"
            title="Ver detalle"
          >
            <button onClick={() => onSelectRow(competitor)} className="block w-full text-left">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-mh-ink">{competitor.name}</p>
                {showBusinessBadge && (
                  <Badge tone={competitor.business_unit_id === EQUIPAMIENTOS_MH_ID ? "blue" : "pink"}>
                    {businessUnitLabel(competitor.business_unit_id)}
                  </Badge>
                )}
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
                <div>
                  <p className="text-xs text-mh-ink-muted">Cuotas s/int.</p>
                  <p className="tabular-nums-mh font-semibold text-mh-ink">
                    {formatCountOrDash(financing?.interest_free_installments ?? null)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-mh-ink-muted">Máx. cuotas</p>
                  <p className="tabular-nums-mh font-semibold text-mh-ink">
                    {formatCountOrDash(financing?.max_installments ?? null)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-mh-ink-muted">% desc.</p>
                  <p className="tabular-nums-mh font-semibold text-mh-ink">
                    {formatPercentOrDash(financing?.cash_discount_pct ?? null)}
                  </p>
                </div>
              </div>
              {(financing?.financing_methods ?? []).length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {(financing?.financing_methods ?? []).map((m) => (
                    <span
                      key={m}
                      className="rounded-full bg-mh-bg px-2 py-0.5 text-[11px] font-semibold text-mh-ink-muted"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              )}
              {financing?.promo_highlight && (
                <p className="mt-2 truncate text-xs text-mh-ink-muted">{financing.promo_highlight}</p>
              )}
            </button>
          </Card>
        ))}
      </div>
    </>
  );
}
