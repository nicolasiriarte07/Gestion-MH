"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import Drawer from "@/components/ds/Drawer";
import Button from "@/components/ds/Button";
import { formatCurrency } from "@/lib/currency";
import type { Employee, SalaryPayment } from "@/lib/types";
import { formatDateDMY } from "./helpers";
import { deleteSalaryPayment } from "./actions";
import SalaryPaymentModal from "./SalaryPaymentModal";

export default function EmployeeSalaryDrawer({
  employee,
  payments,
  onClose,
}: {
  employee: Employee | null;
  payments: SalaryPayment[];
  onClose: () => void;
}) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar este pago?")) return;
    setRemovingId(id);
    const result = await deleteSalaryPayment(id);
    setRemovingId(null);
    if (result.error) {
      alert(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <>
      <Drawer open={!!employee} onClose={onClose}>
        {employee && (
          <div className="flex h-full flex-col">
            <div className="border-b border-mh-border p-6">
              <p className="text-lg font-extrabold text-mh-ink">{employee.name}</p>
              <p className="text-sm text-mh-ink-muted">{employee.role ?? "Sin rol"}</p>
              <p className="tabular-nums-mh mt-3 text-sm font-semibold text-mh-ink-muted">
                Sueldo de referencia:{" "}
                <span className="text-mh-ink">{formatCurrency(employee.base_salary)}</span>
              </p>
            </div>

            <div className="flex items-center justify-between px-6 pt-4">
              <p className="text-sm font-bold text-mh-ink">Historial de pagos</p>
              <Button size="sm" icon={<Plus size={14} />} onClick={() => setShowModal(true)}>
                Registrar pago
              </Button>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto p-6 pt-3">
              {payments.length === 0 && (
                <p className="py-10 text-center text-sm text-mh-ink-muted">
                  Todavía no hay pagos registrados.
                </p>
              )}
              {payments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-mh-border p-3"
                >
                  <div className="min-w-0">
                    <p className="tabular-nums-mh font-bold text-mh-ink">
                      {formatCurrency(p.amount)}
                    </p>
                    <p className="truncate text-xs text-mh-ink-muted">
                      {formatDateDMY(p.payment_date)}
                      {p.period ? ` · ${p.period}` : ""}
                    </p>
                    {p.notes && <p className="truncate text-xs text-mh-ink-muted">{p.notes}</p>}
                  </div>
                  <button
                    onClick={() => handleDelete(p.id)}
                    disabled={removingId === p.id}
                    className="shrink-0 rounded-lg p-1.5 text-mh-ink-muted hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </Drawer>

      {employee && showModal && (
        <SalaryPaymentModal
          employeeId={employee.id}
          employeeName={employee.name}
          defaultAmount={employee.base_salary}
          onClose={() => setShowModal(false)}
          onSaved={() => {
            setShowModal(false);
            router.refresh();
          }}
        />
      )}
    </>
  );
}
