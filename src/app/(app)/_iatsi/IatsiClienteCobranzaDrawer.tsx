"use client";

import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import Drawer from "@/components/ds/Drawer";
import Badge from "@/components/ds/Badge";
import Button from "@/components/ds/Button";
import type { IatsiCliente, IatsiCtacteMovimiento, IatsiDeudor } from "@/lib/types";
import { getIatsiClienteCuotasPendientes, getIatsiClienteInfo, getIatsiClienteMovimientos } from "./iatsiActions";
import {
  businessUnitLabel,
  ctacteTipoDocumentoLabel,
  diasAtrasoTone,
  formatArs,
  formatDateDMY,
  normalizePhone,
} from "./iatsiHelpers";

function diasAtraso(fechaVencimiento: string | null): number {
  if (!fechaVencimiento) return 0;
  const hoy = new Date();
  const venc = new Date(`${fechaVencimiento}T00:00:00`);
  const dias = Math.round((hoy.getTime() - venc.getTime()) / 86_400_000);
  return Math.max(0, dias);
}

export default function IatsiClienteCobranzaDrawer({
  deudor,
  onClose,
  onWhatsapp,
}: {
  deudor: IatsiDeudor | null;
  onClose: () => void;
  onWhatsapp: (deudor: IatsiDeudor) => void;
}) {
  const [info, setInfo] = useState<IatsiCliente | null>(null);
  const [pendientes, setPendientes] = useState<IatsiCtacteMovimiento[]>([]);
  const [movimientos, setMovimientos] = useState<IatsiCtacteMovimiento[]>([]);
  const [movimientosPage, setMovimientosPage] = useState(0);
  const [hasMoreMovimientos, setHasMoreMovimientos] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!deudor) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);
    setMovimientosPage(0);
    Promise.all([
      getIatsiClienteInfo(deudor.codigo_cliente),
      getIatsiClienteCuotasPendientes(deudor.codigo_cliente),
      getIatsiClienteMovimientos(deudor.codigo_cliente, 0),
    ])
      .then(([clienteInfo, cuotas, mov]) => {
        if (cancelled) return;
        setInfo(clienteInfo);
        setPendientes(cuotas);
        setMovimientos(mov.rows);
        setHasMoreMovimientos(mov.hasMore);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError("No se pudo cargar el detalle del cliente. Probá de nuevo.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [deudor]);

  async function loadMoreMovimientos() {
    if (!deudor) return;
    const nextPage = movimientosPage + 1;
    const mov = await getIatsiClienteMovimientos(deudor.codigo_cliente, nextPage);
    setMovimientos((prev) => [...prev, ...mov.rows]);
    setHasMoreMovimientos(mov.hasMore);
    setMovimientosPage(nextPage);
  }

  return (
    <Drawer open={deudor !== null} onClose={onClose}>
      {deudor && (
        <>
          <div className="border-b border-mh-border p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-lg font-extrabold text-mh-ink">{deudor.razon_social ?? deudor.codigo_cliente}</p>
                <p className="text-xs text-mh-ink-muted">Código {deudor.codigo_cliente}</p>
              </div>
              <Badge tone={deudor.business_unit_id === null ? "gray" : "blue"}>{businessUnitLabel(deudor.business_unit_id)}</Badge>
            </div>

            {info && (
              <div className="mt-3 space-y-0.5 text-sm text-mh-ink-muted">
                {normalizePhone(info.telefono) || info.telefono ? <p>{info.telefono}</p> : null}
                {(info.direccion || info.localidad) && <p>{[info.direccion, info.localidad].filter(Boolean).join(", ")}</p>}
              </div>
            )}

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-mh-ink-muted">Saldo total</p>
                <p className="tabular-nums-mh text-lg font-extrabold text-mh-ink">{formatArs(deudor.saldo_total)}</p>
              </div>
              <div>
                <p className="text-xs text-mh-ink-muted">Saldo vencido</p>
                <p className="tabular-nums-mh text-lg font-extrabold text-red-600">{formatArs(deudor.saldo_vencido)}</p>
              </div>
            </div>

            <Button className="mt-4 w-full" icon={<MessageCircle size={16} />} onClick={() => onWhatsapp(deudor)}>
              Copiar mensaje de WhatsApp
            </Button>
          </div>

          <div className="space-y-6 p-6">
            {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p>}

            <div>
              <p className="mb-2 text-sm font-bold text-mh-ink">Cuotas pendientes</p>
              {loading ? (
                <p className="text-sm text-mh-ink-muted">Cargando...</p>
              ) : error ? null : pendientes.length === 0 ? (
                <p className="text-sm text-mh-ink-muted">No tiene cuotas pendientes.</p>
              ) : (
                <div className="space-y-2">
                  {pendientes.map((p) => {
                    const dias = diasAtraso(p.fecha_vencimiento);
                    const tone = diasAtrasoTone(dias);
                    return (
                      <div
                        key={p.id}
                        className={`rounded-xl border p-3 text-sm ${
                          tone === "red"
                            ? "border-red-200 bg-mh-danger-light"
                            : tone === "orange"
                              ? "border-orange-200 bg-orange-50"
                              : tone === "amber"
                                ? "border-amber-200 bg-mh-warning-light"
                                : "border-mh-border"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-mh-ink">
                            {ctacteTipoDocumentoLabel(p.tipo_documento)} {p.numero_documento}
                            {p.numero_cuota ? ` · cuota ${p.numero_cuota}` : ""}
                          </p>
                          <p className="tabular-nums-mh font-bold text-mh-ink">{formatArs(p.saldo)}</p>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-xs text-mh-ink-muted">
                          <span>Vence {formatDateDMY(p.fecha_vencimiento)}</span>
                          {dias > 0 && <span className="font-semibold text-red-600">{dias} días de atraso</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <p className="mb-2 text-sm font-bold text-mh-ink">Movimientos</p>
              {error ? null : movimientos.length === 0 && !loading ? (
                <p className="text-sm text-mh-ink-muted">Sin movimientos registrados.</p>
              ) : (
                <div className="space-y-2">
                  {movimientos.map((m) => (
                    <div key={m.id} className="flex items-center justify-between border-b border-mh-border/70 py-2 text-sm last:border-0">
                      <div className="min-w-0">
                        <p className="font-semibold text-mh-ink">{ctacteTipoDocumentoLabel(m.tipo_documento)}</p>
                        <p className="text-xs text-mh-ink-muted">
                          {formatDateDMY(m.fecha_ingreso)}
                          {m.numero_documento ? ` · ${m.numero_documento}` : ""}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="tabular-nums-mh font-semibold text-mh-ink">{formatArs(m.importe)}</p>
                        {m.saldo > 0.01 && <p className="tabular-nums-mh text-xs text-mh-ink-muted">saldo {formatArs(m.saldo)}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {hasMoreMovimientos && (
                <Button variant="secondary" className="mt-3 w-full" onClick={loadMoreMovimientos}>
                  Cargar más
                </Button>
              )}
            </div>
          </div>
        </>
      )}
    </Drawer>
  );
}
