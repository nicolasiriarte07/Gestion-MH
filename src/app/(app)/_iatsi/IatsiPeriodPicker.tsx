"use client";

import { DATE_RANGE_SHORTCUTS, DATE_RANGE_SHORTCUT_LABELS, type DateRangeShortcutKey } from "./iatsiHelpers";

// Selector de rango de fechas compartido por Ventas y Caja (IATSI):
// atajos + opción "Personalizado" con dos <input type="date">.
export default function IatsiPeriodPicker({
  shortcut,
  from,
  to,
  onShortcutChange,
  onCustomRangeChange,
}: {
  shortcut: DateRangeShortcutKey;
  from: string;
  to: string;
  onShortcutChange: (key: DateRangeShortcutKey) => void;
  onCustomRangeChange: (range: { from: string; to: string }) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="font-inter inline-flex flex-wrap gap-1 rounded-2xl border border-mh-border bg-mh-surface p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        {DATE_RANGE_SHORTCUTS.map((key) => (
          <button
            key={key}
            onClick={() => onShortcutChange(key)}
            className={`rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              shortcut === key ? "bg-mh-pink text-white" : "text-mh-ink-muted hover:bg-slate-50 hover:text-mh-ink"
            }`}
          >
            {DATE_RANGE_SHORTCUT_LABELS[key]}
          </button>
        ))}
        <button
          onClick={() => onShortcutChange("personalizado")}
          className={`rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
            shortcut === "personalizado" ? "bg-mh-pink text-white" : "text-mh-ink-muted hover:bg-slate-50 hover:text-mh-ink"
          }`}
        >
          Personalizado
        </button>
      </div>

      {shortcut === "personalizado" && (
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={from}
            max={to}
            onChange={(e) => onCustomRangeChange({ from: e.target.value, to })}
            className="font-inter rounded-mh-control border border-mh-border bg-mh-surface px-2.5 py-2 text-xs text-mh-ink focus:border-mh-pink focus:outline-none"
          />
          <span className="text-xs text-mh-ink-muted">a</span>
          <input
            type="date"
            value={to}
            min={from}
            onChange={(e) => onCustomRangeChange({ from, to: e.target.value })}
            className="font-inter rounded-mh-control border border-mh-border bg-mh-surface px-2.5 py-2 text-xs text-mh-ink focus:border-mh-pink focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}
