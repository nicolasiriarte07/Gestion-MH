"use client";

import { Search, X } from "lucide-react";
import Input from "@/components/ds/Input";
import Select from "@/components/ds/Select";
import Button from "@/components/ds/Button";
import { ORGANIC_POST_FORMATS, type OrganicPostFormat } from "@/lib/types";
import { ORGANIC_FORMAT_LABELS } from "./competitorHelpers";

export type OrganicSort = "recientes" | "likes";

export default function CompetitorOrganicFilterBar({
  competitors,
  competitorId,
  onCompetitorChange,
  format,
  onFormatChange,
  theme,
  onThemeChange,
  themes,
  search,
  onSearchChange,
  sort,
  onSortChange,
  onClear,
}: {
  competitors: { id: string; name: string }[];
  competitorId: string;
  onCompetitorChange: (v: string) => void;
  format: OrganicPostFormat | "";
  onFormatChange: (v: OrganicPostFormat | "") => void;
  theme: string;
  onThemeChange: (v: string) => void;
  themes: string[];
  search: string;
  onSearchChange: (v: string) => void;
  sort: OrganicSort;
  onSortChange: (v: OrganicSort) => void;
  onClear: () => void;
}) {
  const hasFilters = search !== "" || competitorId !== "" || format !== "" || theme !== "";

  return (
    <div className="font-inter flex flex-wrap items-center gap-3 rounded-2xl border border-mh-border bg-mh-surface p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="min-w-[220px] flex-1">
        <Input
          icon={<Search size={16} />}
          type="text"
          placeholder="Buscar por texto, gancho o competidor..."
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

      <div className="w-36">
        <Select value={format} onChange={(e) => onFormatChange(e.target.value as OrganicPostFormat | "")}>
          <option value="">Formato: todos</option>
          {ORGANIC_POST_FORMATS.map((f) => (
            <option key={f} value={f}>
              {ORGANIC_FORMAT_LABELS[f]}
            </option>
          ))}
        </Select>
      </div>

      <div className="w-40">
        <Select value={theme} onChange={(e) => onThemeChange(e.target.value)}>
          <option value="">Tema: todos</option>
          {themes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
      </div>

      <div className="w-44">
        <Select value={sort} onChange={(e) => onSortChange(e.target.value as OrganicSort)}>
          <option value="recientes">Más recientes</option>
          <option value="likes">Más likes</option>
        </Select>
      </div>

      {hasFilters && (
        <Button variant="ghost" icon={<X size={14} />} onClick={onClear}>
          Limpiar filtros
        </Button>
      )}
    </div>
  );
}
