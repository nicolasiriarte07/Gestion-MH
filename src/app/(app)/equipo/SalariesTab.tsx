"use client";

import { useMemo, useState } from "react";
import { Wallet, CircleDollarSign, AlertCircle } from "lucide-react";
import type { Employee, SalaryPayment } from "@/lib/types";
import Card from "@/components/ds/Card";
import Badge from "@/components/ds/Badge";
import Avatar from "@/components/ds/Avatar";
import IconTile from "@/components/ds/IconTile";
import EmptyState from "@/components/ds/EmptyState";
import { formatCurrency } from "@/lib/currency";
import { formatDateDMY } from "./helpers";
import EmployeeSalaryDrawer from "./EmployeeSalaryDrawer";

function currentMonthPrefix(): string {
  return new Date().toISOString().slice(0, 7);
}

export default function SalariesTab({
  employees,
  payments,
}: {
  employees: Employee[];
  payments: SalaryPayment[];
}) {
  const [viewingEmployee, setViewingEmployee] = useState<Employee | null>(null);
  const monthPrefix = currentMonthPrefix();

  const activeEmployees = useMemo(() => employees.filter((e) => e.is_active), [employees]);
  const monthlyPayroll = activeEmployees.reduce((sum, e) => sum + e.base_salary, 0);

  const paymentsByEmployee = useMemo(() => {
    const map = new Map<string, SalaryPayment[]>();
    for (const p of payments) {
      const list = map.get(p.employee_id) ?? [];
      list.push(p);
      map.set(p.employee_id, list);
    }
    for (const list of map.values()) list.sort((a, b) => b.payment_date.localeCompare(a.payment_date));
    return map;
  }, [payments]);

  const paidThisMonth = payments
    .filter((p) => p.payment_date.startsWith(monthPrefix))
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingThisMonth = Math.max(0, monthlyPayroll - paidThisMonth);

  const sorted = useMemo(
    () => [...employees].sort((a, b) => a.name.localeCompare(b.name)),
    [employees]
  );

  function paidThisMonthFor(employeeId: string): number {
    return (paymentsByEmployee.get(employeeId) ?? [])
      .filter((p) => p.payment_date.startsWith(monthPrefix))
      .reduce((sum, p) => sum + p.amount, 0);
  }

  return (
    <div className="font-inter space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <div className="flex items-center gap-4">
            <IconTile icon={Wallet} tone="blue-light" />
            <div>
              <p className="text-sm font-medium text-mh-ink-muted">Masa salarial mensual</p>
              <p className="tabular-nums-mh text-2xl font-extrabold text-mh-ink">
                {formatCurrency(monthlyPayroll)}
              </p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-4">
            <IconTile icon={CircleDollarSign} tone="pink" />
            <div>
              <p className="text-sm font-medium text-mh-ink-muted">Pagado este mes</p>
              <p className="tabular-nums-mh text-2xl font-extrabold text-mh-ink">
                {formatCurrency(paidThisMonth)}
              </p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-4">
            <IconTile icon={AlertCircle} tone={pendingThisMonth > 0 ? "amber" : "gray"} />
            <div>
              <p className="text-sm font-medium text-mh-ink-muted">Pendiente este mes</p>
              <p className="tabular-nums-mh text-2xl font-extrabold text-mh-ink">
                {formatCurrency(pendingThisMonth)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Card padding="none" className="overflow-hidden">
        {sorted.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="Todavía no hay empleados cargados"
            description="Agregalos desde la pestaña Empleados para gestionar sus sueldos."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-mh-border bg-mh-bg text-left text-xs font-semibold text-mh-ink-muted uppercase">
                  <th className="px-4 py-3">Empleado</th>
                  <th className="px-3 py-3">Sueldo de referencia</th>
                  <th className="px-3 py-3">Pagado este mes</th>
                  <th className="px-3 py-3">Último pago</th>
                  <th className="px-3 py-3">Estado</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((e) => {
                  const paid = paidThisMonthFor(e.id);
                  const upToDate = !e.is_active || paid >= e.base_salary;
                  const lastPayment = (paymentsByEmployee.get(e.id) ?? [])[0] ?? null;
                  return (
                    <tr
                      key={e.id}
                      onClick={() => setViewingEmployee(e)}
                      className="cursor-pointer border-b border-mh-border/70 last:border-0 hover:bg-mh-pink-light/40"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={e.name} size={32} />
                          <span className="font-bold text-mh-ink">{e.name}</span>
                        </div>
                      </td>
                      <td className="tabular-nums-mh px-3 py-3 font-medium text-mh-ink">
                        {formatCurrency(e.base_salary)}
                      </td>
                      <td className="tabular-nums-mh px-3 py-3 text-mh-ink-muted">
                        {formatCurrency(paid)}
                      </td>
                      <td className="px-3 py-3 text-mh-ink-muted">
                        {lastPayment ? formatDateDMY(lastPayment.payment_date) : "—"}
                      </td>
                      <td className="px-3 py-3">
                        <Badge tone={upToDate ? "green" : "amber"}>
                          {upToDate ? "Al día" : "Pendiente"}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <EmployeeSalaryDrawer
        employee={viewingEmployee}
        payments={viewingEmployee ? (paymentsByEmployee.get(viewingEmployee.id) ?? []) : []}
        onClose={() => setViewingEmployee(null)}
      />
    </div>
  );
}
