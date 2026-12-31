"use client";

import Card from "@/components/ds/Card";
import { AGING_TRAMO_COLORS, AGING_TRAMO_LABELS, AGING_TRAMO_ORDER, formatArs } from "./iatsiHelpers";
import type { IatsiAgingTramo } from "@/lib/types";

export type AgingTotals = Record<IatsiAgingTramo, { saldo: number; cantidad: number }>;

// Barras horizontales de saldo abierto por tramo de atraso; al hacer
// clic en una, el que llama filtra la lista de deudores por ese tramo.
export default function IatsiAgingChart({
  totals,
  activeTramo,
  onSelectTramo,
}: {
  totals: AgingTotals;
  activeTramo: IatsiAgingTramo | null;
  onSelectTramo: (tramo: IatsiAgingTramo | null) => void;
}) {
  const max = Math.max(...AGING_TRAMO_ORDER.map((t) => totals[t]?.saldo ?? 0), 1);

  return (
    <Card>
      <p className="mb-4 text-sm font-bold text-mh-ink">Antigüedad de deuda</p>
      <div className="space-y-3">
        {AGING_TRAMO_ORDER.map((tramo) => {
          const value = totals[tramo]?.saldo ?? 0;
          const count = totals[tramo]?.cantidad ?? 0;
          const isActive = activeTramo === tramo;
          return (
            <button
              key={tramo}
              onClick={() => onSelectTramo(isActive ? null : tramo)}
              className={`block w-full rounded-xl p-2 text-left transition-colors ${isActive ? "bg-mh-bg" : "hover:bg-mh-bg"}`}
            >
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="font-semibold text-mh-ink">{AGING_TRAMO_LABELS[tramo]}</span>
                <span className="tabular-nums-mh text-mh-ink-muted">
                  {formatArs(value)} · {count}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-mh-bg">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${Math.max(2, (value / max) * 100)}%`, backgroundColor: AGING_TRAMO_COLORS[tramo] }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
