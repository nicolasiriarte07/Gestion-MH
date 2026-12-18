"use client";

import { Search, X } from "lucide-react";
import Input from "@/components/ds/Input";
import Select from "@/components/ds/Select";
import Button from "@/components/ds/Button";
import { OFFER_TAG_FAMILIES, OFFER_TAG_FAMILY_LABELS, type OfferTagFamily } from "./competitorHelpers";

export default function CompetitorFilterBar({
  competitors,
  competitorId,
  onCompetitorChange,
  offerFamily,
  onOfferFamilyChange,
  search,
  onSearchChange,
  showInactive,
  onShowInactiveChange,
  onClear,
}: {
  competitors: { id: string; name: string }[];
  competitorId: string;
  onCompetitorChange: (v: string) => void;
  offerFamily: OfferTagFamily | "";
  onOfferFamilyChange: (v: OfferTagFamily | "") => void;
  search: string;
  onSearchChange: (v: string) => void;
  showInactive: boolean;
  onShowInactiveChange: (v: boolean) => void;
  onClear: () => void;
}) {
  const hasFilters = search !== "" || competitorId !== "" || offerFamily !== "" || showInactive;

  return (
    <div className="font-inter flex flex-wrap items-center gap-3 rounded-2xl border border-mh-border bg-mh-surface p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="min-w-[220px] flex-1">
        <Input
          icon={<Search size={16} />}
          type="text"
          placeholder="Buscar por texto, título o competidor..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="w-48">
        <Select value={competitorId} onChange={(e) => onCompetitorChange(e.target.value)}>
          <option value="">Competidor: todos</option>
          {competitors.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="w-44">
        <Select
          value={offerFamily}
          onChange={(e) => onOfferFamilyChange(e.target.value as OfferTagFamily | "")}
        >
          <option value="">Oferta: todas</option>
          {OFFER_TAG_FAMILIES.map((f) => (
            <option key={f} value={f}>
              {OFFER_TAG_FAMILY_LABELS[f]}
            </option>
          ))}
        </Select>
      </div>

      <label className="flex items-center gap-2 text-sm font-medium text-mh-ink-muted">
        <input
          type="checkbox"
          className="accent-mh-pink"
          checked={showInactive}
          onChange={(e) => onShowInactiveChange(e.target.checked)}
        />
        Mostrar inactivos
      </label>

      {hasFilters && (
        <Button variant="ghost" icon={<X size={14} />} onClick={onClear}>
          Limpiar filtros
        </Button>
      )}
    </div>
  );
}
