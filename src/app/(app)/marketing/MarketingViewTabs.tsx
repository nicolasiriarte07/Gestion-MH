import { CalendarDays, List, ListTodo, Radar } from "lucide-react";

export type MarketingView = "calendario" | "agenda" | "lista" | "competencia";

// Calendario y Lista van primero: son las vistas principales para el
// manejo del día a día de publicidad y comunicación.
const VIEWS: { key: MarketingView; label: string; icon: typeof CalendarDays }[] = [
  { key: "calendario", label: "Calendario", icon: CalendarDays },
  { key: "lista", label: "Lista", icon: List },
  { key: "agenda", label: "Agenda", icon: ListTodo },
];

// Las 3 vistas leen exactamente los mismos posts/campañas (ver
// normalize.ts): esto solo cambia cómo se muestran, no hay ninguna
// consulta ni filtro distinto entre una y otra. Competencia queda
// separada a propósito, con su propio botón y un divisor: es otra
// sección (datos de la competencia, de solo lectura), no una vista más
// de nuestras propias publicaciones.
export default function MarketingViewTabs({
  active,
  onSelect,
}: {
  active: MarketingView;
  onSelect: (view: MarketingView) => void;
}) {
  const competenciaActive = active === "competencia";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="font-inter inline-flex gap-1 rounded-2xl border border-mh-border bg-mh-surface p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        {VIEWS.map((v) => {
          const Icon = v.icon;
          const isActive = v.key === active;
          return (
            <button
              key={v.key}
              onClick={() => onSelect(v.key)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                isActive
                  ? "bg-mh-pink text-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                  : "text-mh-ink-muted hover:bg-slate-50 hover:text-mh-ink"
              }`}
            >
              <Icon size={16} strokeWidth={2} />
              {v.label}
            </button>
          );
        })}
      </div>

      <div className="h-8 w-px bg-mh-border" aria-hidden="true" />

      <button
        onClick={() => onSelect("competencia")}
        className={`font-inter flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors ${
          competenciaActive
            ? "border-mh-blue bg-mh-blue text-white"
            : "border-mh-blue/30 bg-mh-blue-light text-mh-blue hover:border-mh-blue/50"
        }`}
      >
        <Radar size={16} strokeWidth={2} />
        Competencia
      </button>
    </div>
  );
}
