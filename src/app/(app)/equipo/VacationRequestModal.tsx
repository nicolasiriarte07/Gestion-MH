"use client";

import { useState } from "react";
import Modal from "@/components/Modal";
import Input from "@/components/ds/Input";
import Select from "@/components/ds/Select";
import Button from "@/components/ds/Button";
import type { Employee } from "@/lib/types";
import { createVacationRequest } from "./actions";
import { todayISO } from "./helpers";

const labelClass = "mb-1 block text-xs font-semibold text-mh-ink-muted";

export default function VacationRequestModal({
  employees,
  onClose,
  onSaved,
}: {
  employees: Employee[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [employeeId, setEmployeeId] = useState(employees[0]?.id ?? "");
  const [startDate, setStartDate] = useState(todayISO());
  const [endDate, setEndDate] = useState(todayISO());
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!employeeId) {
      setError("Elegí un empleado.");
      return;
    }
    if (endDate < startDate) {
      setError("La fecha hasta no puede ser anterior a la fecha desde.");
      return;
    }
    setSaving(true);
    setError(null);
    const result = await createVacationRequest({
      employee_id: employeeId,
      start_date: startDate,
      end_date: endDate,
      notes: notes.trim() || null,
    });
    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    onSaved();
  }

  return (
    <Modal title="Nueva solicitud de vacaciones" onClose={onClose}>
      <form onSubmit={handleSubmit} className="font-inter space-y-4">
        <div>
          <label className={labelClass}>Empleado</label>
          <Select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)}>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Desde</label>
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Hasta</label>
            <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
        </div>
        <div>
          <label className={labelClass}>Notas</label>
          <textarea
            rows={2}
            className="font-inter w-full rounded-mh-control border border-mh-border bg-mh-surface px-3 py-2 text-sm text-mh-ink focus:border-mh-pink focus:outline-none"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 border-t border-mh-border pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving || employees.length === 0}>
            {saving ? "Guardando..." : "Guardar"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
