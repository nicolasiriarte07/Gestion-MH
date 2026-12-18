import { ArrowDown, ArrowUp, Minus, Sparkle } from "lucide-react";
import type { AdVariation } from "./competitorHelpers";

export type CompetitorBarRow = {
  id: string;
  label: string;
  value: number;
  variation: AdVariation;
  color: string;
};

function VariationTag({ variation }: { variation: AdVariation }) {
  if (variation.kind === "nuevo") {
    return (
      <span className="flex items-center gap-1 text-xs font-semibold text-mh-blue">
        <Sparkle size={12} />
        Nuevo
      </span>
    );
  }
  if (variation.kind === "sin_cambios") {
    return <span className="text-xs font-medium text-mh-ink-muted">Sin cambios</span>;
  }
  if (variation.kind === "subio") {
    return (
      <span className="flex items-center gap-0.5 text-xs font-semibold text-emerald-600">
        <ArrowUp size={12} />+{variation.diff}
      </span>
    );
  }
  return (
    <span className="flex items-center gap-0.5 text-xs font-semibold text-red-600">
      <ArrowDown size={12} />
      {variation.diff}
    </span>
  );
}

// Ranking horizontal: una barra por competidor (más alta primero), con
// la variación contra el relevamiento anterior al lado. Mismo
// esqueleto que BarList.tsx (track + fill + valor), pero con color por
// competidor (para reconocerlo igual en el gráfico de líneas de abajo)
// y la variación como dato extra.
export default function CompetitorBarChart({ rows }: { rows: CompetitorBarRow[] }) {
  if (rows.length === 0) {
    return <p className="text-sm text-mh-ink-muted">Sin competidores para este filtro.</p>;
  }

  const max = Math.max(1, ...rows.map((r) => r.value));

  return (
    <div className="space-y-3">
      {rows.map((row) => (
        <div key={row.id} className="flex items-center gap-3">
          <p className="w-32 shrink-0 truncate text-sm font-medium text-mh-ink" title={row.label}>
            {row.label}
          </p>
          <div className="h-2.5 min-w-0 flex-1 rounded-full bg-mh-bg">
            <div
              className="h-2.5 rounded-full transition-[width]"
              style={{ width: `${(row.value / max) * 100}%`, backgroundColor: row.color }}
            />
          </div>
          <span className="w-6 shrink-0 text-right text-sm font-bold text-mh-ink">{row.value}</span>
          <div className="w-20 shrink-0">
            <VariationTag variation={row.variation} />
          </div>
        </div>
      ))}
      {rows.every((r) => r.value === 0) && (
        <p className="flex items-center gap-1.5 pt-1 text-xs text-mh-ink-muted">
          <Minus size={12} />
          Ningún competidor tiene anuncios activos en este momento.
        </p>
      )}
    </div>
  );
}
