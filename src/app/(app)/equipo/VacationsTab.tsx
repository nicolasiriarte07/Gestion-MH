"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Check, X, Trash2, CalendarDays, Clock, Users } from "lucide-react";
import type { Employee, VacationRequest } from "@/lib/types";
import Card from "@/components/ds/Card";
import Badge from "@/components/ds/Badge";
import Button from "@/components/ds/Button";
import IconTile from "@/components/ds/IconTile";
import EmptyState from "@/components/ds/EmptyState";
import {
  VACATION_STATUS_BADGE_TONE,
  VACATION_STATUS_LABELS,
  daysInclusive,
  formatDateDMY,
  todayISO,
} from "./helpers";
import { deleteVacationRequest, updateVacationStatus } from "./actions";
import VacationsCalendarGrid from "./VacationsCalendarGrid";
import VacationRequestModal from "./VacationRequestModal";

function addDays(iso: string, count: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + count);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
}

export default function VacationsTab({
  requests,
  employees,
}: {
  requests: VacationRequest[];
  employees: Employee[];
}) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const employeeById = useMemo(() => new Map(employees.map((e) => [e.id, e])), [employees]);
  const today = todayISO();

  const pendingCount = requests.filter((r) => r.status === "pendiente").length;
  const onLeaveToday = requests.filter(
    (r) => r.status === "aprobada" && today >= r.start_date && today <= r.end_date
  ).length;
  const in7Days = requests.filter(
    (r) => r.status === "aprobada" && r.start_date > today && r.start_date <= addDays(today, 7)
  ).length;

  const sorted = useMemo(
    () => [...requests].sort((a, b) => b.start_date.localeCompare(a.start_date)),
    [requests]
  );

  async function handleStatus(id: string, status: "aprobada" | "rechazada") {
    const result = await updateVacationStatus(id, status);
    if (result.error) {
      alert(result.error);
      return;
    }
    router.refresh();
  }

  async function handleDelete(request: VacationRequest) {
    if (!confirm("¿Eliminar esta solicitud de vacaciones?")) return;
    const result = await deleteVacationRequest(request.id);
    if (result.error) {
      alert(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className="font-inter space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <div className="flex items-center gap-4">
            <IconTile icon={Clock} tone="amber" />
            <div>
              <p className="text-sm font-medium text-mh-ink-muted">Solicitudes pendientes</p>
              <p className="tabular-nums-mh text-2xl font-extrabold text-mh-ink">{pendingCount}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-4">
            <IconTile icon={Users} tone="blue-light" />
            <div>
              <p className="text-sm font-medium text-mh-ink-muted">De licencia hoy</p>
              <p className="tabular-nums-mh text-2xl font-extrabold text-mh-ink">{onLeaveToday}</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-4">
            <IconTile icon={CalendarDays} tone="pink" />
            <div>
              <p className="text-sm font-medium text-mh-ink-muted">Empiezan en 7 días</p>
              <p className="tabular-nums-mh text-2xl font-extrabold text-mh-ink">{in7Days}</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button
          icon={<Plus size={16} />}
          onClick={() => setShowModal(true)}
          disabled={employees.length === 0}
        >
          Nueva solicitud
        </Button>
      </div>

      <VacationsCalendarGrid requests={requests} employeeById={employeeById} />

      <Card padding="none" className="overflow-hidden">
        {sorted.length === 0 ? (
          <EmptyState icon={CalendarDays} title="Todavía no hay solicitudes de vacaciones" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-mh-border bg-mh-bg text-left text-xs font-semibold text-mh-ink-muted uppercase">
                  <th className="px-4 py-3">Empleado</th>
                  <th className="px-3 py-3">Desde</th>
                  <th className="px-3 py-3">Hasta</th>
                  <th className="px-3 py-3">Días</th>
                  <th className="px-3 py-3">Estado</th>
                  <th className="px-3 py-3">Notas</th>
                  <th className="px-3 py-3" />
                </tr>
              </thead>
              <tbody>
                {sorted.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-mh-border/70 last:border-0 hover:bg-mh-pink-light/40"
                  >
                    <td className="px-4 py-3 font-bold text-mh-ink">
                      {employeeById.get(r.employee_id)?.name ?? "—"}
                    </td>
                    <td className="px-3 py-3 text-mh-ink-muted">{formatDateDMY(r.start_date)}</td>
                    <td className="px-3 py-3 text-mh-ink-muted">{formatDateDMY(r.end_date)}</td>
                    <td className="tabular-nums-mh px-3 py-3 text-mh-ink-muted">
                      {daysInclusive(r.start_date, r.end_date)}
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone={VACATION_STATUS_BADGE_TONE[r.status]}>
                        {VACATION_STATUS_LABELS[r.status]}
                      </Badge>
                    </td>
                    <td className="max-w-[220px] truncate px-3 py-3 text-mh-ink-muted">
                      {r.notes ?? "—"}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {r.status === "pendiente" && (
                          <>
                            <button
                              onClick={() => handleStatus(r.id, "aprobada")}
                              title="Aprobar"
                              className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50"
                            >
                              <Check size={15} />
                            </button>
                            <button
                              onClick={() => handleStatus(r.id, "rechazada")}
                              title="Rechazar"
                              className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                            >
                              <X size={15} />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleDelete(r)}
                          title="Eliminar"
                          className="rounded-lg p-1.5 text-mh-ink-muted hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {showModal && (
        <VacationRequestModal
          employees={employees}
          onClose={() => setShowModal(false)}
          onSaved={() => {
            setShowModal(false);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
