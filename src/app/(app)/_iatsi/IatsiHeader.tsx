"use client";

import { AlertTriangle } from "lucide-react";
import Badge from "@/components/ds/Badge";
import Select from "@/components/ds/Select";
import { EQUIPAMIENTOS_MH_ID, MUNDO_HOGAR_ID, formatDateTimeAR } from "./iatsiHelpers";

const STALE_HOURS = 36;

function isStale(finishedAt: string | null): boolean {
  if (!finishedAt) return true;
  const hours = (Date.now() - new Date(finishedAt).getTime()) / (1000 * 60 * 60);
  return hours > STALE_HOURS;
}

// Encabezado repetido en las 3 pestañas IATSI (Ventas/Cobranza/Stock):
// "Datos de IATSI" + badge "Solo admin" + fecha de la última carga
// nocturna + selector de unidad (opcional: Stock no lo usa).
export default function IatsiHeader({
  lastRunFinishedAt,
  businessUnitFilter,
  onBusinessUnitChange,
  businessUnitDisabledNote,
}: {
  lastRunFinishedAt: string | null;
  businessUnitFilter?: string;
  onBusinessUnitChange?: (v: string) => void;
  businessUnitDisabledNote?: string;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-mh-ink-muted">Datos de IATSI</p>
          <Badge tone="blue">Solo admin</Badge>
        </div>
        <p className="mt-1 text-sm text-mh-ink-muted">
          {lastRunFinishedAt ? `Datos al ${formatDateTimeAR(lastRunFinishedAt)}` : "Todavía no hay una carga completa."}
        </p>
        {isStale(lastRunFinishedAt) && lastRunFinishedAt && (
          <p className="mt-1 flex items-center gap-1 text-sm font-medium text-amber-600">
            <AlertTriangle size={14} /> Los datos pueden estar desactualizados.
          </p>
        )}
      </div>

      {businessUnitDisabledNote ? (
        <p className="max-w-[220px] text-right text-xs text-mh-ink-muted">{businessUnitDisabledNote}</p>
      ) : (
        onBusinessUnitChange && (
          <div className="w-52">
            <Select value={businessUnitFilter ?? ""} onChange={(e) => onBusinessUnitChange(e.target.value)}>
              <option value="">Todos</option>
              <option value={MUNDO_HOGAR_ID}>Mundo Hogar</option>
              <option value={EQUIPAMIENTOS_MH_ID}>MH Equipamientos</option>
            </Select>
          </div>
        )
      )}
    </div>
  );
}
