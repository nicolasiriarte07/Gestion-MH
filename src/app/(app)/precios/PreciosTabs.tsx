import { Gem, History, ListFilter, TrendingDown, TrendingUp, Users } from "lucide-react";

export type PreciosTab = "oportunidades" | "a_rever" | "alta_rentabilidad" | "detalle" | "historial" | "competidores";

const TABS: { key: PreciosTab; label: string; icon: typeof TrendingDown }[] = [
  { key: "oportunidades", label: "Oportunidades", icon: TrendingDown },
  { key: "a_rever", label: "A rever", icon: TrendingUp },
  { key: "alta_rentabilidad", label: "Alta rentabilidad", icon: Gem },
  { key: "detalle", label: "Detalle completo", icon: ListFilter },
  { key: "historial", label: "Historial", icon: History },
  { key: "competidores", label: "Competidores", icon: Users },
];

export default function PreciosTabs({
  active,
  onSelect,
}: {
  active: PreciosTab;
  onSelect: (tab: PreciosTab) => void;
}) {
  return (
    <div className="font-inter overflow-x-auto">
      <div className="inline-flex gap-1 rounded-2xl border border-mh-border bg-mh-surface p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        {TABS.map((t) => {
          const Icon = t.icon;
          const isActive = t.key === active;
          return (
            <button
              key={t.key}
              onClick={() => onSelect(t.key)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                isActive
                  ? "bg-mh-pink text-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                  : "text-mh-ink-muted hover:bg-slate-50 hover:text-mh-ink"
              }`}
            >
              <Icon size={16} strokeWidth={2} />
              {t.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
