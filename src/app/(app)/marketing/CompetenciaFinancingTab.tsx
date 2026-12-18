"use client";

import { useMemo, useState } from "react";
import { CalendarClock, Percent, Scale, Search, Tag, X } from "lucide-react";
import Card from "@/components/ds/Card";
import IconTile, { type IconTone } from "@/components/ds/IconTile";
import Select from "@/components/ds/Select";
import Input from "@/components/ds/Input";
import Button from "@/components/ds/Button";
import EmptyState from "@/components/ds/EmptyState";
import type { Competitor, CompetitorFinancing, CompetitorProductPrice } from "@/lib/types";
import {
  formatDateAR,
  formatPercentOrDash,
  hasDailyInstallments,
  pricePositioningKind,
} from "./competitorHelpers";
import CompetitorFinancingTable, { type FinancingRow } from "./CompetitorFinancingTable";
import CompetitorFinancingDetail from "./CompetitorFinancingDetail";
import CompetitorProductPricesBlock from "./CompetitorProductPricesBlock";

function HighlightCard({
  icon: Icon,
  tone,
  label,
  children,
}: {
  icon: typeof Percent;
  tone: IconTone;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="font-inter">
      <div className="mb-3 flex items-center gap-3">
        <IconTile icon={Icon} tone={tone} size={40} />
        <p className="text-sm font-medium text-mh-ink-muted">{label}</p>
      </div>
      {children}
    </Card>
  );
}

export default function CompetenciaFinancingTab({
  competitors,
  financing,
  productPrices,
  businessUnitFilter,
}: {
  competitors: Competitor[];
  financing: CompetitorFinancing[];
  productPrices: CompetitorProductPrice[];
  businessUnitFilter: string;
}) {
  const [methodFilter, setMethodFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCompetitor, setSelectedCompetitor] = useState<Competitor | null>(null);

  const financingByCompetitor = useMemo(() => new Map(financing.map((f) => [f.competitor_id, f])), [financing]);

  const filteredCompetitors = useMemo(
    () =>
      (businessUnitFilter ? competitors.filter((c) => c.business_unit_id === businessUnitFilter) : competitors)
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name)),
    [competitors, businessUnitFilter]
  );

  const lastChecked = useMemo(() => {
    const dates = filteredCompetitors
      .map((c) => financingByCompetitor.get(c.id)?.last_checked_at)
      .filter((d): d is string => !!d);
    if (dates.length === 0) return null;
    return dates.reduce((latest, d) => (d > latest ? d : latest));
  }, [filteredCompetitors, financingByCompetitor]);

  const allRows: FinancingRow[] = useMemo(
    () =>
      filteredCompetitors.map((c) => ({
        competitor: c,
        financing: financingByCompetitor.get(c.id) ?? null,
      })),
    [filteredCompetitors, financingByCompetitor]
  );

  // Tarjetas destacadas
  const maxInterestFree = Math.max(
    0,
    ...allRows.map((r) => r.financing?.interest_free_installments ?? -1).filter((v) => v >= 0)
  );
  const interestFreeLeaders =
    maxInterestFree > 0 ? allRows.filter((r) => r.financing?.interest_free_installments === maxInterestFree) : [];

  const maxDiscount = Math.max(0, ...allRows.map((r) => r.financing?.cash_discount_pct ?? -1).filter((v) => v >= 0));
  const discountLeaders = maxDiscount > 0 ? allRows.filter((r) => r.financing?.cash_discount_pct === maxDiscount) : [];

  const dailyInstallmentsCount = allRows.filter((r) => hasDailyInstallments(r.financing?.financing_methods ?? null)).length;

  const cheaperCount = allRows.filter((r) => pricePositioningKind(r.financing?.price_positioning ?? null) === "mas_barato").length;
  const pricierCount = allRows.filter((r) => pricePositioningKind(r.financing?.price_positioning ?? null) === "mas_caro").length;

  // Filtros de la tabla
  const financingMethods = useMemo(() => {
    const set = new Set<string>();
    for (const r of allRows) for (const m of r.financing?.financing_methods ?? []) set.add(m);
    return [...set].sort();
  }, [allRows]);

  function clearFilters() {
    setMethodFilter("");
    setSearch("");
  }

  const visibleRows = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return allRows
      .filter((r) => !methodFilter || (r.financing?.financing_methods ?? []).includes(methodFilter))
      .filter((r) => {
        if (!needle) return true;
        return (
          r.competitor.name.toLowerCase().includes(needle) ||
          (r.financing?.financing_summary ?? "").toLowerCase().includes(needle) ||
          (r.financing?.promo_highlight ?? "").toLowerCase().includes(needle)
        );
      });
  }, [allRows, methodFilter, search]);

  const hasFilters = methodFilter !== "" || search !== "";
  const showBusinessBadge = businessUnitFilter === "";

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-bold text-mh-ink">Financiación y precios</h3>
        <p className="text-sm text-mh-ink-muted">
          {lastChecked ? `Actualizado el ${formatDateAR(lastChecked)}` : "Todavía no hay relevamientos cargados."}
        </p>
      </div>

      {competitors.length === 0 ? (
        <EmptyState
          icon={Percent}
          title="Todavía no hay datos de financiación cargados"
          description="Se cargan automáticamente una vez por semana desde afuera de la app."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <HighlightCard icon={CalendarClock} tone="pink" label="Más cuotas sin interés">
              {interestFreeLeaders.length === 0 ? (
                <p className="text-sm text-mh-ink-muted">Sin datos cargados.</p>
              ) : (
                <>
                  <p className="tabular-nums-mh text-2xl font-extrabold text-mh-ink">{maxInterestFree} cuotas</p>
                  <p className="truncate text-sm text-mh-ink-muted">
                    {interestFreeLeaders.map((r) => r.competitor.name).join(", ")}
                  </p>
                </>
              )}
            </HighlightCard>

            <HighlightCard icon={Percent} tone="blue" label="Mayor descuento contado/transf.">
              {discountLeaders.length === 0 ? (
                <p className="text-sm text-mh-ink-muted">Sin datos cargados.</p>
              ) : (
                <>
                  <p className="tabular-nums-mh text-2xl font-extrabold text-mh-ink">{formatPercentOrDash(maxDiscount)}</p>
                  <p className="truncate text-sm text-mh-ink-muted">
                    {discountLeaders.map((r) => r.competitor.name).join(", ")}
                  </p>
                </>
              )}
            </HighlightCard>

            <HighlightCard icon={Tag} tone="blue-light" label="Financian con cuotas diarias">
              <p className="tabular-nums-mh text-2xl font-extrabold text-mh-ink">{dailyInstallmentsCount}</p>
              <p className="text-sm text-mh-ink-muted">de {allRows.length} competidores</p>
            </HighlightCard>

            <HighlightCard icon={Scale} tone="gray" label="Posicionamiento de precios">
              <p className="text-sm">
                <span className="tabular-nums-mh font-bold text-emerald-600">{cheaperCount}</span>{" "}
                <span className="text-mh-ink-muted">más baratos</span>
              </p>
              <p className="text-sm">
                <span className="tabular-nums-mh font-bold text-red-600">{pricierCount}</span>{" "}
                <span className="text-mh-ink-muted">más caros que nosotros</span>
              </p>
            </HighlightCard>
          </div>

          <CompetitorProductPricesBlock
            products={productPrices}
            competitors={competitors}
            businessUnitFilter={businessUnitFilter}
          />

          <div className="font-inter flex flex-wrap items-center gap-3 rounded-2xl border border-mh-border bg-mh-surface p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="min-w-[220px] flex-1">
              <Input
                icon={<Search size={16} />}
                type="text"
                placeholder="Buscar por competidor, financiación o promo..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="w-56">
              <Select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)}>
                <option value="">Medio de financiación: todos</option>
                {financingMethods.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </Select>
            </div>
            {hasFilters && (
              <Button variant="ghost" icon={<X size={14} />} onClick={clearFilters}>
                Limpiar filtros
              </Button>
            )}
          </div>

          {visibleRows.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No hay competidores que coincidan con los filtros"
              description={hasFilters ? "Probá con otra búsqueda o limpiá los filtros." : undefined}
              action={
                hasFilters ? (
                  <Button variant="secondary" onClick={clearFilters}>
                    Limpiar filtros
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <CompetitorFinancingTable
              rows={visibleRows}
              showBusinessBadge={showBusinessBadge}
              onSelectRow={setSelectedCompetitor}
            />
          )}

          <p className="text-xs text-mh-ink-muted">
            Datos relevados de anuncios de Meta, perfiles públicos de Instagram, sitios web y la comparación de
            precios semanal. Los valores vacíos indican que el competidor no lo comunica.
          </p>

          <CompetitorFinancingDetail
            competitor={selectedCompetitor}
            financing={selectedCompetitor ? (financingByCompetitor.get(selectedCompetitor.id) ?? null) : null}
            onClose={() => setSelectedCompetitor(null)}
          />
        </>
      )}
    </div>
  );
}
