import Link from "next/link";
import { ArrowRight, Receipt, Scale, TrendingUp } from "lucide-react";
import Card from "@/components/ds/Card";
import Badge from "@/components/ds/Badge";
import { buttonClasses } from "@/components/ds/Button";
import IatsiCajaTab from "./IatsiCajaTab";
import { formatArs, formatInt, formatPctPlain } from "./iatsiHelpers";
import type { IatsiVentasResumen } from "./fetchIatsiVentasResumen";
import type { IatsiCajaDiaria } from "@/lib/types";
import type { DateRangeShortcutKey } from "./iatsiHelpers";

function MiniStat({ label, value, sublabel }: { label: string; value: string; sublabel?: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-mh-ink-muted">{label}</p>
      <p className="tabular-nums-mh text-xl font-extrabold text-mh-ink">{value}</p>
      {sublabel && <p className="text-xs text-mh-ink-muted">{sublabel}</p>}
    </div>
  );
}

// Sección admin-only al final de Inicio: bloque mínimo de Ventas IATSI
// (ayer + este mes, con link a la vista completa en el módulo Ventas) y
// el bloque completo de Caja IATSI (no tiene otro módulo donde vivir).
export default function IatsiInicioSection({
  lastRunFinishedAt,
  ventasAyer,
  ventasEsteMes,
  caja,
}: {
  lastRunFinishedAt: string | null;
  ventasAyer: IatsiVentasResumen;
  ventasEsteMes: IatsiVentasResumen;
  caja: {
    shortcut: DateRangeShortcutKey;
    from: string;
    to: string;
    rows: IatsiCajaDiaria[];
    ingresos: number;
    egresos: number;
    neto: number;
  };
}) {
  return (
    <div className="space-y-6 border-t border-mh-border pt-8">
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-bold text-mh-ink">Ventas IATSI</p>
            <Badge tone="blue">Solo admin</Badge>
          </div>
          <Link href="/ventas?tab=iatsi" className={buttonClasses("secondary", "sm")}>
            Ver completo <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-mh-ink-muted uppercase">
              <TrendingUp size={13} /> Ayer
            </p>
            <div className="grid grid-cols-3 gap-3">
              <MiniStat label="Facturación neta" value={formatArs(ventasAyer.facturacionNeta)} />
              <MiniStat
                label="Comprobantes"
                value={formatInt(ventasAyer.cantFacturas)}
                sublabel={ventasAyer.cantNotasCredito > 0 ? `${formatInt(ventasAyer.cantNotasCredito)} NC` : undefined}
              />
              <MiniStat label="Margen" value={ventasAyer.margenPct === null ? "—" : formatPctPlain(ventasAyer.margenPct)} />
            </div>
          </div>
          <div>
            <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-mh-ink-muted uppercase">
              <Receipt size={13} /> Este mes
            </p>
            <div className="grid grid-cols-3 gap-3">
              <MiniStat label="Facturación neta" value={formatArs(ventasEsteMes.facturacionNeta)} />
              <MiniStat
                label="Comprobantes"
                value={formatInt(ventasEsteMes.cantFacturas)}
                sublabel={ventasEsteMes.cantNotasCredito > 0 ? `${formatInt(ventasEsteMes.cantNotasCredito)} NC` : undefined}
              />
              <MiniStat label="Margen" value={ventasEsteMes.margenPct === null ? "—" : formatPctPlain(ventasEsteMes.margenPct)} />
            </div>
          </div>
        </div>
      </Card>

      <div className="flex items-center gap-2">
        <Scale size={14} className="text-mh-ink-muted" />
        <p className="text-sm font-bold text-mh-ink">Caja IATSI</p>
      </div>
      <IatsiCajaTab
        lastRunFinishedAt={lastRunFinishedAt}
        shortcut={caja.shortcut}
        from={caja.from}
        to={caja.to}
        rows={caja.rows}
        ingresos={caja.ingresos}
        egresos={caja.egresos}
        neto={caja.neto}
      />
    </div>
  );
}
