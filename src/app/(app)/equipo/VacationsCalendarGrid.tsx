"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Card from "@/components/ds/Card";
import type { Employee, VacationRequest } from "@/lib/types";

const WEEKDAY_LABELS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MAX_CHIPS_PER_DAY = 3;

const CHIP_CLASSES = {
  green: "bg-emerald-100 text-emerald-700",
  amber: "bg-amber-100 text-amber-700",
} as const;

function dateISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function monthGrid(year: number, month: number): Date[] {
  const firstOfMonth = new Date(year, month, 1);
  const startOffset = (firstOfMonth.getDay() + 6) % 7; // lunes = 0
  const gridStart = new Date(year, month, 1 - startOffset);
  return Array.from(
    { length: 42 },
    (_, i) => new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i)
  );
}

// Mismo esqueleto que ReceivablesCalendarGrid.tsx del CRM (grilla mes +
// chips por día), pero cada solicitud es un rango de fechas en vez de un
// único vencimiento: un día cae "dentro" de una solicitud si está entre
// start_date y end_date (inclusive).
export default function VacationsCalendarGrid({
  requests,
  employeeById,
}: {
  requests: VacationRequest[];
  employeeById: Map<string, Employee>;
}) {
  const now = new Date();
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const today = dateISO(now);

  const days = useMemo(() => monthGrid(cursor.year, cursor.month), [cursor]);
  const visibleRequests = useMemo(
    () => requests.filter((r) => r.status !== "rechazada"),
    [requests]
  );

  const monthLabel = new Date(cursor.year, cursor.month, 1).toLocaleDateString("es-AR", {
    month: "long",
    year: "numeric",
  });

  function requestsForDay(iso: string): VacationRequest[] {
    return visibleRequests.filter((r) => iso >= r.start_date && iso <= r.end_date);
  }

  return (
    <Card padding="sm" className="font-inter">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-base font-bold text-mh-ink capitalize">{monthLabel}</p>
        <div className="flex items-center gap-1">
          <button
            onClick={() =>
              setCursor((c) =>
                c.month === 0 ? { year: c.year - 1, month: 11 } : { year: c.year, month: c.month - 1 }
              )
            }
            className="rounded-lg p-1.5 text-mh-ink-muted hover:bg-slate-100 hover:text-mh-ink"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() => setCursor({ year: now.getFullYear(), month: now.getMonth() })}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-mh-ink-muted hover:bg-slate-100 hover:text-mh-ink"
          >
            Hoy
          </button>
          <button
            onClick={() =>
              setCursor((c) =>
                c.month === 11 ? { year: c.year + 1, month: 0 } : { year: c.year, month: c.month + 1 }
              )
            }
            className="rounded-lg p-1.5 text-mh-ink-muted hover:bg-slate-100 hover:text-mh-ink"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-mh-border bg-mh-border">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            className="bg-mh-bg px-2 py-2 text-center text-xs font-semibold text-mh-ink-muted uppercase"
          >
            {label}
          </div>
        ))}
        {days.map((day) => {
          const iso = dateISO(day);
          const inMonth = day.getMonth() === cursor.month;
          const dayRequests = requestsForDay(iso);
          const visible = dayRequests.slice(0, MAX_CHIPS_PER_DAY);
          const rest = dayRequests.length - visible.length;

          return (
            <div
              key={iso}
              className={`min-h-[100px] space-y-1 bg-mh-surface p-1.5 ${inMonth ? "" : "bg-mh-bg/60"}`}
            >
              <p
                className={`px-1 text-xs font-semibold ${
                  iso === today
                    ? "flex h-5 w-5 items-center justify-center rounded-full bg-mh-pink text-white"
                    : inMonth
                      ? "text-mh-ink"
                      : "text-mh-ink-muted/60"
                }`}
              >
                {day.getDate()}
              </p>
              <div className="space-y-1">
                {visible.map((r) => {
                  const employee = employeeById.get(r.employee_id);
                  return (
                    <div
                      key={r.id}
                      title={employee?.name ?? "Empleado"}
                      className={`truncate rounded-lg px-2 py-1 text-left text-xs font-semibold ${
                        CHIP_CLASSES[r.status === "aprobada" ? "green" : "amber"]
                      }`}
                    >
                      {employee?.name ?? "Empleado"}
                    </div>
                  );
                })}
                {rest > 0 && (
                  <p className="px-1 text-[11px] font-semibold text-mh-ink-muted">+{rest} más</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
