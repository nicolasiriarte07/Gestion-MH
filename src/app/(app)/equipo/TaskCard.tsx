"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, CalendarDays } from "lucide-react";
import Avatar from "@/components/ds/Avatar";
import type { Employee, EquipoTask } from "@/lib/types";
import { formatDateDMY, isOverdue, todayISO } from "./helpers";
import { deleteTask } from "./actions";
import TaskFormModal from "./TaskFormModal";

export default function TaskCard({
  task,
  employees,
  assignee,
}: {
  task: EquipoTask;
  employees: Employee[];
  assignee: Employee | null;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const overdue = task.status !== "hecho" && isOverdue(task.due_date, todayISO());

  async function handleDelete() {
    if (!confirm(`¿Eliminar la tarea "${task.title}"?`)) return;
    setDeleting(true);
    const result = await deleteTask(task.id);
    setDeleting(false);
    if (result.error) {
      alert(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", task.id);
        e.dataTransfer.effectAllowed = "move";
      }}
      className="cursor-grab space-y-2 rounded-xl border border-mh-border bg-mh-surface p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-mh-pink/40 active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-bold text-mh-ink">{task.title}</p>
        <div className="flex shrink-0 gap-1">
          <button
            onClick={() => setEditing(true)}
            className="rounded-lg p-1 text-mh-ink-muted hover:bg-slate-100 hover:text-mh-ink"
          >
            <Pencil size={13} />
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-lg p-1 text-mh-ink-muted hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
      {task.description && (
        <p className="line-clamp-2 text-xs text-mh-ink-muted">{task.description}</p>
      )}
      <div className="flex items-center justify-between pt-1">
        {assignee ? (
          <div className="flex min-w-0 items-center gap-1.5">
            <Avatar name={assignee.name} size={20} />
            <span className="truncate text-xs font-medium text-mh-ink-muted">
              {assignee.name}
            </span>
          </div>
        ) : (
          <span className="text-xs text-mh-ink-muted">Sin responsable</span>
        )}
        {task.due_date && (
          <span
            className={`flex shrink-0 items-center gap-1 text-[11px] font-semibold ${
              overdue ? "text-red-600" : "text-mh-ink-muted"
            }`}
          >
            <CalendarDays size={11} />
            {formatDateDMY(task.due_date)}
          </span>
        )}
      </div>

      {editing && (
        <TaskFormModal
          task={task}
          employees={employees}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
