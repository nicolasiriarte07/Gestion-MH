"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Users, UserCheck, Wallet } from "lucide-react";
import type { Employee } from "@/lib/types";
import Card from "@/components/ds/Card";
import Badge from "@/components/ds/Badge";
import Avatar from "@/components/ds/Avatar";
import Button from "@/components/ds/Button";
import IconTile from "@/components/ds/IconTile";
import EmptyState from "@/components/ds/EmptyState";
import DropdownMenu from "@/components/ds/DropdownMenu";
import { formatCurrency } from "@/lib/currency";
import { formatDateDMY } from "./helpers";
import { deleteEmployee, updateEmployee } from "./actions";
import EmployeeFormModal from "./EmployeeFormModal";

export default function EmployeesTab({ employees }: { employees: Employee[] }) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);

  const activeCount = employees.filter((e) => e.is_active).length;
  const payroll = employees
    .filter((e) => e.is_active)
    .reduce((sum, e) => sum + e.base_salary, 0);

  const sorted = useMemo(
    () => [...employees].sort((a, b) => a.name.localeCompare(b.name)),
    [employees]
  );

  async function handleToggleActive(employee: Employee) {
    const result = await updateEmployee(employee.id, { is_active: !employee.is_active });
    if (result.error) {
      alert(result.error);
      return;
    }
    router.refresh();
  }

  async function handleDelete(employee: Employee) {
    if (
      !confirm(
        `¿Eliminar a "${employee.name}"? Se perderán sus tareas, vacaciones y pagos asociados.`
      )
    )
      return;
    const result = await deleteEmployee(employee.id);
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
            <IconTile icon={Users} tone="blue-light" />
            <div>
              <p className="text-sm font-medium text-mh-ink-muted">Empleados</p>
              <p className="tabular-nums-mh text-2xl font-extrabold text-mh-ink">
                {employees.length}
              </p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-4">
            <IconTile icon={UserCheck} tone="pink" />
            <div>
              <p className="text-sm font-medium text-mh-ink-muted">Activos</p>
              <p className="tabular-nums-mh text-2xl font-extrabold text-mh-ink">
                {activeCount}
              </p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-4">
            <IconTile icon={Wallet} tone="gray" />
            <div>
              <p className="text-sm font-medium text-mh-ink-muted">Masa salarial</p>
              <p className="tabular-nums-mh text-2xl font-extrabold text-mh-ink">
                {formatCurrency(payroll)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button icon={<Plus size={16} />} onClick={() => setShowModal(true)}>
          Nuevo empleado
        </Button>
      </div>

      <Card padding="none" className="overflow-hidden">
        {sorted.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Todavía no cargaste empleados"
            description="Agregá al equipo para poder asignarles tareas, vacaciones y sueldos."
            action={
              <Button icon={<Plus size={16} />} onClick={() => setShowModal(true)}>
                Nuevo empleado
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-mh-border bg-mh-bg text-left text-xs font-semibold text-mh-ink-muted uppercase">
                  <th className="px-4 py-3">Empleado</th>
                  <th className="px-3 py-3">Rol</th>
                  <th className="px-3 py-3">Ingreso</th>
                  <th className="px-3 py-3">Sueldo de referencia</th>
                  <th className="px-3 py-3">Estado</th>
                  <th className="w-12 px-3 py-3" />
                </tr>
              </thead>
              <tbody>
                {sorted.map((e) => (
                  <tr
                    key={e.id}
                    className="border-b border-mh-border/70 last:border-0 hover:bg-mh-pink-light/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={e.name} size={32} />
                        <span className="font-bold text-mh-ink">{e.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-mh-ink-muted">{e.role ?? "—"}</td>
                    <td className="px-3 py-3 text-mh-ink-muted">
                      {formatDateDMY(e.start_date)}
                    </td>
                    <td className="tabular-nums-mh px-3 py-3 font-medium text-mh-ink">
                      {formatCurrency(e.base_salary)}
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone={e.is_active ? "green" : "gray"}>
                        {e.is_active ? "Activo" : "Inactivo"}
                      </Badge>
                    </td>
                    <td className="px-3 py-3">
                      <DropdownMenu
                        items={[
                          {
                            label: "Editar",
                            icon: <Pencil size={15} />,
                            onClick: () => setEditing(e),
                          },
                          {
                            label: e.is_active ? "Marcar inactivo" : "Marcar activo",
                            icon: <UserCheck size={15} />,
                            onClick: () => handleToggleActive(e),
                          },
                          {
                            label: "Eliminar",
                            icon: <Trash2 size={15} />,
                            onClick: () => handleDelete(e),
                            danger: true,
                          },
                        ]}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {(showModal || editing) && (
        <EmployeeFormModal
          employee={editing}
          onClose={() => {
            setShowModal(false);
            setEditing(null);
          }}
          onSaved={() => {
            setShowModal(false);
            setEditing(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
