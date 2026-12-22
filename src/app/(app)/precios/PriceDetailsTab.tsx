"use client";

import { useMemo, useState } from "react";
import { ListFilter, Search } from "lucide-react";
import EmptyState from "@/components/ds/EmptyState";
import Button from "@/components/ds/Button";
import Select from "@/components/ds/Select";
import type { PriceAnalysisClassification, PriceAnalysisDetail } from "@/lib/types";
import { uniqueSorted } from "./priceHelpers";
import PriceFilterBar from "./PriceFilterBar";
import PriceDetailsTable from "./PriceDetailsTable";

const CLASSIFICATION_OPTIONS: PriceAnalysisClassification[] = ["Oportunidad", "En línea", "A rever"];

// Pestaña "Detalle completo": una fila por producto × competidor (toda
// la tabla price_analysis_details), con los mismos filtros base que las
// 3 pestañas de clasificación más Competidor y Clasificación.
export default function PriceDetailsTab({
  details,
  showBusinessBadge,
}: {
  details: PriceAnalysisDetail[];
  showBusinessBadge: boolean;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [matchType, setMatchType] = useState<"" | "directo" | "equivalente">("");
  const [competitorName, setCompetitorName] = useState("");
  const [classification, setClassification] = useState<PriceAnalysisClassification | "">("");

  const categories = useMemo(() => uniqueSorted(details.map((d) => d.category)), [details]);
  const brands = useMemo(() => uniqueSorted(details.map((d) => d.brand)), [details]);
  const competitorNames = useMemo(() => uniqueSorted(details.map((d) => d.competitor_name)), [details]);

  function clearFilters() {
    setSearch("");
    setCategory("");
    setBrand("");
    setMatchType("");
    setCompetitorName("");
    setClassification("");
  }

  const hasFilters =
    search !== "" || category !== "" || brand !== "" || matchType !== "" || competitorName !== "" || classification !== "";

  const visibleRows = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return details.filter((d) => {
      if (category && d.category !== category) return false;
      if (brand && d.brand !== brand) return false;
      if (matchType && d.match_type !== matchType) return false;
      if (competitorName && d.competitor_name !== competitorName) return false;
      if (classification && d.classification !== classification) return false;
      if (needle) {
        const haystack = `${d.product_name} ${d.sku} ${d.brand ?? ""}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
  }, [details, search, category, brand, matchType, competitorName, classification]);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-mh-ink">Detalle completo</h3>
        <p className="text-sm text-mh-ink-muted">Cada fila es un producto comparado contra un competidor puntual.</p>
      </div>

      {details.length === 0 ? (
        <EmptyState icon={ListFilter} title="Todavía no hay detalle cargado en esta corrida" />
      ) : (
        <>
          <PriceFilterBar
            search={search}
            onSearchChange={setSearch}
            categories={categories}
            category={category}
            onCategoryChange={setCategory}
            brands={brands}
            brand={brand}
            onBrandChange={setBrand}
            matchType={matchType}
            onMatchTypeChange={setMatchType}
            actionFilter=""
            onActionFilterChange={() => {}}
            showActionFilter={false}
            hasFilters={hasFilters}
            onClear={clearFilters}
            extraFilters={
              <>
                <div className="w-48">
                  <Select value={competitorName} onChange={(e) => setCompetitorName(e.target.value)}>
                    <option value="">Competidor: todos</option>
                    {competitorNames.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="w-52">
                  <Select
                    value={classification}
                    onChange={(e) => setClassification(e.target.value as PriceAnalysisClassification | "")}
                  >
                    <option value="">Clasificación: todas</option>
                    {CLASSIFICATION_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </div>
              </>
            }
          />

          <p className="text-sm text-mh-ink-muted">
            Mostrando {visibleRows.length} de {details.length} filas
          </p>

          {visibleRows.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No hay filas que coincidan con los filtros"
              description="Probá con otra búsqueda o limpiá los filtros."
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  Limpiar filtros
                </Button>
              }
            />
          ) : (
            <PriceDetailsTable rows={visibleRows} showBusinessBadge={showBusinessBadge} />
          )}
        </>
      )}
    </div>
  );
}
