"use client";

import { useState } from "react";
import Modal from "@/components/Modal";
import Input from "@/components/ds/Input";
import Button from "@/components/ds/Button";
import { parseFlexibleNumber } from "@/lib/excel";
import type { Employee } from "@/lib/types";
import { createEmployee, updateEmployee, type EmployeeInput } from "./actions";

const labelClass = "mb-1 block text-xs font-semibold text-mh-ink-muted";

function emptyInput(): EmployeeInput {
  return { name: "", role: null, start_date: null, base_salary: 0, is_active: true };
}

export default function EmployeeFormModal({
  employee,
  onClose,
  onSaved,
}: {
  employee: Employee | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<EmployeeInput>(
    employee
      ? {
          name: employee.name,
          role: employee.role,
          start_date: employee.start_date,
          base_salary: employee.base_salary,
          is_active: employee.is_active,
        }
      : emptyInput()
  );
  const [baseSalaryText, setBaseSalaryText] = useState(
    employee ? String(employee.base_salary) : ""
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function patch(fields: Partial<EmployeeInput>) {
    setForm((prev) => ({ ...prev, ...fields }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("El nombre es obligatorio.");
      return;
    }

    setSaving(true);
    setError(null);
    const input: EmployeeInput = { ...form, base_salary: parseFlexibleNumber(baseSalaryText) };
    const result = employee
      ? await updateEmployee(employee.id, input)
      : await createEmployee(input);
    setSaving(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    onSaved();
  }

  return (
    <Modal title={employee ? "Editar empleado" : "Nuevo empleado"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="font-inter space-y-4">
        <div>
          <label className={labelClass}>Nombre</label>
          <Input autoFocus value={form.name} onChange={(e) => patch({ name: e.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Rol</label>
          <Input
            value={form.role ?? ""}
            onChange={(e) => patch({ role: e.target.value || null })}
            placeholder="Ej: Vendedor, Administración"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Fecha de ingreso</label>
            <Input
              type="date"
              value={form.start_date ?? ""}
              onChange={(e) => patch({ start_date: e.target.value || null })}
            />
          </div>
          <div>
            <label className={labelClass}>Sueldo de referencia</label>
            <Input value={baseSalaryText} onChange={(e) => setBaseSalaryText(e.target.value)} />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium text-mh-ink">
          <input
            type="checkbox"
            className="accent-mh-pink"
            checked={form.is_active}
            onChange={(e) => patch({ is_active: e.target.checked })}
          />
          Activo
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 border-t border-mh-border pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Guardando..." : "Guardar"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
