"use client";

import type { ReactNode } from "react";
import { Search, X } from "lucide-react";
import Input from "@/components/ds/Input";
import Select from "@/components/ds/Select";
import Button from "@/components/ds/Button";
import type { PriceAnalysisActionTag, PriceAnalysisMatchType } from "@/lib/types";

export type ActionFilterValue = "" | PriceAnalysisActionTag | "con_nota";

// Barra de filtros compartida por Oportunidades/A rever/Alta
// rentabilidad/Detalle completo: búsqueda + categoría + marca + tipo de
// coincidencia + acción sugerida, con un slot `extraFilters` para los
// selects propios de Detalle completo (Competidor, Clasificación).
export default function PriceFilterBar({
  search,
  onSearchChange,
  categories,
  category,
  onCategoryChange,
  brands,
  brand,
  onBrandChange,
  matchType,
  onMatchTypeChange,
  actionFilter,
  onActionFilterChange,
  showActionFilter = true,
  extraFilters,
  hasFilters,
  onClear,
}: {
  search: string;
  onSearchChange: (v: string) => void;
  categories: string[];
  category: string;
  onCategoryChange: (v: string) => void;
  brands: string[];
  brand: string;
  onBrandChange: (v: string) => void;
  matchType: PriceAnalysisMatchType | "";
  onMatchTypeChange: (v: PriceAnalysisMatchType | "") => void;
  actionFilter: ActionFilterValue;
  onActionFilterChange: (v: ActionFilterValue) => void;
  showActionFilter?: boolean;
  extraFilters?: ReactNode;
  hasFilters: boolean;
  onClear: () => void;
}) {
  return (
    <div className="font-inter flex flex-wrap items-center gap-3 rounded-2xl border border-mh-border bg-mh-surface p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="min-w-[220px] flex-1">
        <Input
          icon={<Search size={16} />}
          type="text"
          placeholder="Buscar por producto, SKU o marca..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="w-44">
        <Select value={category} onChange={(e) => onCategoryChange(e.target.value)}>
          <option value="">Categoría: todas</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
      </div>

      <div className="w-44">
        <Select value={brand} onChange={(e) => onBrandChange(e.target.value)}>
          <option value="">Marca: todas</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </Select>
      </div>

      <div className="w-52">
        <Select value={matchType} onChange={(e) => onMatchTypeChange(e.target.value as PriceAnalysisMatchType | "")}>
          <option value="">Coincidencia: todas</option>
          <option value="directo">Directo</option>
          <option value="equivalente">Equivalente</option>
        </Select>
      </div>

      {showActionFilter && (
        <div className="w-52">
          <Select value={actionFilter} onChange={(e) => onActionFilterChange(e.target.value as ActionFilterValue)}>
            <option value="">Acción: todas</option>
            <option value="CREAR OFERTA">Crear oferta</option>
            <option value="BAJAR PRECIO">Bajar precio</option>
            <option value="SUBIR PRECIO">Subir precio</option>
            <option value="con_nota">Con nota a verificar</option>
          </Select>
        </div>
      )}

      {extraFilters}

      {hasFilters && (
        <Button variant="ghost" icon={<X size={14} />} onClick={onClear}>
          Limpiar filtros
        </Button>
      )}
    </div>
  );
}
