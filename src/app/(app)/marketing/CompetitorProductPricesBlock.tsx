"use client";

import { useMemo, useState } from "react";
import { ExternalLink, Package, Search, X } from "lucide-react";
import Card from "@/components/ds/Card";
import Badge from "@/components/ds/Badge";
import Input from "@/components/ds/Input";
import Select from "@/components/ds/Select";
import Button from "@/components/ds/Button";
import EmptyState from "@/components/ds/EmptyState";
import type { Competitor, CompetitorProductPrice } from "@/lib/types";
import {
  businessUnitLabel,
  compareNullableNumeric,
  formatArsOrDash,
  formatDateAR,
  formatPriceDiffPct,
  priceDiffTone,
} from "./competitorHelpers";

type ProductGroup = {
  key: string;
  productName: string;
  category: string | null;
  businessUnitId: string;
  ourPriceArs: number | null;
  ourFinancing: string | null;
  rows: CompetitorProductPrice[];
};

const DIFF_TONE_CLASSES: Record<string, string> = {
  we_cheaper: "text-emerald-600",
  competitor_cheaper: "text-red-600",
  neutral: "text-mh-ink-muted",
  unknown: "text-mh-ink-muted",
};

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-[140px] flex-1 rounded-xl border border-mh-border bg-mh-bg px-4 py-3">
      <p className="tabular-nums-mh text-xl font-extrabold text-mh-ink">{value}</p>
      <p className="text-xs text-mh-ink-muted">{label}</p>
    </div>
  );
}

function ProductCard({ group, competitorById, showBusinessBadge }: {
  group: ProductGroup;
  competitorById: Map<string, Competitor>;
  showBusinessBadge: boolean;
}) {
  const sortedRows = useMemo(
    () => group.rows.slice().sort((a, b) => compareNullableNumeric(a.competitor_price_ars, b.competitor_price_ars, "asc")),
    [group.rows]
  );

  return (
    <Card className="font-inter space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-mh-ink">{group.productName}</p>
          {group.category && <p className="text-xs text-mh-ink-muted">{group.category}</p>}
        </div>
        {showBusinessBadge && <Badge tone="blue">{businessUnitLabel(group.businessUnitId)}</Badge>}
      </div>

      <div className="rounded-xl border border-mh-border bg-mh-bg px-4 py-3">
        <p className="text-xs font-semibold tracking-wide text-mh-ink-muted uppercase">Nuestro precio</p>
        <p className="tabular-nums-mh text-2xl font-extrabold text-mh-ink">{formatArsOrDash(group.ourPriceArs)}</p>
        {group.ourFinancing && <p className="text-sm text-mh-ink-muted">{group.ourFinancing}</p>}
      </div>

      <div className="space-y-3">
        {sortedRows.map((row) => {
          const competitor = competitorById.get(row.competitor_id);
          const tone = priceDiffTone(row.price_diff_pct);
          return (
            <div key={row.id} className="rounded-xl border border-mh-border p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-mh-ink">{competitor?.name ?? "—"}</p>
                  {row.competitor_product_name && row.competitor_product_name !== group.productName && (
                    <p className="truncate text-xs text-mh-ink-muted">{row.competitor_product_name}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="tabular-nums-mh text-sm font-bold text-mh-ink">
                    {formatArsOrDash(row.competitor_price_ars)}
                  </p>
                  <p className={`tabular-nums-mh text-xs font-bold ${DIFF_TONE_CLASSES[tone]}`}>
                    {formatPriceDiffPct(row.price_diff_pct)}
                  </p>
                </div>
              </div>
              {row.competitor_financing && (
                <p className="mt-1.5 text-xs text-mh-ink-muted">{row.competitor_financing}</p>
              )}
              {row.source && <p className="mt-1 text-xs text-mh-ink-muted italic">{row.source}</p>}
              {row.competitor_url && (
                <a
                  href={row.competitor_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-mh-pink hover:underline"
                >
                  <ExternalLink size={12} /> Ver en la web
                </a>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// Bloque "Productos clave" dentro de la pestaña Financiación y precios:
// agrupa competitor_product_prices (is_watched = true) por producto y
// compara nuestro precio contra cada competidor que lo tiene publicado.
export default function CompetitorProductPricesBlock({
  products,
  competitors,
  businessUnitFilter,
}: {
  products: CompetitorProductPrice[];
  competitors: Competitor[];
  businessUnitFilter: string;
}) {
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");

  const competitorById = useMemo(() => new Map(competitors.map((c) => [c.id, c])), [competitors]);

  const watchedProducts = useMemo(
    () =>
      products.filter(
        (p) => p.is_watched && (!businessUnitFilter || p.business_unit_id === businessUnitFilter)
      ),
    [products, businessUnitFilter]
  );

  const lastChecked = useMemo(() => {
    if (watchedProducts.length === 0) return null;
    return watchedProducts.reduce((latest, p) => (p.last_checked_at > latest ? p.last_checked_at : latest), watchedProducts[0].last_checked_at);
  }, [watchedProducts]);

  const groups: ProductGroup[] = useMemo(() => {
    const map = new Map<string, ProductGroup>();
    for (const p of watchedProducts) {
      const key = `${p.business_unit_id}::${p.product_name}`;
      const existing = map.get(key);
      if (existing) {
        existing.rows.push(p);
        if (existing.category === null && p.category) existing.category = p.category;
        if (existing.ourPriceArs === null && p.our_price_ars !== null) existing.ourPriceArs = p.our_price_ars;
        if (existing.ourFinancing === null && p.our_financing) existing.ourFinancing = p.our_financing;
      } else {
        map.set(key, {
          key,
          productName: p.product_name,
          category: p.category,
          businessUnitId: p.business_unit_id,
          ourPriceArs: p.our_price_ars,
          ourFinancing: p.our_financing,
          rows: [p],
        });
      }
    }
    return [...map.values()];
  }, [watchedProducts]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const g of groups) if (g.category) set.add(g.category);
    return [...set].sort();
  }, [groups]);

  function clearFilters() {
    setCategory("");
    setSearch("");
  }

  const visibleGroups = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return groups
      .filter((g) => !category || g.category === category)
      .filter((g) => {
        if (!needle) return true;
        if (g.productName.toLowerCase().includes(needle)) return true;
        return g.rows.some((r) => {
          const competitorName = competitorById.get(r.competitor_id)?.name ?? "";
          return (
            competitorName.toLowerCase().includes(needle) ||
            (r.competitor_product_name ?? "").toLowerCase().includes(needle)
          );
        });
      })
      .sort((a, b) => {
        const aHasCheaper = a.rows.some((r) => priceDiffTone(r.price_diff_pct) === "competitor_cheaper");
        const bHasCheaper = b.rows.some((r) => priceDiffTone(r.price_diff_pct) === "competitor_cheaper");
        if (aHasCheaper !== bHasCheaper) return aHasCheaper ? -1 : 1;
        const categoryCompare = (a.category ?? "").localeCompare(b.category ?? "");
        if (categoryCompare !== 0) return categoryCompare;
        return a.productName.localeCompare(b.productName);
      });
  }, [groups, category, search, competitorById]);

  const weAreCheapestCount = groups.filter((g) => {
    const comparisons = g.rows.filter((r) => r.price_diff_pct !== null);
    if (comparisons.length === 0) return false;
    return comparisons.every((r) => priceDiffTone(r.price_diff_pct) === "we_cheaper");
  }).length;

  const someCheaperCount = groups.filter((g) =>
    g.rows.some((r) => priceDiffTone(r.price_diff_pct) === "competitor_cheaper")
  ).length;

  const hasFilters = category !== "" || search !== "";
  const showBusinessBadge = businessUnitFilter === "";

  if (groups.length === 0) {
    return (
      <Card className="font-inter">
        <EmptyState
          icon={Package}
          title="Todavía no hay productos clave cargados"
          description="Se cargan automáticamente una vez por semana desde afuera de la app."
        />
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h4 className="text-sm font-bold text-mh-ink">Productos clave: precio y financiación contra la competencia</h4>
        <p className="text-sm text-mh-ink-muted">
          Los productos que más vendemos, comparados con los competidores que los tienen publicados.
        </p>
        {lastChecked && <p className="mt-1 text-xs text-mh-ink-muted">Actualizado el {formatDateAR(lastChecked)}</p>}
      </div>

      <div className="flex flex-wrap gap-3">
        <StatChip label="Productos clave" value={String(groups.length)} />
        <StatChip label="Más baratos que todos" value={String(weAreCheapestCount)} />
        <StatChip label="Con algún competidor más barato" value={String(someCheaperCount)} />
      </div>

      <div className="font-inter flex flex-wrap items-center gap-3 rounded-2xl border border-mh-border bg-mh-surface p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="min-w-[220px] flex-1">
          <Input
            icon={<Search size={16} />}
            type="text"
            placeholder="Buscar por producto o competidor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-56">
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Categoría: todas</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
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

      {visibleGroups.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No hay productos que coincidan con los filtros"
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
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visibleGroups.map((group) => (
            <ProductCard
              key={group.key}
              group={group}
              competitorById={competitorById}
              showBusinessBadge={showBusinessBadge}
            />
          ))}
        </div>
      )}

      <p className="text-xs text-mh-ink-muted">
        La diferencia compara el precio del competidor contra el nuestro: un valor positivo (verde) significa que el
        competidor es más caro que nosotros; un valor negativo (rojo) significa que el competidor es más barato. Los
        precios de Mundo Hogar salen de la comparación de precios semanal; los de MH Equipamientos, de las webs
        públicas de los competidores.
      </p>
    </div>
  );
}
