"use client";

import { useMemo, useState } from "react";
import { Search, TrendingDown, TrendingUp, Gem } from "lucide-react";
import EmptyState from "@/components/ds/EmptyState";
import Button from "@/components/ds/Button";
import type { PriceAnalysisProduct } from "@/lib/types";
import { uniqueSorted } from "./priceHelpers";
import PriceFilterBar, { type ActionFilterValue } from "./PriceFilterBar";
import PriceProductsTable from "./PriceProductsTable";

export type ClassificationTabMode = "oportunidad" | "a_rever" | "alta_rentabilidad";

const MODE_CONFIG: Record<
  ClassificationTabMode,
  { title: string; subtitle: string; icon: typeof TrendingDown; emptyTitle: string }
> = {
  oportunidad: {
    title: "Oportunidades",
    subtitle: "Precios nuestros al menos 10% por debajo de la mediana del mercado.",
    icon: TrendingDown,
    emptyTitle: "No hay oportunidades cargadas en esta corrida",
  },
  a_rever: {
    title: "A rever",
    subtitle: "Precios nuestros al menos 10% por encima de la mediana del mercado.",
    icon: TrendingUp,
    emptyTitle: "No hay productos a revisar en esta corrida",
  },
  alta_rentabilidad: {
    title: "Alta rentabilidad",
    subtitle: "Margen ≥ 32% sobre el costo y precio competitivo (igual o por debajo de la mediana).",
    icon: Gem,
    emptyTitle: "No hay productos de alta rentabilidad en esta corrida",
  },
};

function matchesBaseClassification(p: PriceAnalysisProduct, mode: ClassificationTabMode): boolean {
  if (mode === "oportunidad") return p.classification === "Oportunidad";
  if (mode === "a_rever") return p.classification === "A rever";
  return p.is_high_margin_competitive;
}

export default function PriceClassificationTab({
  products,
  showBusinessBadge,
  mode,
}: {
  products: PriceAnalysisProduct[];
  showBusinessBadge: boolean;
  mode: ClassificationTabMode;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [matchType, setMatchType] = useState<"" | "directo" | "equivalente">("");
  const [actionFilter, setActionFilter] = useState<ActionFilterValue>("");

  const config = MODE_CONFIG[mode];
  const baseRows = useMemo(() => products.filter((p) => matchesBaseClassification(p, mode)), [products, mode]);

  const categories = useMemo(() => uniqueSorted(baseRows.map((p) => p.category)), [baseRows]);
  const brands = useMemo(() => uniqueSorted(baseRows.map((p) => p.brand)), [baseRows]);

  function clearFilters() {
    setSearch("");
    setCategory("");
    setBrand("");
    setMatchType("");
    setActionFilter("");
  }

  const hasFilters = search !== "" || category !== "" || brand !== "" || matchType !== "" || actionFilter !== "";

  const visibleRows = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return baseRows.filter((p) => {
      if (category && p.category !== category) return false;
      if (brand && p.brand !== brand) return false;
      if (matchType && p.match_type !== matchType) return false;
      if (actionFilter === "con_nota" && !p.note) return false;
      if (actionFilter !== "" && actionFilter !== "con_nota" && p.action_tag !== actionFilter) return false;
      if (needle) {
        const haystack = `${p.product_name} ${p.sku} ${p.brand ?? ""}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
  }, [baseRows, search, category, brand, matchType, actionFilter]);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-mh-ink">{config.title}</h3>
        <p className="text-sm text-mh-ink-muted">{config.subtitle}</p>
      </div>

      {baseRows.length === 0 ? (
        <EmptyState icon={config.icon} title={config.emptyTitle} description="Se actualiza automáticamente en la próxima corrida semanal." />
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
            actionFilter={actionFilter}
            onActionFilterChange={setActionFilter}
            hasFilters={hasFilters}
            onClear={clearFilters}
          />

          <p className="text-sm text-mh-ink-muted">
            Mostrando {visibleRows.length} de {baseRows.length} productos
          </p>

          {visibleRows.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No hay productos que coincidan con los filtros"
              description="Probá con otra búsqueda o limpiá los filtros."
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  Limpiar filtros
                </Button>
              }
            />
          ) : (
            <PriceProductsTable
              rows={visibleRows}
              showBusinessBadge={showBusinessBadge}
              showClassificationBadge={mode === "alta_rentabilidad"}
              defaultSortKey={mode === "alta_rentabilidad" ? "margin_pct" : "diff_vs_median_pct"}
              defaultSortDir={mode === "oportunidad" ? "asc" : "desc"}
            />
          )}
        </>
      )}
    </div>
  );
}
