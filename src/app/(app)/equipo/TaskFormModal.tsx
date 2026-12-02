"use client";

import { useState } from "react";
import Modal from "@/components/Modal";
import Input from "@/components/ds/Input";
import Select from "@/components/ds/Select";
import Button from "@/components/ds/Button";
import { TASK_STATUSES, type Employee, type EquipoTask, type TaskStatus } from "@/lib/types";
import { TASK_STATUS_LABELS } from "./helpers";
import { createTask, updateTask, type TaskInput } from "./actions";

const labelClass = "mb-1 block text-xs font-semibold text-mh-ink-muted";

function emptyInput(status: TaskStatus): TaskInput {
  return { title: "", description: null, assignee_id: null, status, due_date: null };
}

export default function TaskFormModal({
  task,
  employees,
  defaultStatus,
  onClose,
  onSaved,
}: {
  task?: EquipoTask | null;
  employees: Employee[];
  defaultStatus?: TaskStatus;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<TaskInput>(
    task
      ? {
          title: task.title,
          description: task.description,
          assignee_id: task.assignee_id,
          status: task.status,
          due_date: task.due_date,
        }
      : emptyInput(defaultStatus ?? "por_hacer")
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function patch(fields: Partial<TaskInput>) {
    setForm((prev) => ({ ...prev, ...fields }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("El título es obligatorio.");
      return;
    }
    setSaving(true);
    setError(null);
    const result = task ? await updateTask(task.id, form) : await createTask(form);
    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    onSaved();
  }

  return (
    <Modal title={task ? "Editar tarea" : "Nueva tarea"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="font-inter space-y-4">
        <div>
          <label className={labelClass}>Título</label>
          <Input autoFocus value={form.title} onChange={(e) => patch({ title: e.target.value })} />
        </div>
        <div>
          <label className={labelClass}>Descripción</label>
          <textarea
            rows={3}
            className="font-inter w-full rounded-mh-control border border-mh-border bg-mh-surface px-3 py-2 text-sm text-mh-ink focus:border-mh-pink focus:outline-none"
            value={form.description ?? ""}
            onChange={(e) => patch({ description: e.target.value || null })}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Responsable</label>
            <Select
              value={form.assignee_id ?? ""}
              onChange={(e) => patch({ assignee_id: e.target.value || null })}
            >
              <option value="">Sin asignar</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className={labelClass}>Fecha límite</label>
            <Input
              type="date"
              value={form.due_date ?? ""}
              onChange={(e) => patch({ due_date: e.target.value || null })}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Estado</label>
          <Select
            value={form.status}
            onChange={(e) => patch({ status: e.target.value as TaskStatus })}
          >
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {TASK_STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
        </div>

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
