"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowDownCircle, ArrowUpCircle, Scale } from "lucide-react";
import KpiCard from "@/components/ds/KpiCard";
import Card from "@/components/ds/Card";
import type { IatsiCajaDiaria } from "@/lib/types";
import IatsiHeader from "./IatsiHeader";
import IatsiPeriodPicker from "./IatsiPeriodPicker";
import IatsiCajaChart, { type CajaChartBar } from "./IatsiCajaChart";
import {
  cajaTipoDocumentoLabel,
  type DateRangeShortcutKey,
  formatArs,
  formatDateDMY,
  rangeForShortcut,
} from "./iatsiHelpers";

function dayLabel(dateISO: string): string {
  const [, m, d] = dateISO.split("-");
  return `${d}/${m}`;
}

export default function IatsiCajaTab({
  lastRunFinishedAt,
  shortcut,
  from,
  to,
  rows,
  ingresos,
  egresos,
  neto,
}: {
  lastRunFinishedAt: string | null;
  shortcut: DateRangeShortcutKey;
  from: string;
  to: string;
  rows: IatsiCajaDiaria[];
  ingresos: number;
  egresos: number;
  neto: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function navigate(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null) next.delete(key);
      else next.set(key, value);
    }
    router.push(`${pathname}?${next.toString()}`);
  }

  function handleShortcutChange(key: DateRangeShortcutKey) {
    if (key === "personalizado") {
      navigate({ cshortcut: "personalizado" });
      return;
    }
    const range = rangeForShortcut(key);
    navigate({ cshortcut: key, cfrom: range.from, cto: range.to });
  }

  function handleCustomRangeChange(range: { from: string; to: string }) {
    navigate({ cshortcut: "personalizado", cfrom: range.from, cto: range.to });
  }

  const byDate = new Map<string, { ingresos: number; egresos: number; byTipo: Map<string, { debe: number; haber: number }> }>();
  for (const r of rows) {
    const entry = byDate.get(r.fecha) ?? { ingresos: 0, egresos: 0, byTipo: new Map() };
    const esIngreso = ["FV", "RC", "IN"].includes(r.tipo_documento);
    if (esIngreso) entry.ingresos += r.debe;
    else entry.egresos += r.haber;
    entry.byTipo.set(r.tipo_documento, { debe: r.debe, haber: r.haber });
    byDate.set(r.fecha, entry);
  }
  const dates = [...byDate.keys()].sort((a, b) => b.localeCompare(a));
  const chartBars: CajaChartBar[] = [...dates]
    .reverse()
    .map((d) => ({ label: dayLabel(d), ingresos: byDate.get(d)!.ingresos, egresos: byDate.get(d)!.egresos }));

  return (
    <div className="space-y-6">
      <IatsiHeader lastRunFinishedAt={lastRunFinishedAt} />

      <IatsiPeriodPicker shortcut={shortcut} from={from} to={to} onShortcutChange={handleShortcutChange} onCustomRangeChange={handleCustomRangeChange} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard icon={ArrowUpCircle} tone="blue-light" label="Ingresos" value={formatArs(ingresos)} />
        <KpiCard icon={ArrowDownCircle} tone="red" label="Egresos" value={formatArs(egresos)} />
        <KpiCard icon={Scale} tone={neto >= 0 ? "blue" : "red"} label="Neto" value={formatArs(neto)} />
      </div>

      <Card>
        <p className="mb-4 text-sm font-bold text-mh-ink">Movimientos de caja por día</p>
        <IatsiCajaChart bars={chartBars} />
      </Card>

      {dates.length > 0 && (
        <Card padding="none" className="font-inter overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-mh-border bg-mh-bg text-left text-xs font-semibold text-mh-ink-muted uppercase">
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-3 py-3">Ingresos</th>
                  <th className="px-3 py-3">Egresos</th>
                  <th className="px-3 py-3">Neto</th>
                  <th className="px-3 py-3">Desglose</th>
                </tr>
              </thead>
              <tbody>
                {dates.map((d) => {
                  const entry = byDate.get(d)!;
                  return (
                    <tr key={d} className="border-b border-mh-border/70 last:border-0">
                      <td className="px-4 py-3 text-mh-ink">{formatDateDMY(d)}</td>
                      <td className="tabular-nums-mh px-3 py-3 font-semibold text-emerald-600">{formatArs(entry.ingresos)}</td>
                      <td className="tabular-nums-mh px-3 py-3 font-semibold text-red-600">{formatArs(entry.egresos)}</td>
                      <td className="tabular-nums-mh px-3 py-3 font-semibold text-mh-ink">{formatArs(entry.ingresos - entry.egresos)}</td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-1">
                          {[...entry.byTipo.entries()].map(([tipo, v]) => (
                            <span key={tipo} className="rounded-full bg-mh-bg px-2 py-0.5 text-[11px] font-semibold text-mh-ink-muted">
                              {cajaTipoDocumentoLabel(tipo)}: {formatArs(v.debe || v.haber)}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
