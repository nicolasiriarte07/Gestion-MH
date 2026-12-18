import { Camera, Megaphone, Percent } from "lucide-react";

export type CompetenciaTab = "ads" | "organico" | "financiacion";

const TABS: { key: CompetenciaTab; label: string; icon: typeof Megaphone }[] = [
  { key: "ads", label: "Ads", icon: Megaphone },
  { key: "organico", label: "Orgánico (Instagram)", icon: Camera },
  { key: "financiacion", label: "Financiación y precios", icon: Percent },
];

export default function CompetenciaTabs({
  active,
  onSelect,
}: {
  active: CompetenciaTab;
  onSelect: (tab: CompetenciaTab) => void;
}) {
  return (
    <div className="font-inter max-w-full overflow-x-auto">
      <div className="inline-flex gap-1 rounded-2xl border border-mh-border bg-mh-surface p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        {TABS.map((t) => {
          const Icon = t.icon;
          const isActive = t.key === active;
          return (
            <button
              key={t.key}
              onClick={() => onSelect(t.key)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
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
