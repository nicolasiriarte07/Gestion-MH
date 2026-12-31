"use client";

import { useMemo, useState } from "react";
import { Search, Users, Wallet, X } from "lucide-react";
import KpiCard from "@/components/ds/KpiCard";
import Input from "@/components/ds/Input";
import Select from "@/components/ds/Select";
import Button from "@/components/ds/Button";
import EmptyState from "@/components/ds/EmptyState";
import type { IatsiAgingTramo, IatsiCtacteAging, IatsiDeudor } from "@/lib/types";
import IatsiHeader from "./IatsiHeader";
import IatsiAgingChart, { type AgingTotals } from "./IatsiAgingChart";
import IatsiDeudoresTable from "./IatsiDeudoresTable";
import IatsiClienteCobranzaDrawer from "./IatsiClienteCobranzaDrawer";
import IatsiWhatsappModal from "./IatsiWhatsappModal";
import { AGING_TRAMO_ORDER, formatArs, formatInt, formatPctPlain, normalizePhone } from "./iatsiHelpers";

const AGING_TRAMO_ZERO: AgingTotals = Object.fromEntries(
  AGING_TRAMO_ORDER.map((t) => [t, { saldo: 0, cantidad: 0 }])
) as AgingTotals;

type PhoneFilter = "" | "con" | "sin";

export default function IatsiCobranzaTab({
  lastRunFinishedAt,
  deudores: allDeudores,
  aging: allAging,
}: {
  lastRunFinishedAt: string | null;
  deudores: IatsiDeudor[];
  aging: IatsiCtacteAging[];
}) {
  const [businessUnitFilter, setBusinessUnitFilter] = useState("");
  const [search, setSearch] = useState("");
  const [onlyOverdue, setOnlyOverdue] = useState(false);
  const [tramo, setTramo] = useState<IatsiAgingTramo | null>(null);
  const [localidad, setLocalidad] = useState("");
  const [phoneFilter, setPhoneFilter] = useState<PhoneFilter>("");
  const [selectedDeudor, setSelectedDeudor] = useState<IatsiDeudor | null>(null);
  const [whatsappDeudor, setWhatsappDeudor] = useState<IatsiDeudor | null>(null);

  const showBusinessBadge = businessUnitFilter === "";

  const deudores = useMemo(
    () => (businessUnitFilter ? allDeudores.filter((d) => d.business_unit_id === businessUnitFilter) : allDeudores),
    [allDeudores, businessUnitFilter]
  );
  const aging = useMemo(
    () => (businessUnitFilter ? allAging.filter((a) => a.business_unit_id === businessUnitFilter) : allAging),
    [allAging, businessUnitFilter]
  );

  const agingTotals: AgingTotals = useMemo(() => {
    const totals: AgingTotals = { ...AGING_TRAMO_ZERO };
    for (const t of AGING_TRAMO_ORDER) totals[t] = { saldo: 0, cantidad: 0 };
    for (const row of aging) {
      totals[row.tramo].saldo += row.saldo;
      totals[row.tramo].cantidad += row.cantidad;
    }
    return totals;
  }, [aging]);

  const localidades = useMemo(() => {
    const set = new Set<string>();
    for (const d of deudores) if (d.localidad) set.add(d.localidad);
    return [...set].sort();
  }, [deudores]);

  function clearFilters() {
    setSearch("");
    setOnlyOverdue(false);
    setTramo(null);
    setLocalidad("");
    setPhoneFilter("");
  }

  const hasFilters = search !== "" || onlyOverdue || tramo !== null || localidad !== "" || phoneFilter !== "";

  function matchesTramo(d: IatsiDeudor, t: IatsiAgingTramo): boolean {
    if (t === "por_vencer") return d.cuotas_vencidas === 0;
    if (t === "d1_30") return d.dias_atraso_max >= 1 && d.dias_atraso_max <= 30;
    if (t === "d31_60") return d.dias_atraso_max >= 31 && d.dias_atraso_max <= 60;
    if (t === "d61_90") return d.dias_atraso_max >= 61 && d.dias_atraso_max <= 90;
    return d.dias_atraso_max > 90;
  }

  const visibleRows = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return deudores.filter((d) => {
      if (onlyOverdue && d.saldo_vencido <= 0) return false;
      if (tramo && !matchesTramo(d, tramo)) return false;
      if (localidad && d.localidad !== localidad) return false;
      if (phoneFilter) {
        const valid = !!normalizePhone(d.telefono);
        if (phoneFilter === "con" && !valid) return false;
        if (phoneFilter === "sin" && valid) return false;
      }
      if (needle) {
        const haystack = `${d.razon_social ?? ""} ${d.codigo_cliente} ${d.telefono ?? ""}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
  }, [deudores, search, onlyOverdue, tramo, localidad, phoneFilter]);

  const clientesDeudores = new Set(deudores.map((d) => d.codigo_cliente)).size;
  const saldoTotal = deudores.reduce((s, d) => s + d.saldo_total, 0);
  const saldoVencido = deudores.reduce((s, d) => s + d.saldo_vencido, 0);
  const pctVencido = saldoTotal > 0 ? (saldoVencido / saldoTotal) * 100 : 0;

  return (
    <div className="space-y-6">
      <IatsiHeader lastRunFinishedAt={lastRunFinishedAt} businessUnitFilter={businessUnitFilter} onBusinessUnitChange={setBusinessUnitFilter} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={Users} tone="blue-light" label="Clientes deudores" value={formatInt(clientesDeudores)} />
        <KpiCard icon={Wallet} tone="gray" label="Saldo total" value={formatArs(saldoTotal)} />
        <KpiCard icon={Wallet} tone="red" label="Saldo vencido" value={formatArs(saldoVencido)} />
        <KpiCard icon={Wallet} tone="amber" label="% vencido" value={formatPctPlain(pctVencido)} />
      </div>

      {deudores.length === 0 ? (
        <EmptyState icon={Wallet} title="No hay clientes con saldo abierto" />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-1">
              <IatsiAgingChart totals={agingTotals} activeTramo={tramo} onSelectTramo={setTramo} />
            </div>
            <div className="lg:col-span-2">
              <div className="font-inter flex flex-wrap items-center gap-3 rounded-2xl border border-mh-border bg-mh-surface p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                <div className="min-w-[200px] flex-1">
                  <Input
                    icon={<Search size={16} />}
                    type="text"
                    placeholder="Buscar por nombre, código o teléfono..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div className="w-44">
                  <Select value={localidad} onChange={(e) => setLocalidad(e.target.value)}>
                    <option value="">Localidad: todas</option>
                    {localidades.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="w-48">
                  <Select value={phoneFilter} onChange={(e) => setPhoneFilter(e.target.value as PhoneFilter)}>
                    <option value="">Teléfono: todos</option>
                    <option value="con">Con teléfono</option>
                    <option value="sin">Sin teléfono</option>
                  </Select>
                </div>
                <label className="flex items-center gap-2 text-sm font-medium text-mh-ink-muted">
                  <input
                    type="checkbox"
                    className="accent-mh-pink"
                    checked={onlyOverdue}
                    onChange={(e) => setOnlyOverdue(e.target.checked)}
                  />
                  Solo con deuda vencida
                </label>
                {hasFilters && (
                  <Button variant="ghost" icon={<X size={14} />} onClick={clearFilters}>
                    Limpiar filtros
                  </Button>
                )}
              </div>
              <p className="mt-3 text-sm text-mh-ink-muted">
                Mostrando {visibleRows.length} de {deudores.length} clientes
              </p>
            </div>
          </div>

          {visibleRows.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No hay clientes que coincidan con los filtros"
              description="Probá con otra búsqueda o limpiá los filtros."
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  Limpiar filtros
                </Button>
              }
            />
          ) : (
            <IatsiDeudoresTable
              rows={visibleRows}
              showBusinessBadge={showBusinessBadge}
              onSelectDeudor={setSelectedDeudor}
              onWhatsapp={setWhatsappDeudor}
            />
          )}
        </>
      )}

      <IatsiClienteCobranzaDrawer deudor={selectedDeudor} onClose={() => setSelectedDeudor(null)} onWhatsapp={setWhatsappDeudor} />

      {whatsappDeudor && <IatsiWhatsappModal deudor={whatsappDeudor} onClose={() => setWhatsappDeudor(null)} />}
    </div>
  );
}
