"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, MessageCircle } from "lucide-react";
import Card from "@/components/ds/Card";
import Badge from "@/components/ds/Badge";
import Button from "@/components/ds/Button";
import type { IatsiDeudor } from "@/lib/types";
import {
  DIAS_ATRASO_TONE_CLASSES,
  businessUnitLabel,
  diasAtrasoTone,
  formatArs,
  formatDateDMY,
  formatInt,
  normalizePhone,
} from "./iatsiHelpers";

type SortKey = "cuotas_abiertas" | "cuotas_vencidas" | "saldo_total" | "saldo_vencido" | "dias_atraso_max";

const COLUMN_LABELS: Record<SortKey, string> = {
  cuotas_abiertas: "Cuotas abiertas",
  cuotas_vencidas: "Cuotas vencidas",
  saldo_total: "Saldo total",
  saldo_vencido: "Saldo vencido",
  dias_atraso_max: "Días de atraso",
};

function SortIcon({ active, dir }: { active: boolean; dir: "asc" | "desc" }) {
  if (!active) return <ArrowUpDown size={12} className="opacity-50" />;
  return dir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />;
}

function AtrasoBadge({ dias }: { dias: number }) {
  const tone = diasAtrasoTone(dias);
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${DIAS_ATRASO_TONE_CLASSES[tone]}`}>
      {dias === 0 ? "Al día" : `${formatInt(dias)} días`}
    </span>
  );
}

export default function IatsiDeudoresTable({
  rows,
  showBusinessBadge,
  onSelectDeudor,
  onWhatsapp,
}: {
  rows: IatsiDeudor[];
  showBusinessBadge: boolean;
  onSelectDeudor: (d: IatsiDeudor) => void;
  onWhatsapp: (d: IatsiDeudor) => void;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("saldo_vencido");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  function toggleSort(key: SortKey) {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir("desc");
      return;
    }
    setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
  }

  const sortedRows = useMemo(() => [...rows].sort((a, b) => (sortDir === "asc" ? a[sortKey] - b[sortKey] : b[sortKey] - a[sortKey])), [rows, sortKey, sortDir]);

  return (
    <>
      <Card padding="none" className="font-inter hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-sm">
            <thead>
              <tr className="border-b border-mh-border bg-mh-bg text-left text-xs font-semibold text-mh-ink-muted uppercase">
                <th className="px-4 py-3">Cliente</th>
                <th className="px-3 py-3">Teléfono</th>
                <th className="px-3 py-3">Localidad</th>
                {(Object.keys(COLUMN_LABELS) as SortKey[]).map((key) => (
                  <th key={key} className="px-3 py-3 font-semibold whitespace-nowrap">
                    <button onClick={() => toggleSort(key)} className="flex items-center gap-1 uppercase hover:text-mh-ink">
                      {COLUMN_LABELS[key]}
                      <SortIcon active={sortKey === key} dir={sortDir} />
                    </button>
                  </th>
                ))}
                <th className="px-3 py-3">Primer vencimiento</th>
                <th className="px-3 py-3">WhatsApp</th>
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((d) => (
                <tr key={`${d.codigo_cliente}-${d.business_unit_id ?? "na"}`} className="border-b border-mh-border/70 last:border-0 hover:bg-mh-pink-light/40">
                  <td className="cursor-pointer px-4 py-3" onClick={() => onSelectDeudor(d)}>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="font-bold text-mh-ink">{d.razon_social ?? d.codigo_cliente}</p>
                      {showBusinessBadge && (
                        <Badge tone={d.business_unit_id === null ? "gray" : "blue"}>{businessUnitLabel(d.business_unit_id)}</Badge>
                      )}
                    </div>
                    <p className="text-xs text-mh-ink-muted">{d.codigo_cliente}</p>
                  </td>
                  <td className="px-3 py-3 text-mh-ink-muted">{d.telefono || "—"}</td>
                  <td className="px-3 py-3 text-mh-ink-muted">{d.localidad || "—"}</td>
                  <td className="tabular-nums-mh px-3 py-3 text-mh-ink">{formatInt(d.cuotas_abiertas)}</td>
                  <td className="tabular-nums-mh px-3 py-3 text-mh-ink">{formatInt(d.cuotas_vencidas)}</td>
                  <td className="tabular-nums-mh px-3 py-3 font-semibold text-mh-ink">{formatArs(d.saldo_total)}</td>
                  <td className="tabular-nums-mh px-3 py-3 font-semibold text-red-600">{formatArs(d.saldo_vencido)}</td>
                  <td className="px-3 py-3">
                    <AtrasoBadge dias={d.dias_atraso_max} />
                  </td>
                  <td className="px-3 py-3 text-mh-ink-muted">{formatDateDMY(d.primer_vencimiento)}</td>
                  <td className="px-3 py-3">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={<MessageCircle size={14} />}
                      disabled={!normalizePhone(d.telefono)}
                      onClick={() => onWhatsapp(d)}
                    >
                      Mensaje
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="space-y-3 md:hidden">
        {sortedRows.map((d) => (
          <Card key={`${d.codigo_cliente}-${d.business_unit_id ?? "na"}`} padding="sm" className="font-inter">
            <button onClick={() => onSelectDeudor(d)} className="block w-full text-left">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold text-mh-ink">{d.razon_social ?? d.codigo_cliente}</p>
                {showBusinessBadge && (
                  <Badge tone={d.business_unit_id === null ? "gray" : "blue"}>{businessUnitLabel(d.business_unit_id)}</Badge>
                )}
              </div>
              <p className="text-xs text-mh-ink-muted">{d.codigo_cliente} · {d.localidad || "—"}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <p className="text-xs text-mh-ink-muted">Saldo total</p>
                  <p className="tabular-nums-mh font-semibold text-mh-ink">{formatArs(d.saldo_total)}</p>
                </div>
                <div>
                  <p className="text-xs text-mh-ink-muted">Saldo vencido</p>
                  <p className="tabular-nums-mh font-semibold text-red-600">{formatArs(d.saldo_vencido)}</p>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <AtrasoBadge dias={d.dias_atraso_max} />
                <span className="text-xs text-mh-ink-muted">Vence {formatDateDMY(d.primer_vencimiento)}</span>
              </div>
            </button>
            <Button
              variant="secondary"
              size="sm"
              className="mt-3 w-full"
              icon={<MessageCircle size={14} />}
              disabled={!normalizePhone(d.telefono)}
              onClick={() => onWhatsapp(d)}
            >
              Mensaje de WhatsApp
            </Button>
          </Card>
        ))}
      </div>
    </>
  );
}
