import { ListTodo, CalendarDays, Wallet, Users } from "lucide-react";

export type EquipoTab = "tareas" | "vacaciones" | "sueldos" | "empleados";

const TABS: { key: EquipoTab; label: string; icon: typeof ListTodo }[] = [
  { key: "tareas", label: "Tareas", icon: ListTodo },
  { key: "vacaciones", label: "Vacaciones", icon: CalendarDays },
  { key: "sueldos", label: "Sueldos", icon: Wallet },
  { key: "empleados", label: "Empleados", icon: Users },
];

export default function EquipoTabs({
  active,
  onSelect,
}: {
  active: EquipoTab;
  onSelect: (tab: EquipoTab) => void;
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
