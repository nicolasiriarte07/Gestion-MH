import type { TaskStatus, VacationStatus } from "@/lib/types";

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatDateDMY(iso: string | null): string {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export function isOverdue(dueDate: string | null, today: string): boolean {
  return !!dueDate && dueDate < today;
}

export function daysInclusive(startISO: string, endISO: string): number {
  const [sy, sm, sd] = startISO.split("-").map(Number);
  const [ey, em, ed] = endISO.split("-").map(Number);
  const start = Date.UTC(sy, sm - 1, sd);
  const end = Date.UTC(ey, em - 1, ed);
  return Math.round((end - start) / 86400000) + 1;
}

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  por_hacer: "Por hacer",
  en_progreso: "En progreso",
  hecho: "Hecho",
};

export const TASK_STATUS_COLUMN_CLASSES: Record<TaskStatus, string> = {
  por_hacer: "bg-slate-100 text-slate-700",
  en_progreso: "bg-mh-blue-light text-mh-blue",
  hecho: "bg-emerald-100 text-emerald-700",
};

export const VACATION_STATUS_LABELS: Record<VacationStatus, string> = {
  pendiente: "Pendiente",
  aprobada: "Aprobada",
  rechazada: "Rechazada",
};

export const VACATION_STATUS_BADGE_TONE: Record<VacationStatus, "amber" | "green" | "red"> = {
  pendiente: "amber",
  aprobada: "green",
  rechazada: "red",
};
