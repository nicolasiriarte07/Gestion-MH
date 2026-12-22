"use client";

import { useMemo, useState } from "react";
import { ExternalLink, Search, Users, X } from "lucide-react";
import Card from "@/components/ds/Card";
import Badge from "@/components/ds/Badge";
import Select from "@/components/ds/Select";
import Button from "@/components/ds/Button";
import EmptyState from "@/components/ds/EmptyState";
import type { PriceAnalysisCompetitor } from "@/lib/types";
import {
  EQUIPAMIENTOS_MH_ID,
  businessUnitLabel,
  competitorStatusBadgeTone,
  formatCountOrDash,
  uniqueSorted,
} from "./priceHelpers";

export default function PriceCompetitorsTab({
  competitors,
  showBusinessBadge,
}: {
  competitors: PriceAnalysisCompetitor[];
  showBusinessBadge: boolean;
}) {
  const [status, setStatus] = useState("");

  const statuses = useMemo(() => uniqueSorted(competitors.map((c) => c.analysis_status)), [competitors]);

  const sortedCompetitors = useMemo(
    () => competitors.slice().sort((a, b) => b.prices_collected_count - a.prices_collected_count),
    [competitors]
  );

  const visibleRows = useMemo(
    () => (status ? sortedCompetitors.filter((c) => c.analysis_status === status) : sortedCompetitors),
    [sortedCompetitors, status]
  );

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-mh-ink">Competidores</h3>
        <p className="text-sm text-mh-ink-muted">Estado de cobertura de cada competidor en la última corrida.</p>
      </div>

      {competitors.length === 0 ? (
        <EmptyState icon={Users} title="Todavía no hay competidores cargados en esta corrida" />
      ) : (
        <>
          <div className="font-inter flex flex-wrap items-center gap-3 rounded-2xl border border-mh-border bg-mh-surface p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="w-64">
              <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">Estado: todos</option>
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </div>
            {status !== "" && (
              <Button variant="ghost" icon={<X size={14} />} onClick={() => setStatus("")}>
                Limpiar filtros
              </Button>
            )}
          </div>

          {visibleRows.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No hay competidores con ese estado"
              description="Probá con otro estado o limpiá el filtro."
              action={
                <Button variant="secondary" onClick={() => setStatus("")}>
                  Limpiar filtros
                </Button>
              }
            />
          ) : (
            <>
              <Card padding="none" className="font-inter hidden overflow-hidden md:block">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[920px] text-sm">
                    <thead>
                      <tr className="border-b border-mh-border bg-mh-bg text-left text-xs font-semibold text-mh-ink-muted uppercase">
                        <th className="px-4 py-3">Competidor</th>
                        <th className="px-3 py-3">Sitio web</th>
                        <th className="px-3 py-3">Ubicación / alcance</th>
                        <th className="px-3 py-3">Estado</th>
                        <th className="px-3 py-3">Precios relevados</th>
                        <th className="px-3 py-3">Productos comparados</th>
                        <th className="px-3 py-3">Nota</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleRows.map((c) => (
                        <tr key={c.id} className="border-b border-mh-border/70 last:border-0">
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="font-bold text-mh-ink">{c.competitor_name}</p>
                              {showBusinessBadge && (
                                <Badge tone={c.business_unit_id === EQUIPAMIENTOS_MH_ID ? "blue" : "pink"}>
                                  {businessUnitLabel(c.business_unit_id)}
                                </Badge>
                              )}
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            {c.website ? (
                              <a
                                href={c.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-mh-pink hover:underline"
                              >
                                Sitio <ExternalLink size={11} />
                              </a>
                            ) : (
                              <span className="text-mh-ink-muted">—</span>
                            )}
                          </td>
                          <td className="max-w-[180px] px-3 py-3 text-mh-ink-muted">
                            <p className="truncate">{c.location_scope ?? "—"}</p>
                          </td>
                          <td className="px-3 py-3">
                            <Badge tone={competitorStatusBadgeTone(c.analysis_status)}>{c.analysis_status}</Badge>
                          </td>
                          <td className="tabular-nums-mh px-3 py-3 font-semibold text-mh-ink">
                            {formatCountOrDash(c.prices_collected_count)}
                          </td>
                          <td className="tabular-nums-mh px-3 py-3 text-mh-ink-muted">
                            {formatCountOrDash(c.products_compared_count)}
                          </td>
                          <td className="max-w-[220px] px-3 py-3 text-xs text-mh-ink-muted">
                            <p className="truncate">{c.note ?? "—"}</p>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              <div className="space-y-3 md:hidden">
                {visibleRows.map((c) => (
                  <Card key={c.id} padding="sm" className="font-inter">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-mh-ink">{c.competitor_name}</p>
                      {showBusinessBadge && (
                        <Badge tone={c.business_unit_id === EQUIPAMIENTOS_MH_ID ? "blue" : "pink"}>
                          {businessUnitLabel(c.business_unit_id)}
                        </Badge>
                      )}
                    </div>
                    <div className="mt-2">
                      <Badge tone={competitorStatusBadgeTone(c.analysis_status)}>{c.analysis_status}</Badge>
                    </div>
                    {c.location_scope && <p className="mt-2 text-sm text-mh-ink-muted">{c.location_scope}</p>}
                    <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-xs text-mh-ink-muted">Precios relevados</p>
                        <p className="tabular-nums-mh font-semibold text-mh-ink">
                          {formatCountOrDash(c.prices_collected_count)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-mh-ink-muted">Productos comparados</p>
                        <p className="tabular-nums-mh font-semibold text-mh-ink">
                          {formatCountOrDash(c.products_compared_count)}
                        </p>
                      </div>
                    </div>
                    {c.website && (
                      <a
                        href={c.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-mh-pink hover:underline"
                      >
                        Ver sitio <ExternalLink size={12} />
                      </a>
                    )}
                    {c.note && <p className="mt-2 text-xs text-mh-ink-muted">{c.note}</p>}
                  </Card>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
